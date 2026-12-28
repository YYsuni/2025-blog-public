'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const LONG_PRESS_MS = 400
const MOVE_CANCEL_PX = 10
const REORDER_COOLDOWN_MS = 90

interface DragState {
	id: string
	pointerId: number
	x: number
	y: number
	width: number
	height: number
	offsetX: number
	offsetY: number
}

interface Options<T> {
	items: T[]
	visibleItems: T[]
	getId: (item: T) => string
	enabled: boolean
	onReorder?: (items: T[]) => void
}

/**
 * 隐藏式长按拖动排序。加固要点（Android 掉拖）：
 * - 拖动期间监听 window 的 pointermove/up/cancel，不依赖容器/卡片的
 *   pointer capture（换位重排、pointer-events 变化都会让 capture 丢失掉拖）
 * - 非 passive touchmove preventDefault + body touch-action/overscroll 锁定，
 *   阻止浏览器接管滚动触发 pointercancel
 * - 换位要求指针进入目标卡片中心区且有冷却，避免边缘抖动反复换位
 */
export function useLongPressDragSort<T>({ items, visibleItems, getId, enabled, onReorder }: Options<T>) {
	const [drag, setDrag] = useState<DragState | null>(null)
	const [dragOrder, setDragOrder] = useState<string[] | null>(null)
	const pressRef = useRef<{ timer: number; startX: number; startY: number; pointerId: number } | null>(null)
	const suppressClickRef = useRef(false)
	const itemRefs = useRef(new Map<string, HTMLDivElement>())
	const dragRef = useRef<DragState | null>(null)
	const orderRef = useRef<string[] | null>(null)
	const lastReorderRef = useRef(0)
	const latestRef = useRef({ items, visibleItems, getId, onReorder })
	latestRef.current = { items, visibleItems, getId, onReorder }

	const orderedVisibleItems = dragOrder
		? (dragOrder.map(id => visibleItems.find(item => getId(item) === id)).filter(Boolean) as T[])
		: visibleItems

	const cancelPress = () => {
		if (pressRef.current) {
			window.clearTimeout(pressRef.current.timer)
			pressRef.current = null
		}
	}

	const endDrag = (commit: boolean) => {
		cancelPress()
		const d = dragRef.current
		const order = orderRef.current
		if (d && order && commit) {
			const { items: cur, getId: gid, onReorder: cb } = latestRef.current
			const visibleIds = new Set(order)
			const queue = [...order]
			const byId = new Map(cur.map(item => [gid(item), item]))
			const next = cur.map(item => (visibleIds.has(gid(item)) ? byId.get(queue.shift()!)! : item))
			if (next.some((item, i) => gid(item) !== gid(cur[i]))) cb?.(next)
		}
		dragRef.current = null
		orderRef.current = null
		setDrag(null)
		setDragOrder(null)
		window.setTimeout(() => (suppressClickRef.current = false), 80)
	}
	const endDragRef = useRef(endDrag)
	endDragRef.current = endDrag

	// 拖动期间全局监听 + 锁滚动
	useEffect(() => {
		if (!drag) return
		const prevTouchAction = document.body.style.touchAction
		const prevOverscroll = document.body.style.overscrollBehavior
		document.body.style.touchAction = 'none'
		document.body.style.overscrollBehavior = 'none'

		const onMove = (e: PointerEvent) => {
			const d = dragRef.current
			const order = orderRef.current
			if (!d || e.pointerId !== d.pointerId || !order) return
			e.preventDefault()
			const next = { ...d, x: e.clientX - d.offsetX, y: e.clientY - d.offsetY }
			dragRef.current = next
			setDrag(next)
			if (performance.now() - lastReorderRef.current < REORDER_COOLDOWN_MS) return
			const from = order.indexOf(d.id)
			for (const id of order) {
				if (id === d.id) continue
				const el = itemRefs.current.get(id)
				if (!el) continue
				const r = el.getBoundingClientRect()
				// 中心区判定（内缩 25%），边缘不换位防抖
				const mx = r.width * 0.25
				const my = r.height * 0.25
				if (e.clientX >= r.left + mx && e.clientX <= r.right - mx && e.clientY >= r.top + my && e.clientY <= r.bottom - my) {
					const to = order.indexOf(id)
					if (to !== from) {
						const nextOrder = [...order]
						nextOrder.splice(from, 1)
						nextOrder.splice(to, 0, d.id)
						orderRef.current = nextOrder
						setDragOrder(nextOrder)
						lastReorderRef.current = performance.now()
					}
					break
				}
			}
		}
		const onUp = (e: PointerEvent) => {
			if (dragRef.current && e.pointerId === dragRef.current.pointerId) endDragRef.current(true)
		}
		const onCancel = (e: PointerEvent) => {
			// pointercancel 多为浏览器接管手势：已换位则提交当前顺序而非丢弃
			if (dragRef.current && e.pointerId === dragRef.current.pointerId) endDragRef.current(true)
		}
		const onTouchMove = (e: TouchEvent) => e.preventDefault()
		window.addEventListener('pointermove', onMove, { passive: false })
		window.addEventListener('pointerup', onUp)
		window.addEventListener('pointercancel', onCancel)
		document.addEventListener('touchmove', onTouchMove, { passive: false })
		return () => {
			window.removeEventListener('pointermove', onMove)
			window.removeEventListener('pointerup', onUp)
			window.removeEventListener('pointercancel', onCancel)
			document.removeEventListener('touchmove', onTouchMove)
			document.body.style.touchAction = prevTouchAction
			document.body.style.overscrollBehavior = prevOverscroll
		}
	}, [!!drag])

	const onPointerDown = (e: React.PointerEvent, item: T) => {
		if (!enabled || e.button !== 0 || dragRef.current) return
		if ((e.target as HTMLElement).closest('button, a, [contenteditable="true"], input, textarea')) return
		cancelPress()
		const id = getId(item)
		const el = itemRefs.current.get(id)
		if (!el) return
		const rect = el.getBoundingClientRect()
		const startX = e.clientX
		const startY = e.clientY
		const pointerId = e.pointerId
		const timer = window.setTimeout(() => {
			pressRef.current = null
			suppressClickRef.current = true
			const order = latestRef.current.visibleItems.map(latestRef.current.getId)
			const state: DragState = {
				id,
				pointerId,
				x: rect.left,
				y: rect.top,
				width: rect.width,
				height: rect.height,
				offsetX: startX - rect.left,
				offsetY: startY - rect.top
			}
			dragRef.current = state
			orderRef.current = order
			lastReorderRef.current = 0
			setDragOrder(order)
			setDrag(state)
			navigator.vibrate?.(15)
		}, LONG_PRESS_MS)
		pressRef.current = { timer, startX, startY, pointerId }
	}

	const onPointerMove = (e: React.PointerEvent) => {
		const press = pressRef.current
		if (press && e.pointerId === press.pointerId) {
			if (Math.hypot(e.clientX - press.startX, e.clientY - press.startY) > MOVE_CANCEL_PX) cancelPress()
		}
	}

	const containerProps = {
		onPointerMove,
		onPointerUp: () => cancelPress(),
		onPointerCancel: () => cancelPress(),
		onClickCapture: (e: React.MouseEvent) => {
			if (suppressClickRef.current) {
				e.preventDefault()
				e.stopPropagation()
			}
		},
		onContextMenu: (e: React.MouseEvent) => {
			if (enabled) e.preventDefault()
		}
	}

	const itemProps = (item: T) => {
		const id = getId(item)
		return {
			ref: (el: HTMLDivElement | null) => {
				if (el) itemRefs.current.set(id, el)
				else itemRefs.current.delete(id)
			},
			onPointerDown: (e: React.PointerEvent) => onPointerDown(e, item),
			className: cn(
				'transition-opacity duration-150',
				enabled && 'select-none [-webkit-touch-callout:none] [&_img]:pointer-events-none',
				drag?.id === id && 'opacity-30'
			),
			style: enabled ? { touchAction: 'pan-y' as const } : undefined
		}
	}

	const draggedItem = drag ? items.find(item => getId(item) === drag.id) : undefined

	return { drag, orderedVisibleItems, draggedItem, containerProps, itemProps }
}

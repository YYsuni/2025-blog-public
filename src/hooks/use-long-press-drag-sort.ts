'use client'

import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const LONG_PRESS_MS = 400
const MOVE_CANCEL_PX = 8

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
	/** 完整列表（顺序写回这里） */
	items: T[]
	/** 当前可见子集（分类/标签筛选后），拖动只在可见项之间换位 */
	visibleItems: T[]
	getId: (item: T) => string
	enabled: boolean
	onReorder?: (items: T[]) => void
}

/**
 * 隐藏式长按拖动排序：平时无手柄/提示，编辑模式长按卡片 400ms 进入拖动，
 * 浮层跟随指针、落入其他卡片实时换位，松手提交。长按前移动超 8px 取消（不挡滚动），
 * 拖动后抑制 click 防误触跳转；按钮/链接/编辑文本上长按不触发。
 */
export function useLongPressDragSort<T>({ items, visibleItems, getId, enabled, onReorder }: Options<T>) {
	const [drag, setDrag] = useState<DragState | null>(null)
	const [dragOrder, setDragOrder] = useState<string[] | null>(null)
	const pressRef = useRef<{ timer: number; startX: number; startY: number; pointerId: number } | null>(null)
	const suppressClickRef = useRef(false)
	const itemRefs = useRef(new Map<string, HTMLDivElement>())

	const orderedVisibleItems = dragOrder
		? (dragOrder.map(id => visibleItems.find(item => getId(item) === id)).filter(Boolean) as T[])
		: visibleItems

	const cancelPress = () => {
		if (pressRef.current) {
			window.clearTimeout(pressRef.current.timer)
			pressRef.current = null
		}
	}

	const onPointerDown = (e: React.PointerEvent, item: T) => {
		if (!enabled || e.button !== 0) return
		if ((e.target as HTMLElement).closest('button, a, [contenteditable="true"], input, textarea')) return
		cancelPress()
		const id = getId(item)
		const el = itemRefs.current.get(id)
		if (!el) return
		const rect = el.getBoundingClientRect()
		const startX = e.clientX
		const startY = e.clientY
		const timer = window.setTimeout(() => {
			pressRef.current = null
			suppressClickRef.current = true
			try {
				el.setPointerCapture(e.pointerId)
			} catch {}
			setDragOrder(visibleItems.map(getId))
			setDrag({
				id,
				pointerId: e.pointerId,
				x: rect.left,
				y: rect.top,
				width: rect.width,
				height: rect.height,
				offsetX: startX - rect.left,
				offsetY: startY - rect.top
			})
			navigator.vibrate?.(15)
		}, LONG_PRESS_MS)
		pressRef.current = { timer, startX, startY, pointerId: e.pointerId }
	}

	const onPointerMove = (e: React.PointerEvent) => {
		const press = pressRef.current
		if (press && e.pointerId === press.pointerId) {
			if (Math.hypot(e.clientX - press.startX, e.clientY - press.startY) > MOVE_CANCEL_PX) cancelPress()
			return
		}
		if (!drag || e.pointerId !== drag.pointerId || !dragOrder) return
		e.preventDefault()
		setDrag({ ...drag, x: e.clientX - drag.offsetX, y: e.clientY - drag.offsetY })
		const from = dragOrder.indexOf(drag.id)
		for (const id of dragOrder) {
			if (id === drag.id) continue
			const el = itemRefs.current.get(id)
			if (!el) continue
			const r = el.getBoundingClientRect()
			if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
				const to = dragOrder.indexOf(id)
				if (to !== from) {
					const next = [...dragOrder]
					next.splice(from, 1)
					next.splice(to, 0, drag.id)
					setDragOrder(next)
				}
				break
			}
		}
	}

	const endDrag = (commit: boolean) => {
		cancelPress()
		if (drag && dragOrder && commit) {
			const visibleIds = new Set(dragOrder)
			const queue = [...dragOrder]
			const byId = new Map(items.map(item => [getId(item), item]))
			const next = items.map(item => (visibleIds.has(getId(item)) ? byId.get(queue.shift()!)! : item))
			if (next.some((item, i) => getId(item) !== getId(items[i]))) onReorder?.(next)
		}
		setDrag(null)
		setDragOrder(null)
		window.setTimeout(() => (suppressClickRef.current = false), 50)
	}

	const containerProps = {
		onPointerMove,
		onPointerUp: () => endDrag(true),
		onPointerCancel: () => endDrag(false),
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
				drag?.id === id && 'pointer-events-none opacity-30',
				drag && drag.id !== id && 'pointer-events-none'
			),
			style: drag ? { touchAction: 'none' as const } : undefined
		}
	}

	const draggedItem = drag ? items.find(item => getId(item) === drag.id) : undefined

	return { drag, orderedVisibleItems, draggedItem, containerProps, itemProps }
}

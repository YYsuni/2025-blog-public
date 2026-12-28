'use client'

import { useRef, useState } from 'react'

import { type AvatarItem } from './components/avatar-upload-dialog'
import { BloggerCard } from './components/blogger-card'
import { Input } from '@/components/ui'
import { cn } from '@/lib/utils'

export type BloggerStatus = 'recent' | 'disconnected'

export interface Blogger {
	name: string
	avatar: string
	url: string
	description: string
	stars: number
	status?: BloggerStatus
}

interface GridViewProps {
	bloggers: Blogger[]
	isEditMode?: boolean
	onUpdate?: (blogger: Blogger, oldBlogger: Blogger, avatarItem?: AvatarItem) => void
	onDelete?: (blogger: Blogger) => void
	onReorder?: (bloggers: Blogger[]) => void
}

const LONG_PRESS_MS = 400
const MOVE_CANCEL_PX = 8

interface DragState {
	url: string
	pointerId: number
	/** 拖动浮层位置（fixed）与尺寸 */
	x: number
	y: number
	width: number
	height: number
	/** 按下点相对卡片左上角偏移 */
	offsetX: number
	offsetY: number
}

export default function GridView({ bloggers, isEditMode = false, onUpdate, onDelete, onReorder }: GridViewProps) {
	const [searchTerm, setSearchTerm] = useState('')
	const [selectedCategory, setSelectedCategory] = useState<BloggerStatus>('recent')
	const [drag, setDrag] = useState<DragState | null>(null)
	/** 拖动中的实时顺序（仅当前分类可见项），松手才提交 */
	const [dragOrder, setDragOrder] = useState<string[] | null>(null)

	const pressRef = useRef<{ timer: number; startX: number; startY: number; pointerId: number } | null>(null)
	const suppressClickRef = useRef(false)
	const itemRefs = useRef(new Map<string, HTMLDivElement>())

	const filteredBloggers = bloggers.filter(blogger => {
		const status = blogger.status ?? 'recent'
		const matchesCategory = status === selectedCategory
		const matchesSearch =
			blogger.name.toLowerCase().includes(searchTerm.toLowerCase()) || blogger.description.toLowerCase().includes(searchTerm.toLowerCase())
		return matchesCategory && matchesSearch
	})

	// 拖动时按实时顺序渲染；其余情况按配置顺序
	const visibleBloggers = dragOrder
		? (dragOrder.map(url => filteredBloggers.find(b => b.url === url)).filter(Boolean) as Blogger[])
		: filteredBloggers

	const canDrag = isEditMode && !searchTerm

	const cancelPress = () => {
		if (pressRef.current) {
			window.clearTimeout(pressRef.current.timer)
			pressRef.current = null
		}
	}

	const handlePointerDown = (e: React.PointerEvent, blogger: Blogger) => {
		if (!canDrag || e.button !== 0) return
		// 编辑/删除按钮、链接、正在编辑的文本上长按不触发拖动
		if ((e.target as HTMLElement).closest('button, a, [contenteditable="true"], input, textarea')) return
		cancelPress()
		const el = itemRefs.current.get(blogger.url)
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
			setDragOrder(filteredBloggers.map(b => b.url))
			setDrag({
				url: blogger.url,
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

	const handlePointerMove = (e: React.PointerEvent) => {
		const press = pressRef.current
		if (press && e.pointerId === press.pointerId) {
			// 长按未触发前移动太多视为滚动/滑动，取消
			if (Math.hypot(e.clientX - press.startX, e.clientY - press.startY) > MOVE_CANCEL_PX) cancelPress()
			return
		}
		if (!drag || e.pointerId !== drag.pointerId || !dragOrder) return
		e.preventDefault()
		setDrag({ ...drag, x: e.clientX - drag.offsetX, y: e.clientY - drag.offsetY })

		// 指针落入哪张卡片，就把拖动项移到那个位置
		const from = dragOrder.indexOf(drag.url)
		for (const url of dragOrder) {
			if (url === drag.url) continue
			const el = itemRefs.current.get(url)
			if (!el) continue
			const r = el.getBoundingClientRect()
			if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
				const to = dragOrder.indexOf(url)
				if (to !== from) {
					const next = [...dragOrder]
					next.splice(from, 1)
					next.splice(to, 0, drag.url)
					setDragOrder(next)
				}
				break
			}
		}
	}

	const endDrag = (commit: boolean) => {
		cancelPress()
		if (drag && dragOrder && commit) {
			// 把当前分类的可见顺序写回完整列表：可见项占的位置不变，只换内容顺序
			const visibleUrls = new Set(dragOrder)
			const queue = [...dragOrder]
			const byUrl = new Map(bloggers.map(b => [b.url, b]))
			const next = bloggers.map(b => (visibleUrls.has(b.url) ? byUrl.get(queue.shift()!)! : b))
			if (next.some((b, i) => b.url !== bloggers[i].url)) onReorder?.(next)
		}
		setDrag(null)
		setDragOrder(null)
		// 松手后的 click 不能触发跳转/展开
		window.setTimeout(() => (suppressClickRef.current = false), 50)
	}

	const draggedBlogger = drag ? bloggers.find(b => b.url === drag.url) : undefined

	return (
		<div className='mx-auto w-full max-w-7xl px-6 pt-24 pb-12'>
			<div className='mb-8 space-y-4'>
				<Input
					type='text'
					placeholder='搜索博主...'
					value={searchTerm}
					onChange={e => setSearchTerm(e.target.value)}
					className='mx-auto block max-w-md'
				/>

				<div className='flex flex-wrap justify-center gap-2'>
					<button
						type='button'
						onClick={() => setSelectedCategory('recent')}
						className={`filter-pill rounded-full border px-4 py-1.5 text-sm transition-all ${
							selectedCategory === 'recent'
								? 'filter-pill-active border-brand bg-brand text-white shadow-xs'
								: 'border-border bg-card text-secondary hover:text-primary'
						}`}>
						近期更新
					</button>
					<button
						type='button'
						onClick={() => setSelectedCategory('disconnected')}
						className={`filter-pill rounded-full border px-4 py-1.5 text-sm transition-all ${
							selectedCategory === 'disconnected'
								? 'filter-pill-active border-brand bg-brand text-white shadow-xs'
								: 'border-border bg-card text-secondary hover:text-primary'
						}`}>
						长期失联
					</button>
				</div>
			</div>

			<div
				className='grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3'
				onPointerMove={handlePointerMove}
				onPointerUp={() => endDrag(true)}
				onPointerCancel={() => endDrag(false)}
				onClickCapture={e => {
					if (suppressClickRef.current) {
						e.preventDefault()
						e.stopPropagation()
					}
				}}
				onContextMenu={e => {
					if (canDrag) e.preventDefault()
				}}>
				{visibleBloggers.map(blogger => (
					<div
						key={blogger.url}
						ref={el => {
							if (el) itemRefs.current.set(blogger.url, el)
							else itemRefs.current.delete(blogger.url)
						}}
						onPointerDown={e => handlePointerDown(e, blogger)}
						className={cn(
							'transition-opacity duration-150',
							canDrag && 'select-none [-webkit-touch-callout:none] [&_img]:pointer-events-none',
							drag?.url === blogger.url && 'pointer-events-none opacity-30',
							drag && drag.url !== blogger.url && 'pointer-events-none'
						)}
						style={drag ? { touchAction: 'none' } : undefined}>
						<BloggerCard blogger={blogger} isEditMode={isEditMode} onUpdate={onUpdate} onDelete={() => onDelete?.(blogger)} />
					</div>
				))}
			</div>

			{/* 拖动浮层：跟随指针的卡片副本 */}
			{drag && draggedBlogger && (
				<div
					className='pointer-events-none fixed z-50 rotate-1 shadow-2xl'
					style={{ left: drag.x, top: drag.y, width: drag.width, height: drag.height }}>
					<BloggerCard blogger={draggedBlogger} isEditMode={isEditMode} />
				</div>
			)}

			{filteredBloggers.length === 0 && (
				<div className='mt-12 text-center text-gray-500'>
					<p>没有找到相关博主</p>
				</div>
			)}
		</div>
	)
}

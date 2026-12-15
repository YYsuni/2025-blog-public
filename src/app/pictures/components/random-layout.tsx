'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Layers, RotateCcw, Shuffle, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { FlatPictureItem } from './picture-lightbox'

interface RandomLayoutProps {
	items: FlatPictureItem[]
	isEditMode?: boolean
	onOpenIndex: (flatIndex: number) => void
	onDeleteSingle?: (pictureId: string, imageIndex: number | 'single') => void
}

type CardLayout = {
	x: number
	y: number
	rotation: number
}

const OFFSET_STORAGE_PREFIX = 'picture-desk-offset-'

const formatShortDate = (uploadedAt?: string) => {
	if (!uploadedAt) return ''
	const date = new Date(uploadedAt)
	if (Number.isNaN(date.getTime())) return uploadedAt
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	return `${year}.${month}.${day}`
}

const hashString = (str: string): number => {
	let hash = 2166136261
	for (let i = 0; i < str.length; i++) {
		hash ^= str.charCodeAt(i)
		hash = Math.imul(hash, 16777619)
	}
	return Math.abs(hash)
}

const seededRandom = (seed: number) => {
	let s = seed % 2147483647
	if (s <= 0) s += 2147483646
	return () => {
		s = (s * 16807) % 2147483647
		return (s - 1) / 2147483646
	}
}

const loadSavedOffset = (url: string): { x: number; y: number } => {
	if (typeof window === 'undefined') return { x: 0, y: 0 }
	try {
		const saved = localStorage.getItem(`${OFFSET_STORAGE_PREFIX}${url}`)
		if (saved) {
			const parsed = JSON.parse(saved)
			return { x: Number(parsed.x) || 0, y: Number(parsed.y) || 0 }
		}
	} catch {
		// ignore storage errors
	}
	return { x: 0, y: 0 }
}

const saveOffset = (url: string, offset: { x: number; y: number }) => {
	try {
		localStorage.setItem(`${OFFSET_STORAGE_PREFIX}${url}`, JSON.stringify(offset))
	} catch {
		// ignore storage errors
	}
}

const clearOffsets = (urls: string[]) => {
	try {
		urls.forEach(url => localStorage.removeItem(`${OFFSET_STORAGE_PREFIX}${url}`))
	} catch {
		// ignore storage errors
	}
}

/**
 * Generates an organic, well-spread jittered-grid layout across the usable viewport
 * so photos feel casually scattered on a desk without clumping into a single pile.
 */
const computeSpreadLayouts = (items: FlatPictureItem[], width: number, height: number, seedOffset: number): CardLayout[] => {
	const count = items.length
	if (count === 0 || !width || !height) return []

	const isMobile = width < 640
	const padX = isMobile ? 96 : Math.min(180, width * 0.14)
	const topPad = isMobile ? 168 : 190
	const bottomPad = isMobile ? 140 : 150

	const usableW = Math.max(width - padX * 2, 120)
	const usableH = Math.max(height - topPad - bottomPad, 220)

	// Pick grid dimensions matching the usable canvas aspect ratio
	const aspect = usableW / usableH
	const cols = Math.max(1, Math.round(Math.sqrt(count * aspect)))
	const rows = Math.max(1, Math.ceil(count / cols))

	const cellW = usableW / cols
	const cellH = usableH / rows

	// Deterministically shuffle slot indices so photos don't sit in rigid reading order
	const rng = seededRandom(1337 + seedOffset * 9973 + count * 31)
	const slotIndices = Array.from({ length: cols * rows }, (_, i) => i)
	for (let i = slotIndices.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1))
		;[slotIndices[i], slotIndices[j]] = [slotIndices[j], slotIndices[i]]
	}

	return items.map((item, idx) => {
		const slot = slotIndices[idx % slotIndices.length]
		const col = slot % cols
		const row = Math.floor(slot / cols)

		const itemRng = seededRandom(hashString(item.url) + seedOffset * 4999 + idx * 17)
		const jitterX = (itemRng() - 0.5) * cellW * 0.52
		const jitterY = (itemRng() - 0.5) * cellH * 0.48
		const rotation = (itemRng() - 0.5) * 20 // gentle -10deg to +10deg

		const x = padX + (col + 0.5) * cellW + jitterX
		const y = topPad + (row + 0.5) * cellH + jitterY

		return { x, y, rotation }
	})
}

interface PolaroidCardProps {
	item: FlatPictureItem
	index: number
	layout: CardLayout
	zIndex: number
	resetToken: number
	constraintsRef: React.RefObject<HTMLDivElement | null>
	isEditMode: boolean
	isCompact: boolean
	onBringToFront: () => void
	onOpen: () => void
	onDeleteSingle?: (pictureId: string, imageIndex: number | 'single') => void
}

function PolaroidCard({
	item,
	index,
	layout,
	zIndex,
	resetToken,
	constraintsRef,
	isEditMode,
	isCompact,
	onBringToFront,
	onOpen,
	onDeleteSingle
}: PolaroidCardProps) {
	const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>(() => loadSavedOffset(item.url))
	const [isHovered, setIsHovered] = useState(false)
	const [isDragging, setIsDragging] = useState(false)
	const pointerStartRef = useRef<{ x: number; y: number } | null>(null)
	const dragStartOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

	useEffect(() => {
		if (resetToken > 0) {
			setDragOffset({ x: 0, y: 0 })
		}
	}, [resetToken])

	const cardWidth = isCompact ? 168 : 224

	return (
		<motion.div
			drag
			dragConstraints={constraintsRef}
			dragElastic={0.08}
			dragMomentum={false}
			onPointerDown={e => {
				onBringToFront()
				pointerStartRef.current = { x: e.clientX, y: e.clientY }
			}}
			onPointerUp={e => {
				if (pointerStartRef.current) {
					const dist = Math.hypot(e.clientX - pointerStartRef.current.x, e.clientY - pointerStartRef.current.y)
					if (dist < 6) {
						onOpen()
					}
				}
				pointerStartRef.current = null
			}}
			onDragStart={() => {
				setIsDragging(true)
				dragStartOffsetRef.current = { ...dragOffset }
			}}
			onDragEnd={(_, info) => {
				setIsDragging(false)
				const nextOffset = {
					x: dragStartOffsetRef.current.x + info.offset.x,
					y: dragStartOffsetRef.current.y + info.offset.y
				}
				setDragOffset(nextOffset)
				saveOffset(item.url, nextOffset)
			}}
			onHoverStart={() => setIsHovered(true)}
			onHoverEnd={() => setIsHovered(false)}
			initial={{
				opacity: 0,
				scale: 0.78,
				left: layout.x,
				top: layout.y,
				rotate: layout.rotation * 1.4,
				x: dragOffset.x,
				y: dragOffset.y
			}}
			animate={{
				opacity: 1,
				scale: isDragging ? 1.07 : isHovered ? 1.04 : 1,
				left: layout.x,
				top: layout.y,
				rotate: isDragging ? 0 : isHovered ? layout.rotation * 0.35 : layout.rotation,
				x: dragOffset.x,
				y: dragOffset.y
			}}
			transition={{
				opacity: { duration: 0.35, delay: Math.min(index * 0.035, 0.35) },
				left: { type: 'spring', stiffness: 220, damping: 24 },
				top: { type: 'spring', stiffness: 220, damping: 24 },
				rotate: { type: 'spring', stiffness: 260, damping: 22 },
				scale: { type: 'spring', stiffness: 320, damping: 24 }
			}}
			style={{
				width: cardWidth,
				zIndex
			}}
			className={cn(
				'group pointer-events-auto absolute -translate-1/2 rounded-2xl border border-white/90 bg-white/95 p-2.5 pb-3 select-none',
				'shadow-[0_14px_34px_-10px_rgba(0,0,0,0.2),0_2px_8px_rgba(0,0,0,0.06)] transition-shadow duration-300',
				isDragging
					? 'cursor-grabbing shadow-[0_26px_54px_-12px_rgba(0,0,0,0.32)]'
					: 'cursor-grab hover:shadow-[0_22px_44px_-10px_rgba(0,0,0,0.26)]'
			)}>
			{/* Photo frame */}
			<div className='relative aspect-4/3 w-full overflow-hidden rounded-xl bg-black/5'>
				<img
					src={item.url}
					alt={item.description || 'picture'}
					loading='lazy'
					draggable={false}
					className='h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]'
				/>

				{/* Multi-image badge */}
				{item.groupCount > 1 && (
					<div className='pointer-events-none absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md'>
						<Layers className='h-2.5 w-2.5' />
						<span>
							{item.groupPosition}/{item.groupCount}
						</span>
					</div>
				)}
			</div>

			{/* Polaroid bottom chin */}
			<div className='mt-2.5 px-1'>
				<p className='truncate text-xs font-medium text-neutral-700'>
					{item.description || formatShortDate(item.uploadedAt) || '生活碎片'}
				</p>
				{item.description && item.uploadedAt && (
					<p className='mt-0.5 text-[10px] text-neutral-400 tabular-nums'>{formatShortDate(item.uploadedAt)}</p>
				)}
			</div>

			{/* Edit mode delete button */}
			{isEditMode && onDeleteSingle && (
				<button
					type='button'
					onPointerDown={e => e.stopPropagation()}
					onPointerUp={e => e.stopPropagation()}
					onClick={e => {
						e.stopPropagation()
						onDeleteSingle(item.pictureId, item.imageIndex)
					}}
					className='absolute -top-2 -right-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow-md transition-transform hover:scale-110 hover:bg-red-600'
					title='删除图片'>
					<X className='h-3.5 w-3.5' />
				</button>
			)}
		</motion.div>
	)
}

export const RandomLayout = ({ items, isEditMode = false, onOpenIndex, onDeleteSingle }: RandomLayoutProps) => {
	const containerRef = useRef<HTMLDivElement>(null)
	const [viewport, setViewport] = useState({ width: 0, height: 0 })
	const [seedOffset, setSeedOffset] = useState(0)
	const [resetToken, setResetToken] = useState(0)
	const [zOrder, setZOrder] = useState<Record<string, number>>({})
	const topZRef = useRef(20)

	useEffect(() => {
		const updateViewport = () => {
			setViewport({
				width: window.innerWidth,
				height: window.innerHeight
			})
		}

		updateViewport()
		window.addEventListener('resize', updateViewport)
		return () => window.removeEventListener('resize', updateViewport)
	}, [])

	const layouts = useMemo(
		() => computeSpreadLayouts(items, viewport.width, viewport.height, seedOffset),
		[items, viewport.width, viewport.height, seedOffset]
	)

	const handleBringToFront = (key: string) => {
		topZRef.current += 1
		const nextZ = topZRef.current
		setZOrder(prev => ({ ...prev, [key]: nextZ }))
	}

	const handleShuffle = () => {
		clearOffsets(items.map(i => i.url))
		setResetToken(t => t + 1)
		setSeedOffset(s => s + 1)
	}

	const handleReset = () => {
		clearOffsets(items.map(i => i.url))
		setResetToken(t => t + 1)
		setSeedOffset(0)
	}

	if (!items.length || !viewport.width || !viewport.height) {
		return null
	}

	const isCompact = viewport.width < 640

	return (
		<>
			{/* Full-screen interactive desk canvas */}
			<div ref={containerRef} className='fixed inset-0 z-10 overflow-hidden'>
				{items.map((item, index) => {
					const key = `${item.pictureId}-${item.imageIndex}-${item.url}`
					const layout = layouts[index]
					if (!layout) return null

					return (
						<PolaroidCard
							key={key}
							item={item}
							index={index}
							layout={layout}
							zIndex={zOrder[key] ?? index + 1}
							resetToken={resetToken}
							constraintsRef={containerRef}
							isEditMode={isEditMode}
							isCompact={isCompact}
							onBringToFront={() => handleBringToFront(key)}
							onOpen={() => onOpenIndex(index)}
							onDeleteSingle={onDeleteSingle}
						/>
					)
				})}
			</div>

			{/* Bottom floating desk controls */}
			<motion.div
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.3 }}
				className='border-border bg-card fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-full border px-2 py-1.5 shadow-lg backdrop-blur-md'>
				<button
					type='button'
					onClick={handleShuffle}
					className='text-primary hover:bg-brand/15 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors'>
					<Shuffle className='h-3.5 w-3.5' />
					<span>重新散落</span>
				</button>
				<span className='bg-border h-3.5 w-px' />
				<button
					type='button'
					onClick={handleReset}
					className='text-secondary hover:text-primary flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors hover:bg-black/5'>
					<RotateCcw className='h-3.5 w-3.5' />
					<span>复位</span>
				</button>
				<span className='bg-border hidden h-3.5 w-px sm:inline-block' />
				<span className='text-secondary hidden pr-2.5 pl-1 text-[11px] sm:inline-block'>拖动摆拍 · 点击查看大图</span>
			</motion.div>
		</>
	)
}

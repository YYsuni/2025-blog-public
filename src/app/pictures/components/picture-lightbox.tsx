'use client'

import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Calendar, ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface FlatPictureItem {
	url: string
	pictureId: string
	imageIndex: number | 'single'
	groupCount: number
	groupPosition: number
	description?: string
	uploadedAt?: string
}

interface PictureLightboxProps {
	items: FlatPictureItem[]
	activeIndex: number | null
	isEditMode?: boolean
	onClose: () => void
	onChangeIndex: (index: number) => void
	onDeleteSingle?: (pictureId: string, imageIndex: number | 'single') => void
}

const formatFullDate = (uploadedAt?: string) => {
	if (!uploadedAt) return ''
	const date = new Date(uploadedAt)
	if (Number.isNaN(date.getTime())) return uploadedAt

	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	const hours = String(date.getHours()).padStart(2, '0')
	const minutes = String(date.getMinutes()).padStart(2, '0')

	return `${year}-${month}-${day} ${hours}:${minutes}`
}

export function PictureLightbox({ items, activeIndex, isEditMode = false, onClose, onChangeIndex, onDeleteSingle }: PictureLightboxProps) {
	const thumbStripRef = useRef<HTMLDivElement>(null)
	const isOpen = activeIndex !== null && items[activeIndex] !== undefined
	const currentItem = isOpen ? items[activeIndex] : null

	useEffect(() => {
		if (!isOpen) return

		const prevOverflow = document.body.style.overflow
		document.body.style.overflow = 'hidden'

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onClose()
			} else if (e.key === 'ArrowLeft') {
				onChangeIndex((activeIndex - 1 + items.length) % items.length)
			} else if (e.key === 'ArrowRight') {
				onChangeIndex((activeIndex + 1) % items.length)
			}
		}

		window.addEventListener('keydown', handleKeyDown)
		return () => {
			document.body.style.overflow = prevOverflow
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [isOpen, activeIndex, items.length, onClose, onChangeIndex])

	useEffect(() => {
		if (!isOpen || !thumbStripRef.current) return
		const activeThumb = thumbStripRef.current.querySelector<HTMLElement>(`[data-thumb-index="${activeIndex}"]`)
		activeThumb?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
	}, [isOpen, activeIndex])

	const handlePrev = () => {
		if (activeIndex === null || items.length <= 1) return
		onChangeIndex((activeIndex - 1 + items.length) % items.length)
	}

	const handleNext = () => {
		if (activeIndex === null || items.length <= 1) return
		onChangeIndex((activeIndex + 1) % items.length)
	}

	return (
		<AnimatePresence>
			{isOpen && currentItem && activeIndex !== null && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.2 }}
					onClick={onClose}
					className='fixed inset-0 z-100 flex flex-col bg-black/80 backdrop-blur-xl'>
					{/* Top Bar */}
					<div className='flex items-center justify-between px-6 py-4 text-white/80' onClick={e => e.stopPropagation()}>
						<div className='flex items-center gap-3 text-sm'>
							<span className='rounded-full bg-white/10 px-3 py-1 font-medium tabular-nums'>
								{activeIndex + 1} / {items.length}
							</span>
							{currentItem.groupCount > 1 && (
								<span className='rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/70'>
									组图 {currentItem.groupPosition}/{currentItem.groupCount}
								</span>
							)}
						</div>

						<div className='flex items-center gap-2'>
							{isEditMode && onDeleteSingle && (
								<button
									type='button'
									onClick={() => {
										onDeleteSingle(currentItem.pictureId, currentItem.imageIndex)
										if (items.length <= 1) {
											onClose()
										} else if (activeIndex >= items.length - 1) {
											onChangeIndex(activeIndex - 1)
										}
									}}
									className='flex items-center gap-1.5 rounded-full bg-red-500/80 px-3.5 py-2 text-xs text-white transition-colors hover:bg-red-500'
									title='删除这张图片'>
									<Trash2 className='h-3.5 w-3.5' />
									删除
								</button>
							)}
							<button
								type='button'
								onClick={onClose}
								className='flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20'
								aria-label='关闭'>
								<X className='h-5 w-5' />
							</button>
						</div>
					</div>

					{/* Main Content */}
					<div className='relative flex min-h-0 flex-1 items-center justify-center gap-6 px-4 pb-4 md:px-14 lg:flex-row flex-col'>
						{/* Prev Button */}
						{items.length > 1 && (
							<button
								type='button'
								onClick={e => {
									e.stopPropagation()
									handlePrev()
								}}
								className='fixed top-1/2 left-3 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-white/25 md:left-5'
								aria-label='上一张'>
								<ChevronLeft className='h-6 w-6' />
							</button>
						)}

						{/* Image Stage */}
						<div className='flex min-h-0 flex-1 items-center justify-center' onClick={e => e.stopPropagation()}>
							<AnimatePresence mode='wait'>
								<motion.img
									key={currentItem.url}
									src={currentItem.url}
									alt={currentItem.description || 'picture'}
									initial={{ opacity: 0, scale: 0.96 }}
									animate={{ opacity: 1, scale: 1 }}
									exit={{ opacity: 0, scale: 0.96 }}
									transition={{ duration: 0.22, ease: 'easeOut' }}
									className='max-h-[68vh] max-w-full rounded-2xl object-contain shadow-2xl select-none lg:max-h-[76vh]'
									draggable={false}
								/>
							</AnimatePresence>
						</div>

						{/* Side / Bottom Caption Panel */}
						{(currentItem.description || currentItem.uploadedAt) && (
							<motion.div
								key={`caption-${currentItem.pictureId}`}
								initial={{ opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.22 }}
								onClick={e => e.stopPropagation()}
								className='w-full max-w-xl shrink-0 rounded-2xl border border-white/15 bg-white/10 p-5 text-white backdrop-blur-md lg:w-80 lg:self-center'>
								{currentItem.uploadedAt && (
									<div className='mb-3 flex items-center gap-1.5 text-xs text-white/65'>
										<Calendar className='h-3.5 w-3.5' />
										<span>{formatFullDate(currentItem.uploadedAt)}</span>
									</div>
								)}
								{currentItem.description ? (
									<p className='text-sm leading-relaxed whitespace-pre-wrap text-white/95'>{currentItem.description}</p>
								) : (
									<p className='text-xs text-white/45'>暂无配文</p>
								)}
							</motion.div>
						)}

						{/* Next Button */}
						{items.length > 1 && (
							<button
								type='button'
								onClick={e => {
									e.stopPropagation()
									handleNext()
								}}
								className='fixed top-1/2 right-3 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-white/25 md:right-5'
								aria-label='下一张'>
								<ChevronRight className='h-6 w-6' />
							</button>
						)}
					</div>

					{/* Bottom Thumbnail Strip */}
					{items.length > 1 && (
						<div className='px-6 pt-1 pb-5' onClick={e => e.stopPropagation()}>
							<div ref={thumbStripRef} className='scrollbar-none mx-auto flex max-w-3xl items-center gap-2 overflow-x-auto py-1'>
								{items.map((item, idx) => {
									const isActive = idx === activeIndex
									return (
										<button
											key={`${item.pictureId}-${item.imageIndex}-${item.url}`}
											type='button'
											data-thumb-index={idx}
											onClick={() => onChangeIndex(idx)}
											className={cn(
												'h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200',
												isActive ? 'scale-105 border-white opacity-100 shadow-lg' : 'border-transparent opacity-45 hover:opacity-80'
											)}>
											<img src={item.url} alt='' className='h-full w-full object-cover' loading='lazy' />
										</button>
									)
								})}
							</div>
						</div>
					)}
				</motion.div>
			)}
		</AnimatePresence>
	)
}

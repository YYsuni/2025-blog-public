'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Calendar, Check, Pencil, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Picture } from '../page'
import type { FlatPictureItem } from './picture-lightbox'

interface TimelineViewProps {
	pictures: Picture[]
	flatItems: FlatPictureItem[]
	isEditMode?: boolean
	onOpenIndex: (flatIndex: number) => void
	onDeleteSingle?: (pictureId: string, imageIndex: number | 'single') => void
	onUpdateDescription?: (pictureId: string, description: string) => void
}

const formatMonthKey = (uploadedAt?: string) => {
	if (!uploadedAt) return '未分类'
	const date = new Date(uploadedAt)
	if (Number.isNaN(date.getTime())) return '未分类'
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	return `${year} 年 ${month} 月`
}

const formatDayTime = (uploadedAt?: string) => {
	if (!uploadedAt) return ''
	const date = new Date(uploadedAt)
	if (Number.isNaN(date.getTime())) return uploadedAt
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	const hours = String(date.getHours()).padStart(2, '0')
	const minutes = String(date.getMinutes()).padStart(2, '0')
	return `${month}月${day}日 · ${hours}:${minutes}`
}

interface TimelineEntryCardProps {
	picture: Picture
	images: Array<{ url: string; imageIndex: number | 'single'; flatIndex: number }>
	entryIndex: number
	isEditMode: boolean
	onOpenIndex: (flatIndex: number) => void
	onDeleteSingle?: (pictureId: string, imageIndex: number | 'single') => void
	onUpdateDescription?: (pictureId: string, description: string) => void
}

function TimelineEntryCard({
	picture,
	images,
	entryIndex,
	isEditMode,
	onOpenIndex,
	onDeleteSingle,
	onUpdateDescription
}: TimelineEntryCardProps) {
	const [isEditingDesc, setIsEditingDesc] = useState(false)
	const [draftDesc, setDraftDesc] = useState(picture.description || '')

	useEffect(() => {
		setDraftDesc(picture.description || '')
	}, [picture.description])

	useEffect(() => {
		if (!isEditMode) setIsEditingDesc(false)
	}, [isEditMode])

	const handleSave = () => {
		onUpdateDescription?.(picture.id, draftDesc.trim())
		setIsEditingDesc(false)
	}

	const isSingle = images.length === 1

	return (
		<motion.article
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.35, delay: Math.min(entryIndex * 0.04, 0.3), ease: 'easeOut' }}
			className='relative pl-7 sm:pl-9'>
			{/* Timeline node */}
			<span className='border-brand bg-bg absolute top-6 left-0 z-10 h-3 w-3 -translate-x-1/2 rounded-full border-2 shadow-xs' />

			<div className='bg-card border-border overflow-hidden rounded-3xl border p-4 backdrop-blur-sm transition-shadow duration-300 hover:shadow-lg sm:p-5'>
				<div className={cn('flex flex-col gap-4', isSingle && 'md:flex-row md:items-center md:gap-6')}>
					{/* Media */}
					<div
						className={cn(
							isSingle
								? 'w-full shrink-0 md:w-72 lg:w-80'
								: images.length === 2
									? 'grid grid-cols-2 gap-2.5'
									: 'grid grid-cols-2 gap-2.5 sm:grid-cols-3'
						)}>
						{images.map(img => (
							<div
								key={`${picture.id}-${img.imageIndex}-${img.url}`}
								onClick={() => onOpenIndex(img.flatIndex)}
								className={cn(
									'group relative cursor-pointer overflow-hidden rounded-2xl bg-black/5',
									!isSingle && 'aspect-4/3'
								)}>
								<img
									src={img.url}
									alt={picture.description || 'picture'}
									loading='lazy'
									draggable={false}
									className={cn(
										'block w-full transition-transform duration-500 ease-out select-none group-hover:scale-[1.03]',
										isSingle ? 'max-h-72 object-cover' : 'h-full object-cover'
									)}
								/>

								{isEditMode && onDeleteSingle && (
									<button
										type='button'
										onClick={e => {
											e.stopPropagation()
											onDeleteSingle(picture.id, img.imageIndex)
										}}
										className='absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-red-500/90 text-white shadow-md backdrop-blur-sm transition-transform hover:scale-105 hover:bg-red-600'
										title='删除图片'>
										<X className='h-3.5 w-3.5' />
									</button>
								)}
							</div>
						))}
					</div>

					{/* Text Content */}
					<div className='flex min-w-0 flex-1 flex-col justify-between gap-3'>
						<div className='flex items-center justify-between gap-2'>
							<div className='text-secondary flex items-center gap-1.5 text-xs tabular-nums'>
								<Calendar className='h-3.5 w-3.5' />
								<span>{formatDayTime(picture.uploadedAt)}</span>
							</div>

							{isEditMode && onUpdateDescription && !isEditingDesc && (
								<button
									type='button'
									onClick={() => setIsEditingDesc(true)}
									className='text-secondary hover:text-primary flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition-colors hover:bg-black/5'>
									<Pencil className='h-3 w-3' />
									编辑配文
								</button>
							)}
						</div>

						{isEditingDesc ? (
							<div className='space-y-2'>
								<textarea
									value={draftDesc}
									onChange={e => setDraftDesc(e.target.value)}
									placeholder='写点配文...'
									rows={3}
									className='border-border text-primary w-full resize-none rounded-xl border bg-white/75 px-3 py-2 text-sm leading-relaxed focus:outline-none'
								/>
								<div className='flex justify-end gap-1.5'>
									<button
										type='button'
										onClick={() => {
											setDraftDesc(picture.description || '')
											setIsEditingDesc(false)
										}}
										className='text-secondary rounded-lg px-2.5 py-1 text-xs transition-colors hover:bg-black/5'>
										取消
									</button>
									<button
										type='button'
										onClick={handleSave}
										className='bg-brand flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-white transition-opacity hover:opacity-90'>
										<Check className='h-3 w-3' />
										确定
									</button>
								</div>
							</div>
						) : picture.description ? (
							<p className='text-primary text-sm leading-relaxed whitespace-pre-wrap sm:text-[15px]'>{picture.description}</p>
						) : (
							<p className='text-secondary/60 text-xs italic'>没有写下文字，让画面自己说话。</p>
						)}
					</div>
				</div>
			</div>
		</motion.article>
	)
}

export function TimelineView({ pictures, flatItems, isEditMode = false, onOpenIndex, onDeleteSingle, onUpdateDescription }: TimelineViewProps) {
	// Map (pictureId::imageIndex) -> flatIndex for Lightbox sync
	const flatIndexMap = useMemo(() => {
		const map = new Map<string, number>()
		flatItems.forEach((item, idx) => {
			map.set(`${item.pictureId}::${item.imageIndex}`, idx)
		})
		return map
	}, [flatItems])

	const groups = useMemo(() => {
		const list: Array<{ monthLabel: string; entries: Picture[] }> = []
		const groupMap = new Map<string, Picture[]>()

		for (const pic of pictures) {
			const key = formatMonthKey(pic.uploadedAt)
			let arr = groupMap.get(key)
			if (!arr) {
				arr = []
				groupMap.set(key, arr)
				list.push({ monthLabel: key, entries: arr })
			}
			arr.push(pic)
		}

		return list
	}, [pictures])

	let runningIndex = 0

	return (
		<div className='mx-auto max-w-4xl space-y-10'>
			{groups.map(group => (
				<section key={group.monthLabel} className='space-y-5'>
					<div className='flex items-center gap-3'>
						<h2 className='text-primary text-lg font-semibold tracking-tight tabular-nums'>{group.monthLabel}</h2>
						<span className='bg-border h-px flex-1' />
						<span className='text-secondary text-xs tabular-nums'>{group.entries.length} 条记录</span>
					</div>

					<div className='relative ml-2 space-y-5 before:absolute before:top-3 before:bottom-3 before:left-0 before:w-px before:bg-linear-to-b before:from-brand/50 before:via-border before:to-transparent sm:ml-3'>
						{group.entries.map(picture => {
							const images: Array<{ url: string; imageIndex: number | 'single'; flatIndex: number }> = []
							if (picture.image) {
								const fi = flatIndexMap.get(`${picture.id}::single`)
								if (fi !== undefined) images.push({ url: picture.image, imageIndex: 'single', flatIndex: fi })
							}
							if (picture.images && picture.images.length > 0) {
								picture.images.forEach((url, idx) => {
									const fi = flatIndexMap.get(`${picture.id}::${idx}`)
									if (fi !== undefined) images.push({ url, imageIndex: idx, flatIndex: fi })
								})
							}

							if (images.length === 0) return null
							const currentEntryIndex = runningIndex++

							return (
								<TimelineEntryCard
									key={picture.id}
									picture={picture}
									images={images}
									entryIndex={currentEntryIndex}
									isEditMode={isEditMode}
									onOpenIndex={onOpenIndex}
									onDeleteSingle={onDeleteSingle}
									onUpdateDescription={onUpdateDescription}
								/>
							)
						})}
					</div>
				</section>
			))}
		</div>
	)
}

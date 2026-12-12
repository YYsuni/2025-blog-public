'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowDownWideNarrow, ArrowUpNarrowWide, CalendarDays, Check, Columns3, Layers, Pencil, Rows3, Sparkles, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Picture } from '../page'
import { PictureLightbox, type FlatPictureItem } from './picture-lightbox'
import { TimelineView } from './timeline-view'
import { JustifiedView } from './justified-view'
import { RandomLayout } from './random-layout'

export type GalleryViewMode = 'masonry' | 'timeline' | 'justified' | 'scatter'

const VIEW_MODE_STORAGE_KEY = 'pictures-view-mode-v2'

const VIEW_MODES: Array<{ id: GalleryViewMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
	{ id: 'timeline', label: '时间轴', icon: CalendarDays },
	{ id: 'masonry', label: '瀑布流', icon: Columns3 },
	{ id: 'justified', label: '摄影墙', icon: Rows3 },
	{ id: 'scatter', label: '散落', icon: Sparkles }
]

interface MasonryGalleryProps {
	pictures: Picture[]
	isEditMode?: boolean
	onDeleteSingle?: (pictureId: string, imageIndex: number | 'single') => void
	onUpdateDescription?: (pictureId: string, description: string) => void
}

const formatShortDate = (uploadedAt?: string) => {
	if (!uploadedAt) return ''
	const date = new Date(uploadedAt)
	if (Number.isNaN(date.getTime())) return uploadedAt

	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')

	return `${year}.${month}.${day}`
}

const getYear = (uploadedAt?: string): string | null => {
	if (!uploadedAt) return null
	const date = new Date(uploadedAt)
	if (Number.isNaN(date.getTime())) return null
	return String(date.getFullYear())
}

const useColumnCount = () => {
	const [columns, setColumns] = useState(3)

	useEffect(() => {
		const updateColumns = () => {
			const w = window.innerWidth
			if (w >= 1280) setColumns(4)
			else if (w >= 1024) setColumns(3)
			else if (w >= 640) setColumns(2)
			else setColumns(1)
		}

		updateColumns()
		window.addEventListener('resize', updateColumns)
		return () => window.removeEventListener('resize', updateColumns)
	}, [])

	return columns
}

interface GalleryCardProps {
	item: FlatPictureItem
	index: number
	isEditMode: boolean
	onOpen: () => void
	onDeleteSingle?: (pictureId: string, imageIndex: number | 'single') => void
	onUpdateDescription?: (pictureId: string, description: string) => void
}

function GalleryCard({ item, index, isEditMode, onOpen, onDeleteSingle, onUpdateDescription }: GalleryCardProps) {
	const [isEditingDesc, setIsEditingDesc] = useState(false)
	const [draftDesc, setDraftDesc] = useState(item.description || '')

	useEffect(() => {
		setDraftDesc(item.description || '')
	}, [item.description])

	useEffect(() => {
		if (!isEditMode) {
			setIsEditingDesc(false)
		}
	}, [isEditMode])

	const handleSaveDesc = () => {
		onUpdateDescription?.(item.pictureId, draftDesc.trim())
		setIsEditingDesc(false)
	}

	return (
		<motion.article
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.32), ease: 'easeOut' }}
			className={cn(
				'group bg-card border-border relative overflow-hidden rounded-3xl border backdrop-blur-sm transition-all duration-300',
				!isEditingDesc && 'hover:-translate-y-1 hover:shadow-xl'
			)}>
			{/* Image Area */}
			<div onClick={onOpen} className='relative cursor-pointer overflow-hidden bg-black/5'>
				<img
					src={item.url}
					alt={item.description || 'picture'}
					loading='lazy'
					draggable={false}
					className='block h-auto w-full object-cover transition-transform duration-500 ease-out select-none group-hover:scale-[1.03]'
				/>

				{/* Subtle hover gradient */}
				<div className='pointer-events-none absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100' />

				{/* Multi-image badge */}
				{item.groupCount > 1 && (
					<div className='pointer-events-none absolute top-3 left-3 flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md'>
						<Layers className='h-3 w-3' />
						<span>
							{item.groupPosition}/{item.groupCount}
						</span>
					</div>
				)}

				{/* Edit Mode Actions */}
				{isEditMode && (
					<div className='absolute top-3 right-3 z-10 flex items-center gap-1.5' onClick={e => e.stopPropagation()}>
						{onUpdateDescription && (
							<button
								type='button'
								onClick={() => setIsEditingDesc(prev => !prev)}
								className='flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md backdrop-blur-sm transition-transform hover:scale-105 hover:bg-white'
								title='编辑配文'>
								<Pencil className='h-3.5 w-3.5' />
							</button>
						)}
						{onDeleteSingle && (
							<button
								type='button'
								onClick={() => onDeleteSingle(item.pictureId, item.imageIndex)}
								className='flex h-7 w-7 items-center justify-center rounded-full bg-red-500/90 text-white shadow-md backdrop-blur-sm transition-transform hover:scale-105 hover:bg-red-600'
								title='删除图片'>
								<X className='h-3.5 w-3.5' />
							</button>
						)}
					</div>
				)}
			</div>

			{/* Caption & Date Footer */}
			{(item.description || item.uploadedAt || isEditingDesc) && (
				<div className='px-4 py-3.5'>
					{isEditingDesc ? (
						<div className='space-y-2'>
							<textarea
								value={draftDesc}
								onChange={e => setDraftDesc(e.target.value)}
								placeholder='写点配文...'
								rows={3}
								className='border-border text-primary w-full resize-none rounded-xl border bg-white/75 px-3 py-2 text-xs leading-relaxed focus:outline-none'
							/>
							<div className='flex justify-end gap-1.5'>
								<button
									type='button'
									onClick={() => {
										setDraftDesc(item.description || '')
										setIsEditingDesc(false)
									}}
									className='text-secondary rounded-lg px-2.5 py-1 text-xs transition-colors hover:bg-black/5'>
									取消
								</button>
								<button
									type='button'
									onClick={handleSaveDesc}
									className='bg-brand flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-white transition-opacity hover:opacity-90'>
									<Check className='h-3 w-3' />
									确定
								</button>
							</div>
						</div>
					) : (
						<div onClick={onOpen} className='cursor-pointer'>
							{item.description && <p className='text-primary line-clamp-2 text-[13px] leading-relaxed'>{item.description}</p>}
							{item.uploadedAt && (
								<div className={cn('text-secondary text-[11px] tabular-nums', item.description && 'mt-2')}>
									{formatShortDate(item.uploadedAt)}
								</div>
							)}
						</div>
					)}
				</div>
			)}
		</motion.article>
	)
}

export function MasonryGallery({ pictures, isEditMode = false, onDeleteSingle, onUpdateDescription }: MasonryGalleryProps) {
	const columnCount = useColumnCount()
	const [viewMode, setViewMode] = useState<GalleryViewMode>('timeline')
	const [selectedYear, setSelectedYear] = useState<string>('all')
	const [sortDesc, setSortDesc] = useState(true)
	const [activeIndex, setActiveIndex] = useState<number | null>(null)

	useEffect(() => {
		try {
			const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY) as GalleryViewMode | null
			if (saved && VIEW_MODES.some(m => m.id === saved)) {
				setViewMode(saved)
			}
		} catch {
			// ignore storage errors
		}
	}, [])

	const handleChangeViewMode = (mode: GalleryViewMode) => {
		setViewMode(mode)
		setActiveIndex(null)
		try {
			localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode)
		} catch {
			// ignore storage errors
		}
	}

	const years = useMemo(() => {
		const set = new Set<string>()
		pictures.forEach(p => {
			const y = getYear(p.uploadedAt)
			if (y) set.add(y)
		})
		return Array.from(set).sort((a, b) => Number(b) - Number(a))
	}, [pictures])

	const filteredPictures = useMemo(() => {
		const sorted = [...pictures].sort((a, b) => {
			const ta = new Date(a.uploadedAt || 0).getTime()
			const tb = new Date(b.uploadedAt || 0).getTime()
			return sortDesc ? tb - ta : ta - tb
		})

		return selectedYear === 'all' ? sorted : sorted.filter(p => getYear(p.uploadedAt) === selectedYear)
	}, [pictures, selectedYear, sortDesc])

	const flatItems = useMemo<FlatPictureItem[]>(() => {
		const result: FlatPictureItem[] = []
		for (const picture of filteredPictures) {
			if (picture.image) {
				result.push({
					url: picture.image,
					pictureId: picture.id,
					imageIndex: 'single',
					groupCount: 1,
					groupPosition: 1,
					description: picture.description,
					uploadedAt: picture.uploadedAt
				})
			}

			if (picture.images && picture.images.length > 0) {
				picture.images.forEach((url, idx) => {
					result.push({
						url,
						pictureId: picture.id,
						imageIndex: idx,
						groupCount: picture.images!.length,
						groupPosition: idx + 1,
						description: picture.description,
						uploadedAt: picture.uploadedAt
					})
				})
			}
		}

		return result
	}, [filteredPictures])

	// Distribute items round-robin across columns to preserve left-to-right chronological order
	const columns = useMemo(() => {
		const cols: Array<Array<{ item: FlatPictureItem; flatIndex: number }>> = Array.from({ length: columnCount }, () => [])
		flatItems.forEach((item, flatIndex) => {
			cols[flatIndex % columnCount].push({ item, flatIndex })
		})
		return cols
	}, [flatItems, columnCount])

	if (pictures.length === 0) {
		return null
	}

	const isScatter = viewMode === 'scatter'

	return (
		<>
			<div className={cn('mx-auto w-full max-w-7xl px-6 pt-24', isScatter ? 'pointer-events-none relative z-40 pb-4' : 'pb-20')}>
				{/* Top Toolbar: View Switcher + Year Filter + Sort */}
				<div className='mb-8 flex flex-wrap items-center justify-between gap-3'>
					{/* View Mode Switcher */}
					<div className='border-border bg-card pointer-events-auto inline-flex items-center gap-1 rounded-full border p-1 backdrop-blur-md'>
						{VIEW_MODES.map(mode => {
							const Icon = mode.icon
							const isActive = viewMode === mode.id
							return (
								<button
									key={mode.id}
									type='button'
									onClick={() => handleChangeViewMode(mode.id)}
									className={cn(
										'relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
										isActive ? 'text-white' : 'text-secondary hover:text-primary'
									)}>
									{isActive && (
										<motion.span
											layoutId='pictures-view-tab'
											transition={{ type: 'spring', stiffness: 420, damping: 32 }}
											className='bg-brand absolute inset-0 -z-10 rounded-full shadow-xs'
										/>
									)}
									<Icon className='h-3.5 w-3.5' />
									<span>{mode.label}</span>
								</button>
							)
						})}
					</div>

					{/* Year Filter & Sort */}
					<div className='pointer-events-auto flex flex-wrap items-center gap-2'>
						{years.length > 1 && (
							<>
								<button
									type='button'
									onClick={() => setSelectedYear('all')}
									className={cn(
										'filter-pill rounded-full border px-3.5 py-1.5 text-xs transition-all',
										selectedYear === 'all'
											? 'filter-pill-active border-brand bg-brand text-white shadow-xs'
											: 'border-border bg-card text-secondary hover:text-primary backdrop-blur-sm'
									)}>
									全部
								</button>
								{years.map(year => (
									<button
										type='button'
										key={year}
										onClick={() => setSelectedYear(year)}
										className={cn(
											'filter-pill rounded-full border px-3.5 py-1.5 text-xs tabular-nums transition-all',
											selectedYear === year
												? 'filter-pill-active border-brand bg-brand text-white shadow-xs'
												: 'border-border bg-card text-secondary hover:text-primary backdrop-blur-sm'
										)}>
										{year}
									</button>
								))}
							</>
						)}

						<span className='text-secondary ml-1 text-xs tabular-nums'>共 {flatItems.length} 张</span>

						{!isScatter && (
							<button
								type='button'
								onClick={() => setSortDesc(prev => !prev)}
								className='border-border bg-card text-secondary hover:text-primary flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs backdrop-blur-sm transition-colors'>
								{sortDesc ? <ArrowDownWideNarrow className='h-3.5 w-3.5' /> : <ArrowUpNarrowWide className='h-3.5 w-3.5' />}
								<span>{sortDesc ? '最新优先' : '最早优先'}</span>
							</button>
						)}
					</div>
				</div>

				{/* Structured Views */}
				{viewMode === 'masonry' && (
					<div className='flex items-start gap-5'>
						{columns.map((col, colIdx) => (
							<div key={colIdx} className='flex min-w-0 flex-1 flex-col gap-5'>
								{col.map(({ item, flatIndex }) => (
									<GalleryCard
										key={`${item.pictureId}-${item.imageIndex}-${item.url}`}
										item={item}
										index={flatIndex}
										isEditMode={isEditMode}
										onOpen={() => setActiveIndex(flatIndex)}
										onDeleteSingle={onDeleteSingle}
										onUpdateDescription={onUpdateDescription}
									/>
								))}
							</div>
						))}
					</div>
				)}

				{viewMode === 'timeline' && (
					<TimelineView
						pictures={filteredPictures}
						flatItems={flatItems}
						isEditMode={isEditMode}
						onOpenIndex={setActiveIndex}
						onDeleteSingle={onDeleteSingle}
						onUpdateDescription={onUpdateDescription}
					/>
				)}

				{viewMode === 'justified' && (
					<JustifiedView
						items={flatItems}
						isEditMode={isEditMode}
						onOpenIndex={setActiveIndex}
						onDeleteSingle={onDeleteSingle}
					/>
				)}
			</div>

			{/* Scatter Desk View */}
			{isScatter && (
				<RandomLayout items={flatItems} isEditMode={isEditMode} onOpenIndex={setActiveIndex} onDeleteSingle={onDeleteSingle} />
			)}

			{/* Shared Immersive Lightbox */}
			<PictureLightbox
				items={flatItems}
				activeIndex={activeIndex}
				isEditMode={isEditMode}
				onClose={() => setActiveIndex(null)}
				onChangeIndex={setActiveIndex}
				onDeleteSingle={onDeleteSingle}
			/>
		</>
	)
}

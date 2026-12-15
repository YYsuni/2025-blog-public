'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import { Layers, X } from 'lucide-react'
import type { FlatPictureItem } from './picture-lightbox'

interface JustifiedViewProps {
	items: FlatPictureItem[]
	isEditMode?: boolean
	onOpenIndex: (flatIndex: number) => void
	onDeleteSingle?: (pictureId: string, imageIndex: number | 'single') => void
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

const TARGET_ROW_HEIGHT = 240

export function JustifiedView({ items, isEditMode = false, onOpenIndex, onDeleteSingle }: JustifiedViewProps) {
	const [ratios, setRatios] = useState<Record<string, number>>({})

	const handleImageLoad = (url: string, e: React.SyntheticEvent<HTMLImageElement>) => {
		const { naturalWidth, naturalHeight } = e.currentTarget
		if (!naturalWidth || !naturalHeight) return
		const ratio = Math.min(Math.max(naturalWidth / naturalHeight, 0.55), 2.4)
		setRatios(prev => (prev[url] === ratio ? prev : { ...prev, [url]: ratio }))
	}

	return (
		<div className='flex flex-wrap gap-3'>
			{items.map((item, idx) => {
				const ratio = ratios[item.url] ?? 1.25
				return (
					<motion.div
						key={`${item.pictureId}-${item.imageIndex}-${item.url}`}
						initial={{ opacity: 0, scale: 0.96 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.25), ease: 'easeOut' }}
						onClick={() => onOpenIndex(idx)}
						style={{
							flexGrow: ratio * 100,
							flexBasis: `${Math.round(ratio * TARGET_ROW_HEIGHT)}px`
						}}
						className='group border-border relative h-52 cursor-pointer overflow-hidden rounded-2xl border bg-black/5 shadow-xs transition-shadow duration-300 hover:shadow-xl sm:h-60'>
						<img
							src={item.url}
							alt={item.description || 'picture'}
							loading='lazy'
							draggable={false}
							onLoad={e => handleImageLoad(item.url, e)}
							className='h-full w-full object-cover transition-transform duration-500 ease-out select-none group-hover:scale-105'
						/>

						{/* Hover overlay with caption & date */}
						<div className='pointer-events-none absolute inset-0 flex flex-col justify-end bg-linear-to-t from-black/70 via-black/15 to-transparent p-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100'>
							{item.description && <p className='line-clamp-2 text-xs leading-relaxed text-white/95'>{item.description}</p>}
							{item.uploadedAt && (
								<span className='mt-1 text-[11px] text-white/70 tabular-nums'>{formatShortDate(item.uploadedAt)}</span>
							)}
						</div>

						{/* Multi-image badge */}
						{item.groupCount > 1 && (
							<div className='pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-md'>
								<Layers className='h-3 w-3' />
								<span>
									{item.groupPosition}/{item.groupCount}
								</span>
							</div>
						)}

						{/* Edit Mode Delete */}
						{isEditMode && onDeleteSingle && (
							<button
								type='button'
								onClick={e => {
									e.stopPropagation()
									onDeleteSingle(item.pictureId, item.imageIndex)
								}}
								className='absolute top-2.5 right-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-red-500/90 text-white shadow-md backdrop-blur-sm transition-transform hover:scale-105 hover:bg-red-600'
								title='删除图片'>
								<X className='h-3.5 w-3.5' />
							</button>
						)}
					</motion.div>
				)
			})}
			{/* Prevent the last row from over-stretching */}
			<div className='pointer-events-none h-0 flex-grow-[10]' aria-hidden='true' />
		</div>
	)
}

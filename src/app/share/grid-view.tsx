'use client'

import { useState } from 'react'

import { type LogoItem } from './components/logo-upload-dialog'
import { ShareCard, type Share } from './components/share-card'
import { Input } from '@/components/ui'
import { useLongPressDragSort } from '@/hooks/use-long-press-drag-sort'

interface GridViewProps {
	shares: Share[]
	isEditMode?: boolean
	onUpdate?: (share: Share, oldShare: Share, logoItem?: LogoItem) => void
	onDelete?: (share: Share) => void
	onReorder?: (shares: Share[]) => void
}

export default function GridView({ shares, isEditMode = false, onUpdate, onDelete, onReorder }: GridViewProps) {
	const [searchTerm, setSearchTerm] = useState('')
	const [selectedTag, setSelectedTag] = useState<string>('all')

	const allTags = Array.from(new Set(shares.flatMap(share => share.tags)))

	const filteredShares = shares.filter(share => {
		const matchesSearch = share.name.toLowerCase().includes(searchTerm.toLowerCase()) || share.description.toLowerCase().includes(searchTerm.toLowerCase())
		const matchesTag = selectedTag === 'all' || share.tags.includes(selectedTag)
		return matchesSearch && matchesTag
	})

	const { drag, orderedVisibleItems: visibleShares, draggedItem: draggedShare, containerProps, itemProps } = useLongPressDragSort({
		items: shares,
		visibleItems: filteredShares,
		getId: share => share.url,
		enabled: isEditMode && !searchTerm,
		onReorder
	})

	return (
		<div className='mx-auto w-full max-w-7xl px-6 pt-24 pb-12'>
			<div className='mb-8 space-y-4'>
				<Input
					type='text'
					placeholder='搜索资源...'
					value={searchTerm}
					onChange={e => setSearchTerm(e.target.value)}
					className='mx-auto block max-w-md'
				/>

				<div className='flex flex-wrap justify-center gap-2'>
					<button
						type='button'
						onClick={() => setSelectedTag('all')}
						className={`filter-pill rounded-full border px-4 py-1.5 text-sm transition-all ${
							selectedTag === 'all'
								? 'filter-pill-active border-brand bg-brand text-white shadow-xs'
								: 'border-border bg-card text-secondary hover:text-primary'
						}`}>
						全部
					</button>
					{allTags.map(tag => (
						<button
							type='button'
							key={tag}
							onClick={() => setSelectedTag(tag)}
							className={`filter-pill rounded-full border px-4 py-1.5 text-sm transition-all ${
								selectedTag === tag
									? 'filter-pill-active border-brand bg-brand text-white shadow-xs'
									: 'border-border bg-card text-secondary hover:text-primary'
							}`}>
							{tag}
						</button>
					))}
				</div>
			</div>

			<div className='grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3' {...containerProps}>
				{visibleShares.map(share => (
					<div key={share.url} {...itemProps(share)}>
						<ShareCard share={share} isEditMode={isEditMode} onUpdate={onUpdate} onDelete={() => onDelete?.(share)} />
					</div>
				))}
			</div>

			{drag && draggedShare && (
				<div className='pointer-events-none fixed z-50 rotate-1 shadow-2xl' style={{ left: drag.x, top: drag.y, width: drag.width, height: drag.height }}>
					<ShareCard share={draggedShare} isEditMode={isEditMode} />
				</div>
			)}

			{filteredShares.length === 0 && (
				<div className='mt-12 text-center text-gray-500'>
					<p>没有找到相关资源</p>
				</div>
			)}
		</div>
	)
}

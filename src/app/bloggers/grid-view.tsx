'use client'

import { useState } from 'react'

import { type AvatarItem } from './components/avatar-upload-dialog'
import { BloggerCard } from './components/blogger-card'
import { Input } from '@/components/ui'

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
}

export default function GridView({ bloggers, isEditMode = false, onUpdate, onDelete }: GridViewProps) {
	const [searchTerm, setSearchTerm] = useState('')
	const [selectedCategory, setSelectedCategory] = useState<BloggerStatus>('recent')

	const filteredBloggers = bloggers.filter(blogger => {
		const status = blogger.status ?? 'recent'
		const matchesCategory = status === selectedCategory
		const matchesSearch =
			blogger.name.toLowerCase().includes(searchTerm.toLowerCase()) || blogger.description.toLowerCase().includes(searchTerm.toLowerCase())
		return matchesCategory && matchesSearch
	})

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

			<div className='grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3'>
				{filteredBloggers.map(blogger => (
					<BloggerCard key={blogger.url} blogger={blogger} isEditMode={isEditMode} onUpdate={onUpdate} onDelete={() => onDelete?.(blogger)} />
				))}
			</div>

			{filteredBloggers.length === 0 && (
				<div className='mt-12 text-center text-gray-500'>
					<p>没有找到相关博主</p>
				</div>
			)}
		</div>
	)
}

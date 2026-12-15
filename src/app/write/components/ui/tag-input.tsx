'use client'

import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { useBlogIndex } from '@/hooks/use-blog-index'

type TagInputProps = {
	tags: string[]
	onChange: (tags: string[]) => void
}

export function TagInput({ tags, onChange }: TagInputProps) {
	const [tagInput, setTagInput] = useState('')
	const [focused, setFocused] = useState(false)
	const { items } = useBlogIndex()

	const suggestedTags = useMemo(() => {
		const counts = new Map<string, number>()
		for (const item of items) {
			for (const t of item.tags || []) {
				if (!tags.includes(t)) {
					counts.set(t, (counts.get(t) || 0) + 1)
				}
			}
		}
		const q = tagInput.trim().toLowerCase()
		return Array.from(counts.entries())
			.filter(([t]) => !q || t.toLowerCase().includes(q))
			.sort((a, b) => b[1] - a[1])
			.slice(0, 6)
			.map(([t]) => t)
	}, [items, tags, tagInput])

	const addTag = (raw: string) => {
		const clean = raw.replace(/^#+/, '').trim()
		if (clean && !tags.includes(clean)) {
			onChange([...tags, clean])
		}
		setTagInput('')
	}

	const handleRemoveTag = (index: number) => {
		onChange(tags.filter((_, i) => i !== index))
	}

	return (
		<div className='relative'>
			<div
				className={`w-full rounded-xl border bg-white px-3 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all ${
					focused ? 'border-brand ring-brand/15 ring-3' : 'border-slate-200/90 hover:border-slate-300'
				}`}>
				<div className='flex flex-wrap items-center gap-1.5'>
					{tags.map((tag, index) => (
						<span
							key={tag}
							className='bg-brand/12 text-brand inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium'>
							#{tag}
							<button
								type='button'
								onClick={() => handleRemoveTag(index)}
								className='hover:text-primary transition-colors'
								aria-label={`移除标签 ${tag}`}>
								<X className='h-3 w-3' />
							</button>
						</span>
					))}
					<input
						type='text'
						placeholder={tags.length === 0 ? '添加标签（回车或逗号确认）' : '继续添加...'}
						className='text-primary placeholder:text-secondary/65 min-w-[110px] flex-1 bg-transparent py-0.5 text-sm outline-none'
						value={tagInput}
						onFocus={() => setFocused(true)}
						onBlur={() => setTimeout(() => setFocused(false), 120)}
						onChange={e => {
							const val = e.target.value
							if (val.endsWith(',') || val.endsWith('，')) {
								addTag(val.slice(0, -1))
							} else {
								setTagInput(val)
							}
						}}
						onKeyDown={e => {
							if (e.key === 'Enter') {
								e.preventDefault()
								addTag(tagInput)
							} else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
								handleRemoveTag(tags.length - 1)
							}
						}}
					/>
				</div>
			</div>

			{focused && suggestedTags.length > 0 && (
				<div className='absolute right-0 left-0 top-full z-30 mt-1.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/96 p-2 shadow-xl backdrop-blur-xl'>
					<span className='text-secondary text-[11px]'>常用：</span>
					{suggestedTags.map(tag => (
						<button
							key={tag}
							type='button'
							onMouseDown={e => {
								e.preventDefault()
								addTag(tag)
							}}
							className='text-secondary hover:bg-brand/12 hover:text-brand rounded-md bg-black/[0.04] px-2 py-0.5 text-[11px] transition-colors'>
							#{tag}
						</button>
					))}
				</div>
			)}
		</div>
	)
}

'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import type { CodeLanguage } from '../lib/code-languages'

/** Shown when the language box is focused with an empty value */
export const POPULAR_CODE_LANGUAGES = ['bash', 'python', 'javascript', 'typescript', 'sql', 'json', 'yaml', 'markdown']

// Small coloured initial badges instead of brand icons (no icon pack for this)
const BADGE_COLORS = ['#3d9be9', '#35bfab', '#f59e0b', '#ef6461', '#8b7cf6', '#ec7fb8', '#4caf7d', '#e07840']

function badgeColor(name: string) {
	let hash = 0
	for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
	return BADGE_COLORS[hash % BADGE_COLORS.length]
}

type LanguageSuggestionListProps = {
	items: CodeLanguage[]
	activeIndex: number
	onPick: (language: CodeLanguage) => void
	onHover: (index: number) => void
	className?: string
	style?: React.CSSProperties
}

/** Typora-style language completion dropdown, shared by the fence input rule and the code block language box */
export function LanguageSuggestionList({ items, activeIndex, onPick, onHover, className, style }: LanguageSuggestionListProps) {
	const listRef = useRef<HTMLDivElement>(null)

	// Keep the keyboard-highlighted item visible while arrowing through
	useEffect(() => {
		listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
	}, [activeIndex])

	if (items.length === 0) return null

	return (
		<div
			ref={listRef}
			role='listbox'
			aria-label='代码语言'
			className={cn('max-h-64 w-52 overflow-y-auto rounded-xl p-1 shadow-xl', className)}
			style={{
				...style,
				background: 'var(--color-article)',
				color: 'var(--color-primary)',
				border: '1px solid color-mix(in srgb, var(--color-primary) 18%, transparent)'
			}}>
			{items.map((item, index) => (
				<button
					key={item.name}
					type='button'
					role='option'
					aria-selected={index === activeIndex}
					// mousedown + preventDefault so picking wins over input blur
					onMouseDown={event => {
						event.preventDefault()
						event.stopPropagation()
						onPick(item)
					}}
					onMouseEnter={() => onHover(index)}
					className={cn(
						'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors',
						index === activeIndex && 'bg-brand/15'
					)}>
					<span
						aria-hidden
						className='flex size-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-white'
						style={{ background: badgeColor(item.name) }}>
						{item.name.charAt(0).toUpperCase()}
					</span>
					<span className='font-mono'>{item.name}</span>
				</button>
			))}
		</div>
	)
}

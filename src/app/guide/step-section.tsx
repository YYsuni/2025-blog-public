'use client'

import type React from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, ChevronDown, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StepSectionProps {
	id: string
	step: string
	title: string
	subtitle: string
	icon: React.ReactNode
	expanded: boolean
	onToggleExpand: () => void
	completed?: boolean
	onToggleComplete?: () => void
	children: React.ReactNode
}

export function StepSection({
	id,
	step,
	title,
	subtitle,
	icon,
	expanded,
	onToggleExpand,
	completed,
	onToggleComplete,
	children
}: StepSectionProps) {
	return (
		<motion.section
			id={id}
			initial={{ opacity: 0, y: 12 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: '-40px' }}
			transition={{ duration: 0.25 }}
			className='card relative scroll-mt-24 overflow-hidden p-0'>
			<div
				role='button'
				tabIndex={0}
				aria-expanded={expanded}
				onClick={onToggleExpand}
				onKeyDown={e => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault()
						onToggleExpand()
					}
				}}
				className='flex cursor-pointer items-center justify-between gap-4 p-6 transition-colors hover:bg-white/30 max-sm:p-5'>
				<div className='flex min-w-0 items-start gap-3.5'>
					<div className='bg-brand/15 text-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl'>
						{icon}
					</div>
					<div className='min-w-0'>
						<div className='text-brand font-mono text-xs font-semibold tracking-wider'>STEP {step}</div>
						<h2 className='text-primary mt-0.5 text-xl font-bold max-sm:text-lg'>{title}</h2>
						<p className='text-secondary mt-1 text-xs sm:text-sm'>{subtitle}</p>
					</div>
				</div>

				<div className='flex shrink-0 items-center gap-2'>
					{onToggleComplete && (
						<button
							type='button'
							onClick={e => {
								e.stopPropagation()
								onToggleComplete()
							}}
							className={cn(
								'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
								completed
									? 'border-brand/30 bg-brand/15 text-brand'
									: 'text-secondary hover:text-primary border-black/10 bg-white/70 hover:bg-white'
							)}>
							{completed ? <CheckCircle2 className='h-3.5 w-3.5' /> : <Circle className='h-3.5 w-3.5' />}
							<span className='max-sm:hidden'>{completed ? '已完成' : '标记完成'}</span>
						</button>
					)}

					<span
						className={cn(
							'text-secondary flex h-8 w-8 items-center justify-center rounded-full border border-black/8 bg-white/60 transition-transform duration-200',
							expanded && 'rotate-180'
						)}>
						<ChevronDown className='h-4 w-4' />
					</span>
				</div>
			</div>

			<AnimatePresence initial={false}>
				{expanded && (
					<motion.div
						initial={{ height: 0, opacity: 0 }}
						animate={{ height: 'auto', opacity: 1 }}
						exit={{ height: 0, opacity: 0 }}
						transition={{ duration: 0.22, ease: 'easeOut' }}
						className='overflow-hidden'>
						<div className='space-y-4 border-t border-black/6 px-7 pt-5 pb-7 max-sm:px-5 max-sm:pb-5'>{children}</div>
					</motion.div>
				)}
			</AnimatePresence>
		</motion.section>
	)
}

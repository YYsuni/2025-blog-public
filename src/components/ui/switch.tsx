'use client'

import { motion } from 'motion/react'
import { cn } from '@/lib/utils'

interface SwitchProps {
	checked: boolean
	onChange: (checked: boolean) => void
	disabled?: boolean
	size?: 'sm' | 'md'
	className?: string
	ariaLabel?: string
}

export function Switch({ checked, onChange, disabled, size = 'md', className, ariaLabel }: SwitchProps) {
	const isSmall = size === 'sm'

	return (
		<button
			type='button'
			role='switch'
			aria-checked={checked}
			aria-label={ariaLabel}
			disabled={disabled}
			onClick={() => !disabled && onChange(!checked)}
			className={cn(
				'relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 outline-none',
				'focus-visible:ring-brand/30 focus-visible:ring-3',
				isSmall ? 'h-5 w-9' : 'h-6 w-11',
				checked ? 'bg-brand' : 'bg-black/12 hover:bg-black/18',
				disabled && 'cursor-not-allowed opacity-50',
				className
			)}>
			<motion.span
				layout
				transition={{ type: 'spring', stiffness: 520, damping: 32 }}
				className={cn(
					'block rounded-full bg-white shadow-sm',
					isSmall ? 'h-4 w-4' : 'h-5 w-5',
					checked ? (isSmall ? 'translate-x-4' : 'translate-x-5') : 'translate-x-0'
				)}
			/>
		</button>
	)
}

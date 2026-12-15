'use client'

import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronDown } from 'lucide-react'

interface SelectOption {
	value: string
	label: ReactNode
}

interface SelectProps {
	value: string
	onChange: (value: string) => void
	options: SelectOption[]
	className?: string
	disabled?: boolean
	placeholder?: string
}

export function Select({ value, onChange, options, className, disabled, placeholder }: SelectProps) {
	const [open, setOpen] = useState(false)
	const [mounted, setMounted] = useState(false)
	const [activeIndex, setActiveIndex] = useState(0)
	const triggerRef = useRef<HTMLButtonElement>(null)
	const dropdownRef = useRef<HTMLDivElement>(null)
	const [position, setPosition] = useState({ top: 0, left: 0, width: 0, openUp: false })

	const selectedIndex = options.findIndex(opt => opt.value === value)
	const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : options[0]

	useEffect(() => {
		setMounted(true)
	}, [])

	useEffect(() => {
		if (open) {
			setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)
		}
	}, [open, selectedIndex])

	useEffect(() => {
		if (!open) return

		const updatePosition = () => {
			if (!triggerRef.current) return
			const rect = triggerRef.current.getBoundingClientRect()
			const estimatedHeight = Math.min(264, options.length * 36 + 16)
			const spaceBelow = window.innerHeight - rect.bottom
			const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight
			setPosition({
				top: openUp ? rect.top - estimatedHeight - 6 : rect.bottom + 6,
				left: rect.left,
				width: rect.width,
				openUp
			})
		}

		updatePosition()

		const handleClickOutside = (e: MouseEvent) => {
			const target = e.target as Node
			if (triggerRef.current && !triggerRef.current.contains(target) && dropdownRef.current && !dropdownRef.current.contains(target)) {
				setOpen(false)
			}
		}

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault()
				setOpen(false)
				triggerRef.current?.focus()
			} else if (e.key === 'ArrowDown') {
				e.preventDefault()
				setActiveIndex(prev => (options.length > 0 ? (prev + 1) % options.length : 0))
			} else if (e.key === 'ArrowUp') {
				e.preventDefault()
				setActiveIndex(prev => (options.length > 0 ? (prev - 1 + options.length) % options.length : 0))
			} else if (e.key === 'Enter') {
				e.preventDefault()
				const opt = options[activeIndex]
				if (opt) {
					onChange(opt.value)
					setOpen(false)
					triggerRef.current?.focus()
				}
			}
		}

		document.addEventListener('mousedown', handleClickOutside)
		document.addEventListener('keydown', handleKeyDown)
		window.addEventListener('scroll', updatePosition, true)
		window.addEventListener('resize', updatePosition)

		return () => {
			document.removeEventListener('mousedown', handleClickOutside)
			document.removeEventListener('keydown', handleKeyDown)
			window.removeEventListener('scroll', updatePosition, true)
			window.removeEventListener('resize', updatePosition)
		}
	}, [open, options, activeIndex, onChange])

	const handleSelect = (optionValue: string) => {
		onChange(optionValue)
		setOpen(false)
	}

	return (
		<>
			<button
				ref={triggerRef}
				type='button'
				aria-haspopup='listbox'
				aria-expanded={open}
				onClick={() => !disabled && setOpen(prev => !prev)}
				disabled={disabled}
				className={cn(
					'text-primary relative flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all outline-none',
					'hover:border-slate-300',
					open && 'border-brand ring-brand/15 ring-3',
					disabled && 'cursor-not-allowed bg-slate-50 opacity-60',
					className
				)}>
				<span className='flex-1 truncate text-left'>{selectedOption?.label ?? placeholder}</span>
				<ChevronDown className={cn('text-secondary h-3.5 w-3.5 shrink-0 transition-transform duration-200', open && 'text-brand rotate-180')} />
			</button>

			{mounted &&
				createPortal(
					<AnimatePresence>
						{open && (
							<motion.div
								ref={dropdownRef}
								role='listbox'
								initial={{ opacity: 0, y: position.openUp ? 6 : -6, scale: 0.97 }}
								animate={{ opacity: 1, y: 0, scale: 1 }}
								exit={{ opacity: 0, y: position.openUp ? 6 : -6, scale: 0.97 }}
								transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
								className='fixed z-[120] overflow-hidden rounded-xl border border-slate-200/90 bg-white/96 shadow-xl backdrop-blur-xl'
								style={{
									top: `${position.top}px`,
									left: `${position.left}px`,
									width: `${Math.max(position.width, 120)}px`
								}}>
								<div className='scrollbar-none max-h-64 overflow-y-auto p-1.5'>
									{options.map((option, idx) => {
										const isSelected = option.value === value
										const isHighlighted = idx === activeIndex
										return (
											<button
												key={option.value}
												type='button'
												role='option'
												aria-selected={isSelected}
												onMouseEnter={() => setActiveIndex(idx)}
												onClick={() => handleSelect(option.value)}
												className={cn(
													'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors',
													isSelected
														? 'bg-brand/12 text-brand font-medium'
														: isHighlighted
															? 'bg-black/5 text-primary'
															: 'text-primary/90 hover:bg-black/5'
												)}>
												<span className='truncate'>{option.label}</span>
												{isSelected && <Check className='text-brand h-3.5 w-3.5 shrink-0' />}
											</button>
										)
									})}
								</div>
							</motion.div>
						)}
					</AnimatePresence>,
					document.body
				)}
		</>
	)
}

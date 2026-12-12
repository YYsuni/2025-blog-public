'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { ColorPickerPanel } from './color-picker-panel'

interface ColorPickerProps {
	value?: string
	onChange?: (color: string) => void
	className?: string
}

const CHECKERBOARD_BG =
	'repeating-conic-gradient(#cbd5e1 0% 25%, #f8fafc 0% 50%) 50% / 10px 10px'

export function ColorPicker({ value = '#000000', onChange, className }: ColorPickerProps) {
	const [open, setOpen] = useState(false)
	const [mounted, setMounted] = useState(false)
	const triggerRef = useRef<HTMLButtonElement>(null)
	const [position, setPosition] = useState<{ top: number; left: number } | null>(null)

	useEffect(() => {
		setMounted(true)
	}, [])

	// Calculate viewport-safe position when opening
	useEffect(() => {
		if (!open) return

		const updatePosition = () => {
			if (!triggerRef.current) return
			const rect = triggerRef.current.getBoundingClientRect()
			const panelWidth = 260
			const panelHeight = 260
			const openUp = rect.top > panelHeight + 16
			const top = openUp
				? Math.max(12, rect.top - panelHeight - 8)
				: Math.min(window.innerHeight - panelHeight - 12, rect.bottom + 8)
			const left = Math.min(Math.max(12, rect.left), window.innerWidth - panelWidth - 12)
			setPosition({ top, left })
		}

		updatePosition()
		window.addEventListener('scroll', updatePosition, true)
		window.addEventListener('resize', updatePosition)
		return () => {
			window.removeEventListener('scroll', updatePosition, true)
			window.removeEventListener('resize', updatePosition)
		}
	}, [open])

	// Close on outside click or Escape
	useEffect(() => {
		if (!open) return

		const handleClickOutside = (e: MouseEvent) => {
			const target = e.target as Node
			if (triggerRef.current && !triggerRef.current.contains(target)) {
				const panel = document.querySelector('[data-color-picker-panel]')
				if (panel && !panel.contains(target)) {
					setOpen(false)
				}
			}
		}

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setOpen(false)
		}

		document.addEventListener('mousedown', handleClickOutside)
		document.addEventListener('keydown', handleKeyDown)
		return () => {
			document.removeEventListener('mousedown', handleClickOutside)
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [open])

	return (
		<>
			<button
				ref={triggerRef}
				type='button'
				onClick={() => setOpen(prev => !prev)}
				className={cn(
					'relative h-9 w-9 shrink-0 overflow-hidden rounded-lg shadow-xs transition-transform hover:scale-105 active:scale-95',
					className
				)}
				style={{ background: CHECKERBOARD_BG }}>
				<span
					className='absolute inset-0 block rounded-lg ring-1 ring-black/15 ring-inset'
					style={{ backgroundColor: value }}
				/>
				<span className='sr-only'>Select color</span>
			</button>

			{mounted &&
				open &&
				position &&
				createPortal(
					<ColorPickerPanel
						value={value}
						onChange={onChange}
						style={{
							position: 'fixed',
							top: `${position.top}px`,
							left: `${position.left}px`,
							zIndex: 1000
						}}
					/>,
					document.body
				)}
		</>
	)
}

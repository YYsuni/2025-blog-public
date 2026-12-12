'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import dayjs from 'dayjs'
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DateTimePickerProps {
	value: string // YYYY-MM-DDTHH:mm
	onChange: (value: string) => void
	placeholder?: string
	className?: string
	disabled?: boolean
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

function parseDateValue(val: string) {
	const d = dayjs(val)
	return d.isValid() ? d : dayjs()
}

export function DateTimePicker({ value, onChange, placeholder = '选择日期时间', className, disabled }: DateTimePickerProps) {
	const [open, setOpen] = useState(false)
	const [mounted, setMounted] = useState(false)
	const triggerRef = useRef<HTMLButtonElement>(null)
	const popoverRef = useRef<HTMLDivElement>(null)
	const [coords, setCoords] = useState<{ top: number; left: number; openUp: boolean }>({ top: 0, left: 0, openUp: false })

	const parsed = useMemo(() => parseDateValue(value), [value])
	const [viewMonth, setViewMonth] = useState(() => parsed.startOf('month'))

	useEffect(() => {
		setMounted(true)
	}, [])

	useEffect(() => {
		if (open) {
			setViewMonth(parsed.startOf('month'))
		}
	}, [open, parsed])

	useEffect(() => {
		if (!open) return

		const updatePos = () => {
			if (!triggerRef.current) return
			const rect = triggerRef.current.getBoundingClientRect()
			const panelWidth = 288
			const panelHeight = 356
			const spaceBelow = window.innerHeight - rect.bottom
			const openUp = spaceBelow < panelHeight && rect.top > panelHeight
			const left = Math.min(Math.max(12, rect.left), window.innerWidth - panelWidth - 12)
			const top = openUp ? rect.top - panelHeight - 8 : rect.bottom + 8
			setCoords({ top, left, openUp })
		}

		updatePos()

		const handleClickOutside = (e: MouseEvent) => {
			const target = e.target as Node
			if (triggerRef.current && !triggerRef.current.contains(target) && popoverRef.current && !popoverRef.current.contains(target)) {
				setOpen(false)
			}
		}

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setOpen(false)
		}

		document.addEventListener('mousedown', handleClickOutside)
		document.addEventListener('keydown', handleKeyDown)
		window.addEventListener('scroll', updatePos, true)
		window.addEventListener('resize', updatePos)

		return () => {
			document.removeEventListener('mousedown', handleClickOutside)
			document.removeEventListener('keydown', handleKeyDown)
			window.removeEventListener('scroll', updatePos, true)
			window.removeEventListener('resize', updatePos)
		}
	}, [open])

	const daysGrid = useMemo(() => {
		const startOfMonth = viewMonth.startOf('month')
		// Monday = 0 ... Sunday = 6
		const startOffset = (startOfMonth.day() + 6) % 7
		const gridStart = startOfMonth.subtract(startOffset, 'day')
		return Array.from({ length: 42 }, (_, idx) => gridStart.add(idx, 'day'))
	}, [viewMonth])

	const commit = (d: dayjs.Dayjs) => {
		onChange(d.format('YYYY-MM-DDTHH:mm'))
	}

	const handleSelectDay = (day: dayjs.Dayjs) => {
		commit(day.hour(parsed.hour()).minute(parsed.minute()))
	}

	const handleTimeChange = (kind: 'hour' | 'minute', raw: string) => {
		const num = parseInt(raw, 10)
		if (Number.isNaN(num)) return
		if (kind === 'hour') {
			commit(parsed.hour(Math.min(23, Math.max(0, num))))
		} else {
			commit(parsed.minute(Math.min(59, Math.max(0, num))))
		}
	}

	const handleSetNow = () => {
		const now = dayjs()
		commit(now)
		setViewMonth(now.startOf('month'))
	}

	const displayLabel = value && dayjs(value).isValid() ? dayjs(value).format('YYYY-MM-DD HH:mm') : ''
	const today = dayjs()

	return (
		<>
			<button
				ref={triggerRef}
				type='button'
				disabled={disabled}
				onClick={() => !disabled && setOpen(prev => !prev)}
				className={cn(
					'text-primary flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all outline-none',
					'hover:border-slate-300',
					open && 'border-brand ring-brand/15 ring-3',
					disabled && 'cursor-not-allowed bg-slate-50 opacity-60',
					className
				)}>
				<span className={cn('truncate text-left', !displayLabel && 'text-secondary/65')}>{displayLabel || placeholder}</span>
				<Calendar className={cn('h-4 w-4 shrink-0 transition-colors', open ? 'text-brand' : 'text-secondary')} />
			</button>

			{mounted &&
				createPortal(
					<AnimatePresence>
						{open && (
							<motion.div
								ref={popoverRef}
								initial={{ opacity: 0, y: coords.openUp ? 6 : -6, scale: 0.97 }}
								animate={{ opacity: 1, y: 0, scale: 1 }}
								exit={{ opacity: 0, y: coords.openUp ? 6 : -6, scale: 0.97 }}
								transition={{ duration: 0.16, ease: 'easeOut' }}
								style={{
									top: `${coords.top}px`,
									left: `${coords.left}px`,
									width: 288
								}}
								className='fixed z-[120] rounded-2xl border border-slate-200/90 bg-white/96 p-3.5 shadow-xl backdrop-blur-xl'>
								{/* Month header */}
								<div className='mb-2.5 flex items-center justify-between'>
									<button
										type='button'
										onClick={() => setViewMonth(prev => prev.subtract(1, 'month'))}
										className='text-secondary hover:text-primary flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-black/5'
										aria-label='上个月'>
										<ChevronLeft className='h-4 w-4' />
									</button>
									<span className='text-primary text-sm font-medium'>{viewMonth.format('YYYY 年 M 月')}</span>
									<button
										type='button'
										onClick={() => setViewMonth(prev => prev.add(1, 'month'))}
										className='text-secondary hover:text-primary flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-black/5'
										aria-label='下个月'>
										<ChevronRight className='h-4 w-4' />
									</button>
								</div>

								{/* Weekday headers */}
								<div className='mb-1 grid grid-cols-7 text-center'>
									{WEEKDAYS.map(w => (
										<span key={w} className='text-secondary py-1 text-[11px] font-medium'>
											{w}
										</span>
									))}
								</div>

								{/* Days grid */}
								<div className='grid grid-cols-7 gap-0.5'>
									{daysGrid.map(day => {
										const inMonth = day.month() === viewMonth.month()
										const isSelected = day.isSame(parsed, 'day')
										const isToday = day.isSame(today, 'day')

										return (
											<button
												key={day.format('YYYY-MM-DD')}
												type='button'
												onClick={() => handleSelectDay(day)}
												className={cn(
													'relative flex h-8 w-full items-center justify-center rounded-lg text-xs transition-all',
													isSelected
														? 'bg-brand font-medium text-white shadow-sm'
														: inMonth
															? 'text-primary hover:bg-black/6'
															: 'text-secondary/45 hover:bg-black/4',
													isToday && !isSelected && 'text-brand font-semibold'
												)}>
												{day.date()}
												{isToday && !isSelected && <span className='bg-brand absolute bottom-1 h-1 w-1 rounded-full' />}
											</button>
										)
									})}
								</div>

								{/* Time row & quick actions */}
								<div className='mt-3 flex items-center justify-between gap-2 border-t border-black/6 pt-2.5'>
									<div className='flex items-center gap-1.5'>
										<Clock className='text-secondary h-3.5 w-3.5' />
										<input
											type='number'
											min={0}
											max={23}
											value={String(parsed.hour()).padStart(2, '0')}
											onChange={e => handleTimeChange('hour', e.target.value)}
											aria-label='小时'
											className='no-spinner text-primary focus:border-brand/60 w-10 rounded-lg border border-black/8 bg-white/80 py-1 text-center font-mono text-xs outline-none'
										/>
										<span className='text-secondary text-xs'>:</span>
										<input
											type='number'
											min={0}
											max={59}
											value={String(parsed.minute()).padStart(2, '0')}
											onChange={e => handleTimeChange('minute', e.target.value)}
											aria-label='分钟'
											className='no-spinner text-primary focus:border-brand/60 w-10 rounded-lg border border-black/8 bg-white/80 py-1 text-center font-mono text-xs outline-none'
										/>
									</div>

									<div className='flex items-center gap-1.5'>
										<button
											type='button'
											onClick={handleSetNow}
											className='text-secondary hover:text-brand rounded-lg px-2 py-1 text-xs transition-colors hover:bg-black/5'>
											此刻
										</button>
										<button
											type='button'
											onClick={() => setOpen(false)}
											className='bg-brand rounded-lg px-2.5 py-1 text-xs font-medium text-white transition-opacity hover:opacity-90'>
											确定
										</button>
									</div>
								</div>
							</motion.div>
						)}
					</AnimatePresence>,
					document.body
				)}
		</>
	)
}

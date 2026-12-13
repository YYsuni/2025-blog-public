'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Colon, SevenSegmentDigit } from '@/components/seven-segment'

type TimerMode = 'stopwatch' | 'timer'

export default function ClockPage() {
	const [mode, setMode] = useState<TimerMode>('stopwatch')
	const [stopwatchTime, setStopwatchTime] = useState(0)
	const [timerTime, setTimerTime] = useState(0)
	const [timerInput, setTimerInput] = useState({ hours: 0, minutes: 0, seconds: 0 })
	const [isRunning, setIsRunning] = useState(false)
	const [laps, setLaps] = useState<number[]>([])
	const intervalRef = useRef<number | null>(null)
	const startTimeRef = useRef<number | null>(null)
	const pausedTimeRef = useRef<number>(0)
	const initialTimerTimeRef = useRef<number>(0)
	const stopwatchTimeRef = useRef<number>(0)
	const timerTimeRef = useRef<number>(0)

	// Sync refs with state
	stopwatchTimeRef.current = stopwatchTime
	timerTimeRef.current = timerTime

	useEffect(() => {
		if (isRunning) {
			const now = performance.now()
			if (startTimeRef.current === null) {
				// Starting fresh
				startTimeRef.current = now
				if (mode === 'timer') {
					initialTimerTimeRef.current = timerTimeRef.current
				}
			} else {
				// Resuming from pause
				if (mode === 'stopwatch') {
					startTimeRef.current = now - pausedTimeRef.current
				} else {
					startTimeRef.current = now - (initialTimerTimeRef.current - timerTimeRef.current)
				}
			}

			const updateTime = () => {
				const currentTime = performance.now()
				const elapsed = currentTime - startTimeRef.current!

				if (mode === 'stopwatch') {
					setStopwatchTime(Math.floor(elapsed))
				} else {
					const remaining = initialTimerTimeRef.current - elapsed
					if (remaining <= 0) {
						setTimerTime(0)
						setIsRunning(false)
						startTimeRef.current = null
						return
					}
					setTimerTime(Math.floor(remaining))
				}

				intervalRef.current = requestAnimationFrame(updateTime)
			}

			intervalRef.current = requestAnimationFrame(updateTime)
		} else {
			if (intervalRef.current !== null) {
				cancelAnimationFrame(intervalRef.current)
				intervalRef.current = null
			}
			if (startTimeRef.current !== null) {
				if (mode === 'stopwatch') {
					pausedTimeRef.current = stopwatchTimeRef.current
				}
			}
		}

		return () => {
			if (intervalRef.current !== null) {
				cancelAnimationFrame(intervalRef.current)
			}
		}
	}, [isRunning, mode])

	const handleStartPause = () => {
		if (mode === 'timer' && timerTime === 0) {
			const totalMs = timerInput.hours * 3600000 + timerInput.minutes * 60000 + timerInput.seconds * 1000
			if (totalMs <= 0) return
			setTimerTime(totalMs)
			initialTimerTimeRef.current = totalMs
		}
		if (!isRunning) {
			startTimeRef.current = null
		}
		setIsRunning(prev => !prev)
	}

	const handleReset = () => {
		setIsRunning(false)
		startTimeRef.current = null
		pausedTimeRef.current = 0
		initialTimerTimeRef.current = 0
		if (mode === 'stopwatch') {
			setStopwatchTime(0)
			setLaps([])
		} else {
			setTimerTime(0)
			setTimerInput({ hours: 0, minutes: 0, seconds: 0 })
		}
	}

	const handleLap = () => {
		if (mode === 'stopwatch' && isRunning) {
			setLaps(prev => [stopwatchTime, ...prev])
		}
	}

	const formatTime = (ms: number) => {
		const totalSeconds = Math.floor(ms / 1000)
		const hours = Math.floor(totalSeconds / 3600)
		const minutes = Math.floor((totalSeconds % 3600) / 60)
		const seconds = totalSeconds % 60
		const milliseconds = Math.floor((ms % 1000) / 10)

		if (hours > 0) {
			return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
		}
		return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
	}

	const displayTime = mode === 'stopwatch' ? stopwatchTime : timerTime
	const canStart = mode === 'timer' ? timerTime > 0 || timerInput.hours > 0 || timerInput.minutes > 0 || timerInput.seconds > 0 : true

	return (
		<div className='flex flex-col items-center px-6 pt-32 pb-12'>
			<motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className='w-full max-w-[600px] space-y-8'>
				{/* Mode Selector */}
				<div className='card relative flex gap-4 rounded-xl p-2'>
					<motion.button
						whileHover={{ scale: 1.02 }}
						whileTap={{ scale: 0.98 }}
						onClick={() => {
							setMode('stopwatch')
							setIsRunning(false)
							setTimerTime(0)
							setTimerInput({ hours: 0, minutes: 0, seconds: 0 })
							startTimeRef.current = null
							pausedTimeRef.current = 0
							initialTimerTimeRef.current = 0
						}}
						className={cn(
							`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-all`,
							mode === 'stopwatch' ? 'bg-brand text-white shadow-sm' : 'text-secondary hover:text-brand'
						)}>
						秒表
					</motion.button>
					<motion.button
						whileHover={{ scale: 1.02 }}
						whileTap={{ scale: 0.98 }}
						onClick={() => {
							setMode('timer')
							setIsRunning(false)
							setStopwatchTime(0)
							setLaps([])
							startTimeRef.current = null
							pausedTimeRef.current = 0
							initialTimerTimeRef.current = 0
						}}
						className={cn(
							`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-all`,
							mode === 'timer' ? 'bg-brand text-white shadow-sm' : 'text-secondary hover:text-brand'
						)}>
						计时器
					</motion.button>
				</div>

				<motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className='card relative p-4'>
					<div className='bg-secondary/20 flex items-center justify-center rounded-4xl p-8'>
						<TimeDisplay time={displayTime} key={mode} />
					</div>
				</motion.div>

				{/* Timer Input (only for timer mode when not running) */}
				{mode === 'timer' && !isRunning && timerTime === 0 && (
					<motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className='card relative space-y-4'>
						<div className='flex items-center justify-center gap-4'>
							<div className='flex flex-col items-center gap-2'>
								<label className='text-secondary text-xs'>时</label>
								<input
									type='number'
									min='0'
									max='23'
									value={timerInput.hours}
									onChange={e => setTimerInput({ ...timerInput, hours: Math.max(0, Math.min(23, parseInt(e.target.value) || 0)) })}
									className='no-spinner w-20 rounded-xl border bg-white/60 px-4 py-3 text-center text-2xl font-bold backdrop-blur-sm focus:bg-white/80'
								/>
							</div>
							<div className='text-secondary mt-8 text-2xl font-bold'>:</div>
							<div className='flex flex-col items-center gap-2'>
								<label className='text-secondary text-xs'>分</label>
								<input
									type='number'
									min='0'
									max='59'
									value={timerInput.minutes}
									onChange={e => setTimerInput({ ...timerInput, minutes: Math.max(0, Math.min(59, parseInt(e.target.value) || 0)) })}
									className='no-spinner w-20 rounded-xl border bg-white/60 px-4 py-3 text-center text-2xl font-bold backdrop-blur-sm focus:bg-white/80'
								/>
							</div>
							<div className='text-secondary mt-8 text-2xl font-bold'>:</div>
							<div className='flex flex-col items-center gap-2'>
								<label className='text-secondary text-xs'>秒</label>
								<input
									type='number'
									min='0'
									max='59'
									value={timerInput.seconds}
									onChange={e => setTimerInput({ ...timerInput, seconds: Math.max(0, Math.min(59, parseInt(e.target.value) || 0)) })}
									className='no-spinner w-20 rounded-xl border bg-white/60 px-4 py-3 text-center text-2xl font-bold backdrop-blur-sm focus:bg-white/80'
								/>
							</div>
						</div>
					</motion.div>
				)}

				{/* Control Buttons */}
				<div className='flex items-center justify-center gap-4'>
					{mode === 'stopwatch' && (
						<motion.button
							whileHover={{ scale: 1.05 }}
							whileTap={{ scale: 0.95 }}
							onClick={handleLap}
							disabled={!isRunning}
							className='flex h-16 w-16 items-center justify-center rounded-full border bg-white/60 text-sm font-medium backdrop-blur-sm transition-all hover:bg-white/80 disabled:cursor-not-allowed disabled:opacity-50'>
							计次
						</motion.button>
					)}
					<motion.button
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
						onClick={handleStartPause}
						disabled={!canStart}
						className={`flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
							isRunning ? 'bg-brand-secondary hover:bg-brand-secondary/80' : 'bg-brand hover:bg-brand/80'
						}`}>
						{isRunning ? <Pause className='h-8 w-8' /> : <Play className='h-8 w-8' />}
					</motion.button>
					<motion.button
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
						onClick={handleReset}
						disabled={isRunning && mode === 'stopwatch'}
						className='flex h-16 w-16 items-center justify-center rounded-full border bg-white/60 backdrop-blur-sm transition-all hover:bg-white/80 disabled:cursor-not-allowed disabled:opacity-50'>
						<RotateCcw className='h-5 w-5' />
					</motion.button>
				</div>

				{mode === 'stopwatch' && laps.length > 0 && (
					<div className='grid grid-cols-3 gap-3'>
						{laps.map((lap, index) => (
							<motion.div
								layout
								initial={{ opacity: 0, scale: 0.6 }}
								animate={{ opacity: 1, scale: 1 }}
								key={lap}
								className='bg-card flex items-center justify-center rounded-2xl px-6 py-4'>
								<span className='font-mono text-sm font-medium'>
									<span className='text-secondary'>{laps.length - index}.</span> {formatTime(lap)}
								</span>
							</motion.div>
						))}
					</div>
				)}
			</motion.div>
		</div>
	)
}

interface TimeDisplayProps {
	time: number
}

function TimeDisplay({ time }: TimeDisplayProps) {
	const totalSeconds = Math.floor(time / 1000)
	const hours = Math.floor(totalSeconds / 3600)
	const minutes = Math.floor((totalSeconds % 3600) / 60)
	const seconds = totalSeconds % 60
	const milliseconds = Math.floor((time % 1000) / 10)

	const hoursStr = hours.toString().padStart(2, '0')
	const minutesStr = minutes.toString().padStart(2, '0')
	const secondsStr = seconds.toString().padStart(2, '0')
	const millisecondsStr = milliseconds.toString().padStart(2, '0')

	return (
		<div className='flex items-center justify-center gap-1.5'>
			{hours > 0 && (
				<>
					<SevenSegmentDigit value={parseInt(hoursStr[0])} />
					<SevenSegmentDigit value={parseInt(hoursStr[1])} />
					<Colon />
				</>
			)}
			<SevenSegmentDigit value={parseInt(minutesStr[0])} />
			<SevenSegmentDigit value={parseInt(minutesStr[1])} />
			<Colon />
			<SevenSegmentDigit value={parseInt(secondsStr[0])} />
			<SevenSegmentDigit value={parseInt(secondsStr[1])} />
			<Colon />
			<SevenSegmentDigit value={parseInt(millisecondsStr[0])} />
			<SevenSegmentDigit value={parseInt(millisecondsStr[1])} />
		</div>
	)
}

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import './bamboo-scroll-rail.css'

const TICK_COUNT = 11
const TICKS = Array.from({ length: TICK_COUNT }, (_, i) => i / (TICK_COUNT - 1))

export function BambooScrollRail() {
	const pathname = usePathname()
	const trackRef = useRef<HTMLDivElement>(null)
	const idleTimerRef = useRef<number | null>(null)

	const [scrollable, setScrollable] = useState(false)
	const [progress, setProgress] = useState(0)
	const [scrolling, setScrolling] = useState(false)
	const [hovering, setHovering] = useState(false)
	const [dragging, setDragging] = useState(false)

	const syncScroll = useCallback((markScrolling = false) => {
		const maxScroll = document.documentElement.scrollHeight - window.innerHeight
		if (maxScroll <= 48) {
			setScrollable(false)
			setProgress(0)
			return
		}

		setScrollable(true)
		const next = Math.min(1, Math.max(0, window.scrollY / maxScroll))
		setProgress(next)

		if (markScrolling) {
			setScrolling(true)
			if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current)
			idleTimerRef.current = window.setTimeout(() => {
				setScrolling(false)
			}, 1200)
		}
	}, [])

	useEffect(() => {
		let rafId = 0
		const onScroll = () => {
			if (rafId) return
			rafId = window.requestAnimationFrame(() => {
				rafId = 0
				syncScroll(true)
			})
		}

		const onResize = () => syncScroll(false)

		// Initial sync + delayed sync for async-rendered content (e.g. markdown)
		syncScroll(false)
		const settleTimer = window.setTimeout(() => syncScroll(false), 350)

		const ro = new ResizeObserver(() => syncScroll(false))
		ro.observe(document.documentElement)

		window.addEventListener('scroll', onScroll, { passive: true })
		window.addEventListener('resize', onResize, { passive: true })

		return () => {
			if (rafId) window.cancelAnimationFrame(rafId)
			if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current)
			window.clearTimeout(settleTimer)
			ro.disconnect()
			window.removeEventListener('scroll', onScroll)
			window.removeEventListener('resize', onResize)
		}
	}, [pathname, syncScroll])

	const scrollToRatio = useCallback((ratio: number, behavior: ScrollBehavior) => {
		const clamped = Math.min(1, Math.max(0, ratio))
		const maxScroll = document.documentElement.scrollHeight - window.innerHeight
		if (maxScroll <= 0) return
		window.scrollTo({ top: clamped * maxScroll, behavior })
		setProgress(clamped)
	}, [])

	const ratioFromClientY = useCallback((clientY: number) => {
		const track = trackRef.current
		if (!track) return 0
		const rect = track.getBoundingClientRect()
		return Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))
	}, [])

	const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
		if (e.button !== 0) return
		e.preventDefault()
		e.currentTarget.setPointerCapture(e.pointerId)
		setDragging(true)
		scrollToRatio(ratioFromClientY(e.clientY), 'instant')
	}

	const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
		if (!dragging) return
		scrollToRatio(ratioFromClientY(e.clientY), 'instant')
	}

	const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
		if (!dragging) return
		if (e.currentTarget.hasPointerCapture(e.pointerId)) {
			e.currentTarget.releasePointerCapture(e.pointerId)
		}
		setDragging(false)
	}

	const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
		if (e.key === 'ArrowUp' || e.key === 'PageUp') {
			e.preventDefault()
			scrollToRatio(progress - 0.1, 'smooth')
		} else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
			e.preventDefault()
			scrollToRatio(progress + 0.1, 'smooth')
		} else if (e.key === 'Home') {
			e.preventDefault()
			scrollToRatio(0, 'smooth')
		} else if (e.key === 'End') {
			e.preventDefault()
			scrollToRatio(1, 'smooth')
		}
	}

	if (!scrollable) return null

	const percent = Math.round(progress * 100)

	return (
		<aside
			aria-label='页面阅读标尺'
			className='bamboo-scroll-rail'
			data-active={scrolling || hovering}
			data-dragging={dragging}
			onMouseEnter={() => setHovering(true)}
			onMouseLeave={() => setHovering(false)}>
			<div
				ref={trackRef}
				role='slider'
				tabIndex={0}
				aria-label='拖动或点击跳转阅读位置'
				aria-orientation='vertical'
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={percent}
				className='bamboo-scroll-rail__track'
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={handlePointerUp}
				onPointerCancel={handlePointerUp}
				onKeyDown={handleKeyDown}>
				<div className='bamboo-scroll-rail__stem'>
					<div className='bamboo-scroll-rail__fill' style={{ height: `${progress * 100}%` }} />
				</div>

				<div className='bamboo-scroll-rail__ticks' aria-hidden='true'>
					{TICKS.map((pos, idx) => (
						<span
							key={idx}
							className='bamboo-scroll-rail__tick'
							data-major={idx === 0 || idx === TICK_COUNT - 1 || idx === Math.floor(TICK_COUNT / 2)}
							data-passed={progress >= pos - 0.01}
							style={{ top: `${pos * 100}%` }}
						/>
					))}
				</div>

				<div className='bamboo-scroll-rail__thumb' style={{ top: `${progress * 100}%` }} aria-hidden='true' />
			</div>
		</aside>
	)
}

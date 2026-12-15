'use client'

import { useEffect, useRef } from 'react'
import { swim } from './koi'

function paintWater(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, disc: DOMRect) {
	const moon = disc.width
	ctx.lineCap = 'round'
	for (let i = 0; i < 70; i++) {
		const depth = i / 70
		const phase = i * 17 + time * 0.8
		const x = disc.left + moon / 2 + moon * (Math.sin(phase) * 0.14 + Math.sin(i * 23) * (0.3 + depth))
		const y = disc.top + moon / 2 + moon * (0.36 + depth * 2.6) + Math.cos(phase) * 2
		ctx.strokeStyle = i % 3 ? '#fff6c8' : '#a5fbe7'
		ctx.globalAlpha = (0.23 + 0.16 * Math.sin(phase)) * (1 - depth)
		ctx.lineWidth = i % 4 === 0 ? 2 : 1
		ctx.beginPath()
		ctx.moveTo(x, y)
		ctx.lineTo(x + moon * (0.12 + 0.12 * Math.cos(phase)), y)
		ctx.stroke()
	}
	for (let i = 0; i < 46; i++) {
		const x = w * ((i * 0.618) % 1) + Math.sin(time * 0.43 + i) * 18
		const y = h * ((i * 0.359) % 1) + Math.cos(time * 0.62 + i) * 14
		ctx.globalAlpha = 0.44 + 0.4 * Math.sin(time * 1.2 + i * 5)
		ctx.fillStyle = '#fff3aa'
		ctx.shadowColor = '#ffdb70'
		ctx.shadowBlur = 8
		ctx.beginPath()
		ctx.arc(x, y, i % 3 === 0 ? 1.8 : 0.9, 0, Math.PI * 2)
		ctx.fill()
	}
	ctx.shadowBlur = 0
	ctx.globalAlpha = 1
}

export default function LotusMoonlight() {
	const moonRef = useRef<HTMLDivElement>(null)
	const ref = useRef<HTMLCanvasElement>(null)
	useEffect(() => {
		const canvas = ref.current!
		const ctx = canvas.getContext('2d')
		if (!ctx) return
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
		let w = 0,
			h = 0,
			frame = 0,
			last = 0,
			time = 0
		let disc: DOMRect
		function render() {
			if (!ctx) return
			ctx.clearRect(0, 0, w, h)
			swim(ctx, time, w, h)
			paintWater(ctx, w, h, time, disc)
		}
		function tick(now: number) {
			if (now - last >= 32) {
				time += Math.min(now - last, 70) / 1000
				last = now
				render()
			}
			frame = requestAnimationFrame(tick)
		}
		function refresh() {
			cancelAnimationFrame(frame)
			const ratio = Math.min(window.devicePixelRatio, 1.5)
			disc = moonRef.current!.getBoundingClientRect()
			w = canvas.clientWidth
			h = canvas.clientHeight
			canvas.width = Math.round(w * ratio)
			canvas.height = Math.round(h * ratio)
			ctx?.setTransform(ratio, 0, 0, ratio, 0, 0)
			render()
			if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(tick)
		}
		refresh()
		window.addEventListener('resize', refresh)
		document.addEventListener('visibilitychange', refresh)
		reduced.addEventListener('change', refresh)
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener('resize', refresh)
			document.removeEventListener('visibilitychange', refresh)
			reduced.removeEventListener('change', refresh)
		}
	}, [])
	return (
		<div aria-hidden='true' className='pond-surface pointer-events-none fixed inset-0 z-0 overflow-hidden'>
			<div ref={moonRef} className='pond-moon' />
			<canvas ref={ref} className='absolute inset-0 h-full w-full' />
			<div className='pond-lotus' />
			<div className='pond-lotus pond-far' />
		</div>
	)
}

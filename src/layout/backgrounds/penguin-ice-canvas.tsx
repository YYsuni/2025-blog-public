'use client'

import { useEffect, useRef } from 'react'

/**
 * Penguin Ice Background (企鹅冰蓝 · 二次元)
 * - Anime winter sky illustration with falling snow and ice sparkles
 * - 凑企鹅 sticker peeking from the bottom-right corner
 */

interface Snowflake {
	x: number
	y: number
	radius: number
	speedY: number
	swayPhase: number
	opacity: number
}

interface Sparkle {
	x: number
	y: number
	size: number
	phase: number
	speed: number
}

export default function PenguinIceCanvas() {
	const canvasRef = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return
		const ctx = canvas.getContext('2d')
		if (!ctx) return

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
		let width = window.innerWidth
		let height = window.innerHeight
		let rafId = 0
		let flakes: Snowflake[] = []
		let sparkles: Sparkle[] = []

		const makeFlake = (anywhere: boolean): Snowflake => ({
			x: Math.random() * width,
			y: anywhere ? Math.random() * height : -12,
			radius: 1.4 + Math.random() * 3.6,
			speedY: 0.5 + Math.random() * 1.1,
			swayPhase: Math.random() * Math.PI * 2,
			opacity: 0.45 + Math.random() * 0.55
		})

		const init = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2)
			width = window.innerWidth
			height = window.innerHeight
			canvas.width = Math.floor(width * dpr)
			canvas.height = Math.floor(height * dpr)
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
			flakes = Array.from({ length: Math.min(170, Math.floor(width / 9)) }, () => makeFlake(true))
			sparkles = Array.from({ length: 34 }, () => ({
				x: Math.random() * width,
				y: Math.random() * height * 0.8,
				size: 3 + Math.random() * 6,
				phase: Math.random() * Math.PI * 2,
				speed: 0.008 + Math.random() * 0.018
			}))
		}

		const render = (time: number) => {
			ctx.clearRect(0, 0, width, height)
			sparkles.forEach(sparkle => {
				const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(time * sparkle.speed + sparkle.phase))
				const s = sparkle.size * twinkle
				ctx.save()
				ctx.translate(sparkle.x, sparkle.y)
				ctx.globalAlpha = 0.55 * twinkle
				ctx.fillStyle = '#ffffff'
				ctx.beginPath()
				ctx.moveTo(0, -s)
				ctx.quadraticCurveTo(0, 0, s, 0)
				ctx.quadraticCurveTo(0, 0, 0, s)
				ctx.quadraticCurveTo(0, 0, -s, 0)
				ctx.quadraticCurveTo(0, 0, 0, -s)
				ctx.fill()
				ctx.restore()
			})
			flakes.forEach(flake => {
				const swayX = Math.sin(time * 0.0009 + flake.swayPhase) * 16
				ctx.save()
				ctx.globalAlpha = flake.opacity
				ctx.fillStyle = '#ffffff'
				ctx.shadowColor = 'rgba(160, 210, 255, 0.9)'
				ctx.shadowBlur = 4
				ctx.beginPath()
				ctx.arc(flake.x + swayX, flake.y, flake.radius, 0, Math.PI * 2)
				ctx.fill()
				ctx.restore()
				if (!reducedMotion) {
					flake.y += flake.speedY
					flake.x += Math.sin(time * 0.0004) * 0.45
					if (flake.x > width + 16) flake.x = -16
					if (flake.x < -16) flake.x = width + 16
					if (flake.y > height + 14) Object.assign(flake, makeFlake(false))
				}
			})
			if (!reducedMotion) rafId = requestAnimationFrame(render)
		}

		init()
		rafId = requestAnimationFrame(render)
		window.addEventListener('resize', init)
		return () => {
			cancelAnimationFrame(rafId)
			window.removeEventListener('resize', init)
		}
	}, [])

	return (
		<div
			className='theme-bg-kenburns pointer-events-none fixed inset-0 z-0 overflow-hidden'
			style={{
				backgroundImage:
					'linear-gradient(180deg, rgba(255,255,255,0.14), rgba(235,246,255,0.3)), url(/themes/penguin-ice-bg.webp)',
				backgroundSize: 'cover',
				backgroundPosition: 'center'
			}}>
			<canvas ref={canvasRef} className='h-full w-full' />
			{/* 凑企鹅贴纸，右下角探头 */}
			<img
				src='/avatar/penguin-front.webp'
				alt=''
				aria-hidden='true'
				draggable={false}
				className='absolute right-4 bottom-0 w-24 opacity-95 drop-shadow-[0_10px_18px_rgba(90,150,210,0.35)] max-sm:w-16'
			/>
		</div>
	)
}

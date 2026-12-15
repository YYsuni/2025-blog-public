'use client'

import { useEffect, useRef } from 'react'

/**
 * Sakura Sky Background (樱空 · 二次元)
 * - Anime pastel sky: pink-to-blue gradient with drifting soft clouds
 * - Sakura petals falling with sway and rotation
 * - Twinkling four-point sparkles
 */

interface Petal {
	x: number
	y: number
	size: number
	speedY: number
	swayPhase: number
	swayAmp: number
	rotation: number
	rotationSpeed: number
	color: string
	opacity: number
}

interface Sparkle {
	x: number
	y: number
	size: number
	phase: number
	speed: number
}

interface Cloud {
	x: number
	y: number
	scale: number
	speed: number
	opacity: number
}

const PETAL_COLORS = ['#ffb7d5', '#ff9ec7', '#ffc9de', '#ff8fb8', '#ffd9e8']

export default function SakuraSkyCanvas() {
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
		let petals: Petal[] = []
		let sparkles: Sparkle[] = []
		let clouds: Cloud[] = []

		const makePetal = (anywhere: boolean): Petal => ({
			x: Math.random() * width,
			y: anywhere ? Math.random() * height : -20,
			size: 7 + Math.random() * 11,
			speedY: 0.55 + Math.random() * 1.05,
			swayPhase: Math.random() * Math.PI * 2,
			swayAmp: 26 + Math.random() * 44,
			rotation: Math.random() * Math.PI * 2,
			rotationSpeed: (Math.random() - 0.5) * 0.02,
			color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
			opacity: 0.55 + Math.random() * 0.45
		})

		const init = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2)
			width = window.innerWidth
			height = window.innerHeight
			canvas.width = Math.floor(width * dpr)
			canvas.height = Math.floor(height * dpr)
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

			const petalCount = Math.min(72, Math.floor(width / 20))
			petals = Array.from({ length: petalCount }, () => makePetal(true))
			sparkles = Array.from({ length: 36 }, () => ({
				x: Math.random() * width,
				y: Math.random() * height * 0.75,
				size: 3 + Math.random() * 6,
				phase: Math.random() * Math.PI * 2,
				speed: 0.008 + Math.random() * 0.02
			}))
			clouds = Array.from({ length: 6 }, (_, i) => ({
				x: (width / 6) * i + Math.random() * 120,
				y: 30 + Math.random() * height * 0.32,
				scale: 0.7 + Math.random() * 1.1,
				speed: 0.08 + Math.random() * 0.14,
				opacity: 0.35 + Math.random() * 0.3
			}))
		}

		const drawCloud = (cloud: Cloud) => {
			ctx.save()
			ctx.globalAlpha = cloud.opacity
			ctx.fillStyle = '#ffffff'
			const s = cloud.scale
			for (const [dx, dy, r] of [
				[0, 0, 42],
				[38, 6, 32],
				[-40, 8, 30],
				[12, -14, 30]
			] as const) {
				ctx.beginPath()
				ctx.ellipse(cloud.x + dx * s, cloud.y + dy * s, r * s, r * 0.55 * s, 0, 0, Math.PI * 2)
				ctx.fill()
			}
			ctx.restore()
		}

		const drawPetal = (petal: Petal, time: number) => {
			const swayX = Math.sin(time * 0.001 + petal.swayPhase) * petal.swayAmp
			ctx.save()
			ctx.translate(petal.x + swayX, petal.y)
			ctx.rotate(petal.rotation + Math.sin(time * 0.0012 + petal.swayPhase) * 0.6)
			// 樱花瓣：带小缺口的水滴形
			const s = petal.size
			ctx.globalAlpha = petal.opacity
			ctx.fillStyle = petal.color
			ctx.beginPath()
			ctx.moveTo(0, -s)
			ctx.bezierCurveTo(s * 0.9, -s * 0.7, s * 0.8, s * 0.6, 0, s)
			ctx.bezierCurveTo(-s * 0.8, s * 0.6, -s * 0.9, -s * 0.7, 0, -s)
			ctx.fill()
			ctx.restore()
		}

		const drawSparkle = (sparkle: Sparkle, time: number) => {
			const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(time * sparkle.speed + sparkle.phase))
			const s = sparkle.size * twinkle
			ctx.save()
			ctx.translate(sparkle.x, sparkle.y)
			ctx.globalAlpha = 0.5 * twinkle
			ctx.fillStyle = '#ffffff'
			ctx.beginPath()
			ctx.moveTo(0, -s)
			ctx.quadraticCurveTo(0, 0, s, 0)
			ctx.quadraticCurveTo(0, 0, 0, s)
			ctx.quadraticCurveTo(0, 0, -s, 0)
			ctx.quadraticCurveTo(0, 0, 0, -s)
			ctx.fill()
			ctx.restore()
		}

		const render = (time: number) => {
			ctx.clearRect(0, 0, width, height)
			clouds.forEach(cloud => {
				drawCloud(cloud)
				if (!reducedMotion) {
					cloud.x += cloud.speed
					if (cloud.x - 140 * cloud.scale > width) cloud.x = -140 * cloud.scale
				}
			})
			sparkles.forEach(sparkle => drawSparkle(sparkle, time))
			petals.forEach(petal => {
				drawPetal(petal, time)
				if (!reducedMotion) {
					petal.y += petal.speedY
					petal.x += Math.sin(time * 0.00035) * 0.55 + 0.22
					if (petal.x > width + 30) petal.x = -30
					petal.rotation += petal.rotationSpeed
					if (petal.y > height + 24) Object.assign(petal, makePetal(false))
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
					'linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,240,246,0.14)), url(/themes/sakura-sky-bg.webp)',
				backgroundSize: 'cover',
				backgroundPosition: 'center'
			}}>
			<canvas ref={canvasRef} className='h-full w-full' />
		</div>
	)
}

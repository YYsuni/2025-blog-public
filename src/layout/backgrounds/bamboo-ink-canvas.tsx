'use client'

import { useEffect, useRef } from 'react'

interface GroveCulm {
	xRatio: number
	width: number
	segHeight: number
	hue: 'celadon' | 'jade' | 'mist'
	alpha: number
	bendFactor: number
	phaseOffset: number
}

// 12 bamboo culms forming a serene grove ("竹子不是个体，群竹一心")
// Center area stays ultra-whisper-faint for clean reading; edges carry richer depth.
const GROVE_CULMS: GroveCulm[] = [
	{ xRatio: 0.03, width: 13, segHeight: 118, hue: 'jade', alpha: 0.22, bendFactor: 1.0, phaseOffset: 0.0 },
	{ xRatio: 0.075, width: 9, segHeight: 102, hue: 'celadon', alpha: 0.14, bendFactor: 0.85, phaseOffset: 0.15 },
	{ xRatio: 0.125, width: 11, segHeight: 112, hue: 'mist', alpha: 0.1, bendFactor: 0.9, phaseOffset: 0.28 },
	{ xRatio: 0.19, width: 7.5, segHeight: 96, hue: 'celadon', alpha: 0.065, bendFactor: 0.75, phaseOffset: 0.42 },
	{ xRatio: 0.28, width: 8, segHeight: 108, hue: 'mist', alpha: 0.04, bendFactor: 0.7, phaseOffset: 0.6 },
	{ xRatio: 0.42, width: 7, segHeight: 100, hue: 'mist', alpha: 0.03, bendFactor: 0.65, phaseOffset: 0.85 },
	{ xRatio: 0.58, width: 7.5, segHeight: 105, hue: 'mist', alpha: 0.03, bendFactor: 0.65, phaseOffset: 1.1 },
	{ xRatio: 0.72, width: 8, segHeight: 104, hue: 'mist', alpha: 0.045, bendFactor: 0.72, phaseOffset: 1.35 },
	{ xRatio: 0.82, width: 9, segHeight: 98, hue: 'celadon', alpha: 0.08, bendFactor: 0.85, phaseOffset: 1.55 },
	{ xRatio: 0.885, width: 10, segHeight: 110, hue: 'celadon', alpha: 0.13, bendFactor: 0.95, phaseOffset: 1.72 },
	{ xRatio: 0.935, width: 14, segHeight: 122, hue: 'jade', alpha: 0.22, bendFactor: 1.05, phaseOffset: 1.88 },
	{ xRatio: 0.978, width: 9.5, segHeight: 106, hue: 'celadon', alpha: 0.16, bendFactor: 0.9, phaseOffset: 2.02 }
]

interface InkLeaf {
	tOnBranch: number // 0..1 along drooping branch
	angle: number // radians
	length: number
	width: number
	inkTone: number // 0.12 (淡墨) to 0.72 (焦浓墨)
	flutterPhase: number
}

interface DroopingBranch {
	startXRatio: number
	startY: number
	ctrlXOffset: number
	ctrlYOffset: number
	endXOffset: number
	endYOffset: number
	alpha: number
	leaves: InkLeaf[]
}

// Graceful drooping ink-wash bamboo branches from top-right (inspired by classic sumi-e)
const DROOPING_BRANCHES: DroopingBranch[] = [
	{
		startXRatio: 0.92,
		startY: -10,
		ctrlXOffset: -115,
		ctrlYOffset: 110,
		endXOffset: -230,
		endYOffset: 240,
		alpha: 0.32,
		leaves: [
			{ tOnBranch: 0.24, angle: 2.85, length: 68, width: 8.5, inkTone: 0.52, flutterPhase: 0.2 },
			{ tOnBranch: 0.34, angle: 2.55, length: 58, width: 7.5, inkTone: 0.24, flutterPhase: 0.7 },
			{ tOnBranch: 0.48, angle: 2.32, length: 74, width: 9, inkTone: 0.42, flutterPhase: 1.1 },
			{ tOnBranch: 0.62, angle: 2.68, length: 62, width: 8, inkTone: 0.18, flutterPhase: 1.6 },
			{ tOnBranch: 0.78, angle: 2.22, length: 66, width: 8.5, inkTone: 0.48, flutterPhase: 2.1 },
			{ tOnBranch: 0.94, angle: 2.48, length: 54, width: 7, inkTone: 0.28, flutterPhase: 2.6 }
		]
	},
	{
		startXRatio: 0.965,
		startY: -10,
		ctrlXOffset: -55,
		ctrlYOffset: 175,
		endXOffset: -125,
		endYOffset: 370,
		alpha: 0.26,
		leaves: [
			{ tOnBranch: 0.2, angle: 2.42, length: 60, width: 8, inkTone: 0.36, flutterPhase: 0.4 },
			{ tOnBranch: 0.36, angle: 1.92, length: 72, width: 9, inkTone: 0.56, flutterPhase: 0.9 },
			{ tOnBranch: 0.5, angle: 2.38, length: 56, width: 7.5, inkTone: 0.16, flutterPhase: 1.5 },
			{ tOnBranch: 0.66, angle: 1.82, length: 68, width: 8.5, inkTone: 0.44, flutterPhase: 2.0 },
			{ tOnBranch: 0.82, angle: 2.25, length: 62, width: 8, inkTone: 0.22, flutterPhase: 2.5 },
			{ tOnBranch: 0.96, angle: 1.72, length: 58, width: 7.5, inkTone: 0.54, flutterPhase: 3.0 }
		]
	},
	{
		startXRatio: 0.86,
		startY: -10,
		ctrlXOffset: -90,
		ctrlYOffset: 65,
		endXOffset: -185,
		endYOffset: 135,
		alpha: 0.18,
		leaves: [
			{ tOnBranch: 0.32, angle: 2.95, length: 64, width: 8, inkTone: 0.34, flutterPhase: 0.6 },
			{ tOnBranch: 0.58, angle: 2.65, length: 58, width: 7.5, inkTone: 0.16, flutterPhase: 1.3 },
			{ tOnBranch: 0.86, angle: 2.82, length: 52, width: 6.5, inkTone: 0.28, flutterPhase: 2.2 }
		]
	}
]

const HUE_RGB: Record<GroveCulm['hue'], [number, number, number]> = {
	jade: [74, 146, 108],
	celadon: [108, 168, 152],
	mist: [132, 178, 148]
}

export default function BambooInkCanvas() {
	const canvasRef = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return
		const ctx = canvas.getContext('2d')
		if (!ctx) return

		let width = window.innerWidth
		let height = window.innerHeight
		const dpr = Math.min(window.devicePixelRatio || 1, 2)

		const resize = () => {
			width = window.innerWidth
			height = window.innerHeight
			canvas.width = Math.floor(width * dpr)
			canvas.height = Math.floor(height * dpr)
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
		}
		resize()
		window.addEventListener('resize', resize, { passive: true })

		const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

		const evalQuad = (p0: number, p1: number, p2: number, t: number) => {
			const mt = 1 - t
			return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2
		}

		// Draw one culm with double-line bamboo nodes & unified gentle wind bend
		const drawCulm = (culm: GroveCulm, t: number) => {
			const [r, g, b] = HUE_RGB[culm.hue]
			const baseX = width * culm.xRatio
			// Unified global wind wave sweeping gently across the entire grove ("群竹一心")
			const windWave = Math.sin(t * 0.72 - culm.phaseOffset) * 14 + Math.sin(t * 0.34 - culm.phaseOffset * 0.5) * 8
			const totalBend = windWave * culm.bendFactor

			const segCount = Math.ceil((height + 80) / culm.segHeight)
			let currX = baseX
			let currY = height + 20

			for (let s = 1; s <= segCount; s++) {
				const p = s / segCount
				const nextY = currY - culm.segHeight
				// Bamboo bends gracefully more toward the upper crown (quadratic bend curve)
				const nextX = baseX + totalBend * p * p
				const midX = (currX + nextX) * 0.5
				const midY = (currY + nextY) * 0.5
				const w = culm.width * (1 - p * 0.25)

				// Watercolor translucent culm fill (soft lighter core, richer edges — like hollow water-storing bamboo!)
				const grad = ctx.createLinearGradient(midX - w * 0.6, midY, midX + w * 0.6, midY)
				grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${culm.alpha * 0.85})`)
				grad.addColorStop(0.45, `rgba(${r + 24}, ${g + 26}, ${b + 18}, ${culm.alpha * 0.38})`)
				grad.addColorStop(1, `rgba(${r - 12}, ${g - 8}, ${b + 6}, ${culm.alpha * 0.92})`)

				ctx.strokeStyle = grad
				ctx.lineWidth = w
				ctx.lineCap = 'butt'
				ctx.beginPath()
				ctx.moveTo(currX, currY - 1.5)
				ctx.lineTo(nextX, nextY + 1.5)
				ctx.stroke()

				// Delicate double-line bamboo node (双线竹节)
				const angle = Math.atan2(nextY - currY, nextX - currX) + Math.PI / 2
				ctx.save()
				ctx.translate(nextX, nextY)
				ctx.rotate(angle)
				ctx.strokeStyle = `rgba(${Math.max(0, r - 28)}, ${Math.max(0, g - 28)}, ${Math.max(0, b - 20)}, ${culm.alpha * 1.45})`
				ctx.lineWidth = 1.15
				ctx.beginPath()
				ctx.moveTo(-w * 0.62, -1.6)
				ctx.quadraticCurveTo(0, -2.5, w * 0.62, -1.6)
				ctx.moveTo(-w * 0.58, 1.5)
				ctx.quadraticCurveTo(0, 0.7, w * 0.58, 1.5)
				ctx.stroke()
				ctx.restore()

				currX = nextX
				currY = nextY
			}
		}

		// Sumi-e brush leaf with 5-tone ink-wash gradient (墨分五色)
		const drawSumiLeaf = (x: number, y: number, angle: number, len: number, w: number, tone: number) => {
			ctx.save()
			ctx.translate(x, y)
			ctx.rotate(angle)
			const grad = ctx.createLinearGradient(0, 0, len, 0)
			grad.addColorStop(0, `rgba(26, 36, 31, ${tone * 0.92})`)
			grad.addColorStop(0.55, `rgba(34, 48, 41, ${tone * 0.68})`)
			grad.addColorStop(1, `rgba(48, 66, 56, ${tone * 0.25})`)
			ctx.fillStyle = grad
			ctx.beginPath()
			ctx.moveTo(0, 0)
			ctx.quadraticCurveTo(len * 0.3, -w * 0.78, len, 0)
			ctx.quadraticCurveTo(len * 0.36, w * 0.56, 0, 0)
			ctx.fill()
			ctx.restore()
		}

		const drawDroopingBranches = (t: number) => {
			// Gentle shared breeze with the grove
			const breeze = Math.sin(t * 0.72 - 1.7) * 16 + Math.sin(t * 0.34 - 0.85) * 9

			for (const br of DROOPING_BRANCHES) {
				const x0 = width * br.startXRatio
				const y0 = br.startY
				const x1 = x0 + br.ctrlXOffset + breeze * 0.55
				const y1 = y0 + br.ctrlYOffset
				const x2 = x0 + br.endXOffset + breeze * 1.15
				const y2 = y0 + br.endYOffset

				// Slender flexible bamboo twig
				ctx.strokeStyle = `rgba(30, 42, 36, ${br.alpha})`
				ctx.lineWidth = 1.1
				ctx.beginPath()
				ctx.moveTo(x0, y0)
				ctx.quadraticCurveTo(x1, y1, x2, y2)
				ctx.stroke()

				for (const leaf of br.leaves) {
					const lx = evalQuad(x0, x1, x2, leaf.tOnBranch)
					const ly = evalQuad(y0, y1, y2, leaf.tOnBranch)
					const flutter = Math.sin(t * 1.25 + leaf.flutterPhase) * 0.06 + breeze * 0.004
					drawSumiLeaf(lx, ly, leaf.angle + flutter, leaf.length, leaf.width, leaf.inkTone * 0.72)
				}
			}
		}

		const drawFrame = (timeMs: number) => {
			const t = prefersReducedMotion ? 0 : timeMs * 0.001
			ctx.clearRect(0, 0, width, height)

			// 1. Quiet water-storing mist rising softly from the bottom ("储藏的水给人拿走了也不做声")
			const waterMist = ctx.createLinearGradient(0, height, 0, height * 0.55)
			waterMist.addColorStop(0, 'rgba(136, 196, 168, 0.11)')
			waterMist.addColorStop(1, 'rgba(250, 251, 249, 0)')
			ctx.fillStyle = waterMist
			ctx.fillRect(0, 0, width, height)

			// 2. The bamboo grove bending together in one breeze
			for (const culm of GROVE_CULMS) {
				drawCulm(culm, t)
			}

			// 3. Top-right sumi-e drooping bamboo branches (desktop & tablet)
			if (width >= 640) {
				drawDroopingBranches(t)
			}
		}

		let rafId = 0
		let lastDraw = 0
		const FPS_INTERVAL = 1000 / 24

		const loop = (now: number) => {
			if (!document.hidden && now - lastDraw >= FPS_INTERVAL) {
				lastDraw = now
				drawFrame(now)
			}
			rafId = requestAnimationFrame(loop)
		}

		drawFrame(0)
		if (!prefersReducedMotion) {
			rafId = requestAnimationFrame(loop)
		}

		return () => {
			cancelAnimationFrame(rafId)
			window.removeEventListener('resize', resize)
		}
	}, [])

	return (
		<div className='pointer-events-none fixed inset-0 z-0 overflow-hidden'>
			{/* Authentic Xuan-paper matte fiber grain & gentle vignette */}
			<div
				className='absolute inset-0'
				style={{
					backgroundImage:
						'radial-gradient(ellipse 90% 80% at 50% 42%, rgba(246, 247, 241, 0.55), rgba(218, 223, 212, 0.45) 100%)'
				}}
			/>
			<canvas ref={canvasRef} className='relative h-full w-full' />
			{/* Subtle SVG paper-fiber noise texture overlay */}
			<svg className='absolute inset-0 h-full w-full opacity-[0.065] mix-blend-multiply' aria-hidden='true'>
				<filter id='xuan-paper-grain'>
					<feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch' />
					<feColorMatrix type='saturate' values='0' />
				</filter>
				<rect width='100%' height='100%' filter='url(#xuan-paper-grain)' />
			</svg>
		</div>
	)
}

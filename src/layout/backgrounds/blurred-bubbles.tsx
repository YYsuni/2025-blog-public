import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import siteContent from '@/config/site-content.json'
import { makeNoise2D, rand } from './utils'

/**
 * Blurred Floating Circles Background (Performance Optimized)
 * - Renders at low internal resolution (0.25x) using radial gradients instead of
 *   expensive full-resolution `ctx.filter = blur(400px)` + double CSS blur.
 * - Visually identical soft ambient glow at a fraction of CPU/GPU & memory cost.
 */
export default function BlurredBubblesBackground({
	count = 6,
	colors = siteContent.backgroundColors,
	minRadius = 250,
	maxRadius = 400,
	bottomBandStart = 0.8,
	speed = 0.12,
	noiseScale = 0.0008,
	noiseTimeScale = 0.00015,
	targetFps = 6,
	startDelayMs = 1500,
	regenerateKey = 0
}) {
	const ref = useRef<HTMLCanvasElement>(null)
	const noise = useRef(makeNoise2D())
	const animRef = useRef(0)

	useEffect(() => {
		const canvas = ref.current
		if (!canvas) return
		const ctx = canvas.getContext('2d')
		if (!ctx) return

		// Downsample canvas to 0.25x CSS size — ambient blurred blobs don't need retina pixels
		const SCALE = 0.25
		let width = canvas.clientWidth || window.innerWidth
		let height = canvas.clientHeight || window.innerHeight

		const resizeCanvas = () => {
			canvas.width = Math.max(1, Math.floor(width * SCALE))
			canvas.height = Math.max(1, Math.floor(height * SCALE))
			ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0)
		}
		resizeCanvas()

		const effectiveFps = Math.max(1, targetFps)

		// Debounced resize observer
		let resizeTimer: number | null = null
		const handleResize: ResizeObserverCallback = () => {
			if (!canvas) return
			const nextWidth = canvas.clientWidth
			const nextHeight = canvas.clientHeight
			if (nextWidth === width && nextHeight === height) return
			width = nextWidth
			height = nextHeight
			resizeCanvas()
			allocateGrid()
			draw()
		}
		const onResize: ResizeObserverCallback = (...args) => {
			if (resizeTimer !== null) window.clearTimeout(resizeTimer)
			resizeTimer = window.setTimeout(() => {
				handleResize(...args)
				resizeTimer = null
			}, 300)
		}
		const ro = new ResizeObserver(onResize)
		ro.observe(canvas)

		// --- Occupancy grid (for coverage guidance) ---
		const gridCell = 80
		let gridCols = 0,
			gridRows = 0,
			grid: Float32Array

		function allocateGrid() {
			gridCols = Math.max(1, Math.ceil(width / gridCell))
			gridRows = Math.max(1, Math.ceil(height / gridCell))
			grid = new Float32Array(gridCols * gridRows)
		}
		function stampOccupancy(x: number, y: number, r: number) {
			const c0 = Math.floor((x - r) / gridCell)
			const c1 = Math.floor((x + r) / gridCell)
			const r0 = Math.floor((y - r) / gridCell)
			const r1 = Math.floor((y + r) / gridCell)
			for (let cy = r0; cy <= r1; cy++) {
				for (let cx = c0; cx <= c1; cx++) {
					if (cx < 0 || cy < 0 || cx >= gridCols || cy >= gridRows) continue
					grid[cy * gridCols + cx] += 0.5
				}
			}
		}
		function lowestOccupancyTarget() {
			const startRow = Math.floor(gridRows * bottomBandStart)
			let bestIdx = startRow * gridCols
			let bestVal = Infinity
			for (let cy = startRow; cy < gridRows; cy++) {
				for (let cx = 0; cx < gridCols; cx++) {
					const idx = cy * gridCols + cx
					const v = grid[idx]
					if (v < bestVal) {
						bestVal = v
						bestIdx = idx
					}
				}
			}
			const ty = (Math.floor(bestIdx / gridCols) + 0.5) * gridCell
			const tx = ((bestIdx % gridCols) + 0.5) * gridCell
			return { tx, ty }
		}
		allocateGrid()

		const safeColors = colors && colors.length > 0 ? colors : ['#f7da3987', '#8fdbe9', '#fffef8']

		// Poisson-ish initial placement to avoid clusters
		const bubbles: { x: number; y: number; r: number; color: string; vx: number; vy: number; jitter: number; spread: number }[] = []
		const minDist = Math.max(minRadius * 0.2, 80)
		const maxTries = 1500
		let tries = 0
		while (bubbles.length < count && tries < maxTries) {
			tries++
			const r = rand(minRadius, maxRadius)
			const x = rand(-r / 2, width + r / 2)
			const y = rand(height * bottomBandStart, height * 1.2)
			let ok = true
			for (const b of bubbles) {
				const dx = b.x - x
				const dy = b.y - y
				const dist = Math.hypot(dx, dy)
				if (dist < (b.r + r) * 0.6 || dist < minDist) {
					ok = false
					break
				}
			}
			if (ok) {
				bubbles.push({
					x,
					y,
					r,
					color: safeColors[bubbles.length % safeColors.length | 0],
					vx: rand(-0.2, 0.2),
					vy: rand(-0.2, 0.2),
					jitter: rand(0.6, 1.2),
					spread: rand(1.6, 2.2)
				})
			}
		}

		// --- Animation loop ---
		const FRAME_INTERVAL = 1000 / effectiveFps
		let lastTime = 0
		let accumulatedTime = 0

		function updatePhysics(t: number) {
			const { tx, ty } = lowestOccupancyTarget()

			for (let i = 0; i < bubbles.length; i++) {
				const b = bubbles[i]

				const n = noise.current(b.x * noiseScale, b.y * noiseScale + t * noiseTimeScale)
				const angle = n * Math.PI * 2
				const fx = Math.cos(angle) * speed * b.jitter
				const fy = Math.sin(angle) * speed * b.jitter

				let sx = 0,
					sy = 0
				for (let j = 0; j < bubbles.length; j++) {
					if (j === i) continue
					const o = bubbles[j]
					const dx = b.x - o.x
					const dy = b.y - o.y
					const d2 = dx * dx + dy * dy
					const minD = (b.r + o.r) * 0.4
					if (d2 < minD * minD && d2 > 0.001) {
						const d = Math.sqrt(d2)
						const push = (minD - d) / minD
						sx += (dx / d) * push * 0.8
						sy += (dy / d) * push * 0.8
					}
				}

				const dxT = tx - b.x
				const dyT = ty - b.y
				const dT = Math.hypot(dxT, dyT) + 1e-3
				const cx = (dxT / dT) * 0.05
				const cy = (dyT / dT) * 0.05

				const bandMin = height * bottomBandStart
				const bandMax = height * 1.5
				let by = 0
				if (b.y < bandMin) by += (bandMin - b.y) * 0.01
				if (b.y > bandMax) by -= (b.y - bandMax) * 0.01

				b.vx = (b.vx + fx + sx + cx) * 0.95
				b.vy = (b.vy + fy + sy + cy + by) * 0.95

				const maxVel = 2
				const vel = Math.hypot(b.vx, b.vy)
				if (vel > maxVel) {
					b.vx = (b.vx / vel) * maxVel
					b.vy = (b.vy / vel) * maxVel
				}

				b.x += b.vx
				b.y += b.vy

				const pad = b.r * 1.2
				if (b.x < -pad) b.x = width + pad
				if (b.x > width + pad) b.x = -pad
				b.y = Math.min(Math.max(b.y, bandMin - b.r * 0.25), bandMax + b.r * 0.25)

				stampOccupancy(b.x, b.y, b.r * 0.6)
			}
		}

		function draw() {
			if (!ctx) return
			ctx.clearRect(0, 0, width, height)
			for (const b of bubbles) {
				const outerR = b.r * b.spread
				const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, outerR)
				grad.addColorStop(0, b.color)
				grad.addColorStop(0.45, b.color)
				grad.addColorStop(1, 'rgba(255, 255, 255, 0)')

				ctx.globalAlpha = 0.78
				ctx.fillStyle = grad
				ctx.beginPath()
				ctx.arc(b.x, b.y, outerR, 0, Math.PI * 2)
				ctx.fill()
			}
			ctx.globalAlpha = 1
		}

		function frame(t: number) {
			if (!ctx) return

			if (document.hidden) {
				animRef.current = requestAnimationFrame(frame)
				return
			}

			const deltaTime = lastTime ? t - lastTime : 0
			lastTime = t
			accumulatedTime += deltaTime

			if (accumulatedTime < FRAME_INTERVAL) {
				animRef.current = requestAnimationFrame(frame)
				return
			}

			accumulatedTime = 0
			updatePhysics(t)
			draw()
			animRef.current = requestAnimationFrame(frame)
		}

		let startTimer: number | null = null
		const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
		if (!prefersReducedMotion && window.innerWidth < 640) {
			startTimer = window.setTimeout(() => {
				animRef.current = requestAnimationFrame(frame)
			}, startDelayMs)
		}

		draw()

		return () => {
			if (startTimer !== null) window.clearTimeout(startTimer)
			cancelAnimationFrame(animRef.current)
			ro.disconnect()
			if (resizeTimer !== null) window.clearTimeout(resizeTimer)
		}
	}, [colors, regenerateKey])

	return (
		<motion.div
			animate={{ opacity: 1 }}
			initial={{ opacity: 0 }}
			transition={{ duration: 0.8 }}
			className='pointer-events-none fixed inset-0 z-0 overflow-hidden'>
			<canvas ref={ref} className='h-full w-full' style={{ display: 'block', filter: 'blur(24px)', transform: 'scale(1.06)' }} />
		</motion.div>
	)
}

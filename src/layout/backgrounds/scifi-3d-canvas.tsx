'use client'

import { useEffect, useRef } from 'react'

type Vec3 = [number, number, number]

// Unit icosahedron vertices & edges for crisp 3D wireframe polyhedron
const PHI = (1 + Math.sqrt(5)) / 2
const RAW_VERTS: Vec3[] = [
	[-1, PHI, 0],
	[1, PHI, 0],
	[-1, -PHI, 0],
	[1, -PHI, 0],
	[0, -1, PHI],
	[0, 1, PHI],
	[0, -1, -PHI],
	[0, 1, -PHI],
	[PHI, 0, -1],
	[PHI, 0, 1],
	[-PHI, 0, -1],
	[-PHI, 0, 1]
]
const ICO_VERTS: Vec3[] = RAW_VERTS.map(([x, y, z]) => {
	const len = Math.hypot(x, y, z)
	return [x / len, y / len, z / len]
})

const ICO_EDGES: Array<[number, number]> = []
for (let i = 0; i < ICO_VERTS.length; i++) {
	for (let j = i + 1; j < ICO_VERTS.length; j++) {
		const d = Math.hypot(ICO_VERTS[i][0] - ICO_VERTS[j][0], ICO_VERTS[i][1] - ICO_VERTS[j][1], ICO_VERTS[i][2] - ICO_VERTS[j][2])
		if (d < 1.12) ICO_EDGES.push([i, j])
	}
}

/**
 * Sci-Fi 3D Canvas (星穹 · 科幻终端)
 * Pure Canvas 2D real-time 3D perspective engine:
 * - Rotating 3D wireframe icosahedron & dual tilted orbital rune rings
 * - Subtle 3D perspective horizon grid
 * - Drifting depth-sorted starlight particles
 */
export default function SciFi3DCanvas() {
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

		// Deterministic starfield in 3D space
		const stars = Array.from({ length: 75 }, (_, i) => ({
			x: ((i * 73.13) % 200) / 100 - 1,
			y: ((i * 41.77) % 200) / 100 - 1,
			z: ((i * 19.31) % 100) / 100 + 0.15,
			size: 0.8 + (i % 3) * 0.55
		}))

		const rotatePoint = ([x, y, z]: Vec3, rx: number, ry: number): Vec3 => {
			// Rotate around Y
			const cy = Math.cos(ry)
			const sy = Math.sin(ry)
			const x1 = x * cy - z * sy
			const z1 = x * sy + z * cy
			// Rotate around X
			const cx = Math.cos(rx)
			const sx = Math.sin(rx)
			const y2 = y * cx - z1 * sx
			const z2 = y * sx + z1 * cx
			return [x1, y2, z2]
		}

		const project = ([x, y, z]: Vec3, cx: number, cy: number, scale: number, fov = 4.2) => {
			const factor = fov / (fov + z)
			return {
				x: cx + x * scale * factor,
				y: cy + y * scale * factor,
				depth: factor
			}
		}

		const drawFrame = (timeMs: number) => {
			const t = prefersReducedMotion ? 0 : timeMs * 0.00045
			ctx.clearRect(0, 0, width, height)

			// 1. Deep space ambient nebula glow
			const cx = width * 0.5
			const cy = height * 0.44
			const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.58)
			glow.addColorStop(0, 'rgba(56, 189, 248, 0.13)')
			glow.addColorStop(0.42, 'rgba(99, 102, 241, 0.06)')
			glow.addColorStop(1, 'rgba(7, 11, 20, 0)')
			ctx.fillStyle = glow
			ctx.fillRect(0, 0, width, height)

			// 2. 3D Perspective horizon floor grid
			const horizonY = height * 0.66
			const gridBottom = height + 40
			ctx.save()
			ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)'
			ctx.lineWidth = 1

			// Horizontal receding lines
			const rows = 9
			const scrollPhase = (t * 0.55) % 1
			for (let i = 0; i < rows; i++) {
				const p = (i + scrollPhase) / rows
				const y = horizonY + Math.pow(p, 2.15) * (gridBottom - horizonY)
				ctx.globalAlpha = 0.08 + p * 0.35
				ctx.beginPath()
				ctx.moveTo(0, y)
				ctx.lineTo(width, y)
				ctx.stroke()
			}

			// Perspective converging meridians
			const cols = 14
			ctx.globalAlpha = 0.16
			for (let c = -cols; c <= cols; c++) {
				const topX = cx + c * (width / 16)
				const bottomX = cx + c * (width / 3.4)
				ctx.beginPath()
				ctx.moveTo(topX, horizonY)
				ctx.lineTo(bottomX, gridBottom)
				ctx.stroke()
			}
			ctx.restore()

			// 3. Drifting 3D starlight
			for (const s of stars) {
				const z = ((s.z - t * 0.08) % 1 + 1) % 1 + 0.12
				const px = cx + (s.x / z) * width * 0.42
				const py = cy + (s.y / z) * height * 0.42
				if (px < 0 || px > width || py < 0 || py > height) continue
				const alpha = Math.min(0.65, (1 - z) * 0.7)
				ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`
				ctx.beginPath()
				ctx.arc(px, py, s.size * (1.2 - z * 0.5), 0, Math.PI * 2)
				ctx.fill()
			}

			// 4. Central 3D wireframe icosahedron
			const radius = Math.min(width, height) * 0.25
			const projected = ICO_VERTS.map(v => project(rotatePoint(v, t * 0.55, t * 0.8), cx, cy, radius))

			ctx.lineWidth = 1
			for (const [a, b] of ICO_EDGES) {
				const pa = projected[a]
				const pb = projected[b]
				const avgDepth = (pa.depth + pb.depth) * 0.5
				ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0.06, Math.min(0.32, (avgDepth - 0.65) * 0.55))})`
				ctx.beginPath()
				ctx.moveTo(pa.x, pa.y)
				ctx.lineTo(pb.x, pb.y)
				ctx.stroke()
			}

			// Glowing vertex nodes
			for (const p of projected) {
				const alpha = Math.max(0.12, Math.min(0.6, (p.depth - 0.65) * 0.9))
				ctx.fillStyle = `rgba(125, 211, 252, ${alpha})`
				ctx.beginPath()
				ctx.arc(p.x, p.y, 1.8 * p.depth, 0, Math.PI * 2)
				ctx.fill()
			}

			// 5. Dual tilted 3D orbital rune rings
			const drawOrbitalRing = (ringRadius: number, rx: number, ry: number, color: string, tickEvery: number) => {
				const segs = 64
				ctx.beginPath()
				for (let i = 0; i <= segs; i++) {
					const a = (i / segs) * Math.PI * 2
					const pt = project(rotatePoint([Math.cos(a), 0, Math.sin(a)], rx, ry), cx, cy, ringRadius)
					if (i === 0) ctx.moveTo(pt.x, pt.y)
					else ctx.lineTo(pt.x, pt.y)
				}
				ctx.strokeStyle = color
				ctx.lineWidth = 1
				ctx.stroke()

				// Rune tick marks around ring
				for (let i = 0; i < segs; i += tickEvery) {
					const a = (i / segs) * Math.PI * 2
					const p1 = project(rotatePoint([Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95], rx, ry), cx, cy, ringRadius)
					const p2 = project(rotatePoint([Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05], rx, ry), cx, cy, ringRadius)
					ctx.beginPath()
					ctx.moveTo(p1.x, p1.y)
					ctx.lineTo(p2.x, p2.y)
					ctx.stroke()
				}
			}

			drawOrbitalRing(radius * 1.48, 1.15 + Math.sin(t * 0.3) * 0.08, t * 0.35, 'rgba(56, 189, 248, 0.22)', 4)
			drawOrbitalRing(radius * 1.82, 0.72, -t * 0.22, 'rgba(129, 140, 248, 0.18)', 8)
		}

		let rafId = 0
		let lastDraw = 0
		const FPS_INTERVAL = 1000 / 30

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

	return <canvas ref={canvasRef} className='pointer-events-none fixed inset-0 z-0 h-full w-full' />
}

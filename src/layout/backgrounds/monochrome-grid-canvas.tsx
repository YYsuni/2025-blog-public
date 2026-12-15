'use client'

import { useEffect, useRef } from 'react'

/**
 * Monochrome Drafting Grid Background (素墨 · 灰度制图)
 * - Dual-density engineering grid (24px micro + 120px major with crosshair intersections)
 * - Precision top & left edge ruler ticks with monospace pixel coordinates
 * - Ultra-subtle cursor drafting hairlines that glide softly when moving mouse
 */
export default function MonochromeGridCanvas() {
	const staticCanvasRef = useRef<HTMLCanvasElement>(null)
	const cursorXRef = useRef<HTMLDivElement>(null)
	const cursorYRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const canvas = staticCanvasRef.current
		if (!canvas) return
		const ctx = canvas.getContext('2d')
		if (!ctx) return

		const renderGrid = () => {
			const width = window.innerWidth
			const height = window.innerHeight
			const dpr = Math.min(window.devicePixelRatio || 1, 2)

			canvas.width = Math.floor(width * dpr)
			canvas.height = Math.floor(height * dpr)
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
			ctx.clearRect(0, 0, width, height)

			const minor = 24
			const major = 120

			// 1. Fine 24px micro grid
			ctx.strokeStyle = 'rgba(20, 22, 26, 0.032)'
			ctx.lineWidth = 1
			ctx.beginPath()
			for (let x = minor; x < width; x += minor) {
				ctx.moveTo(x + 0.5, 0)
				ctx.lineTo(x + 0.5, height)
			}
			for (let y = minor; y < height; y += minor) {
				ctx.moveTo(0, y + 0.5)
				ctx.lineTo(width, y + 0.5)
			}
			ctx.stroke()

			// 2. Major 120px structural grid
			ctx.strokeStyle = 'rgba(20, 22, 26, 0.075)'
			ctx.beginPath()
			for (let x = major; x < width; x += major) {
				ctx.moveTo(x + 0.5, 0)
				ctx.lineTo(x + 0.5, height)
			}
			for (let y = major; y < height; y += major) {
				ctx.moveTo(0, y + 0.5)
				ctx.lineTo(width, y + 0.5)
			}
			ctx.stroke()

			// 3. Precision '+' crosshairs at major intersections
			ctx.strokeStyle = 'rgba(20, 22, 26, 0.24)'
			ctx.beginPath()
			for (let x = major; x < width; x += major) {
				for (let y = major; y < height; y += major) {
					ctx.moveTo(x - 3.5, y + 0.5)
					ctx.lineTo(x + 4.5, y + 0.5)
					ctx.moveTo(x + 0.5, y - 3.5)
					ctx.lineTo(x + 0.5, y + 4.5)
				}
			}
			ctx.stroke()

			// 4. Top & left edge architectural ruler ticks + monospace coordinates
			ctx.strokeStyle = 'rgba(20, 22, 26, 0.18)'
			ctx.fillStyle = 'rgba(20, 22, 26, 0.28)'
			ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
			ctx.beginPath()

			// Top ruler
			for (let x = minor; x < width; x += minor) {
				const isMajor = x % major === 0
				ctx.moveTo(x + 0.5, 0)
				ctx.lineTo(x + 0.5, isMajor ? 10 : 5)
				if (isMajor) {
					ctx.fillText(String(x), x + 4, 11)
				}
			}

			// Left ruler
			for (let y = minor; y < height; y += minor) {
				const isMajor = y % major === 0
				ctx.moveTo(0, y + 0.5)
				ctx.lineTo(isMajor ? 10 : 5, y + 0.5)
				if (isMajor) {
					ctx.fillText(String(y), 4, y - 4)
				}
			}
			ctx.stroke()
		}

		renderGrid()
		window.addEventListener('resize', renderGrid, { passive: true })

		// Ultra-subtle cursor guide hairlines (GPU transform, zero React re-render)
		let rafId = 0
		let mouseX = -100
		let mouseY = -100

		const onPointerMove = (e: PointerEvent) => {
			mouseX = e.clientX
			mouseY = e.clientY
			if (rafId) return
			rafId = requestAnimationFrame(() => {
				rafId = 0
				if (cursorXRef.current) {
					cursorXRef.current.style.opacity = '1'
					cursorXRef.current.style.transform = `translate3d(0, ${mouseY}px, 0)`
				}
				if (cursorYRef.current) {
					cursorYRef.current.style.opacity = '1'
					cursorYRef.current.style.transform = `translate3d(${mouseX}px, 0, 0)`
				}
			})
		}

		const onPointerLeave = () => {
			if (cursorXRef.current) cursorXRef.current.style.opacity = '0'
			if (cursorYRef.current) cursorYRef.current.style.opacity = '0'
		}

		window.addEventListener('pointermove', onPointerMove, { passive: true })
		document.addEventListener('pointerleave', onPointerLeave)

		return () => {
			window.removeEventListener('resize', renderGrid)
			window.removeEventListener('pointermove', onPointerMove)
			document.removeEventListener('pointerleave', onPointerLeave)
			if (rafId) cancelAnimationFrame(rafId)
		}
	}, [])

	return (
		<div className='pointer-events-none fixed inset-0 z-0 overflow-hidden'>
			<canvas ref={staticCanvasRef} className='h-full w-full' />
			<div
				ref={cursorXRef}
				className='fixed top-0 left-0 h-px w-full bg-[#14161a]/[0.07] opacity-0 transition-opacity duration-300'
			/>
			<div
				ref={cursorYRef}
				className='fixed top-0 left-0 h-full w-px bg-[#14161a]/[0.07] opacity-0 transition-opacity duration-300'
			/>
		</div>
	)
}

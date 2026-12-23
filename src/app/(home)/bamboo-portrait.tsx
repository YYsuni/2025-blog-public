import { useEffect, useRef, type PropsWithChildren } from 'react'
import { useReducedMotion } from 'motion/react'
import { paintPortrait } from './portrait-canvas'
import './bamboo-profile.css'

// 两道金线共用头像外围的 276° 圆弧，在左下方沿切线飞出。
const orbit = '197.89 157.51 A73 73 0 1 0 110.85 113.16'
const flight = `M-225 172 C-125 4 72 191.24 ${orbit} C141.36 192.65 293 172 427 42 Q494 -23 570 5`
const trail = `M-220 179 C-110 5 80 189.1 ${orbit} C140.96 191.59 293 183 427 49 Q494 -18 570 9`

export default function BambooPortrait({ children }: PropsWithChildren) {
	const ref = useRef<HTMLCanvasElement>(null)
	const reduced = useReducedMotion()

	useEffect(() => {
		const canvas = ref.current!
		const card = canvas.parentElement!
		const ctx = canvas.getContext('2d')
		if (!ctx) return

		let frame = 0
		let visible = false
		let last = 0
		let pulse = -Infinity
		let target = 0
		let wind = 0

		function draw(now: number) {
			const time = now / 1000
			wind += (target - wind) * 0.16
			paintPortrait(ctx!, time, wind, time - pulse)
		}

		function tick(now: number) {
			if (now - last >= 32) {
				draw(now)
				last = now
			}
			frame = requestAnimationFrame(tick)
		}

		// 静态模式也要在尺寸变化后重绘，避免切换屏幕方向时画布被拉伸。
		const resize = new ResizeObserver(() => {
			const ratio = Math.min(window.devicePixelRatio, 2)
			canvas.width = Math.round(canvas.clientWidth * ratio)
			canvas.height = Math.round(canvas.clientHeight * ratio)
			draw(reduced ? 0 : performance.now())
		})
		resize.observe(canvas)
		if (reduced) return () => resize.disconnect()

		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting === visible) return
			visible = entry.isIntersecting
			if (visible) frame = requestAnimationFrame(tick)
			else cancelAnimationFrame(frame)
		})
		observer.observe(card)

		function move(e: PointerEvent) {
			const bounds = card.getBoundingClientRect()
			target = (2 * (e.clientX - bounds.left)) / bounds.width - 1
		}
		function stir() {
			pulse = performance.now() / 1000
		}
		function reset() {
			target = 0
		}
		card.addEventListener('pointermove', move)
		card.addEventListener('pointerenter', stir)
		card.addEventListener('pointerdown', stir)
		card.addEventListener('focusin', stir)
		card.addEventListener('pointerleave', reset)
		return () => {
			cancelAnimationFrame(frame)
			resize.disconnect()
			observer.disconnect()
			card.removeEventListener('pointermove', move)
			card.removeEventListener('pointerenter', stir)
			card.removeEventListener('pointerdown', stir)
			card.removeEventListener('focusin', stir)
			card.removeEventListener('pointerleave', reset)
		}
	}, [reduced])

	return (
		<div className='jade-portrait'>
			{children}
			<svg className='opening-brush' viewBox='0 0 358 286' fill='none' aria-hidden='true'>
				<path pathLength='1' d={flight} />
				<path pathLength='1' d={trail} />
				<g style={{ offsetPath: `path('${flight}')` }} stroke='none'>
					<path d='M-25 5Q-7 -10 15 0Q-2 9 -25 5' fill='#468468' />
					<path d='M-25 5Q-7 -10 15 0Q-2 -2 -25 5' fill='#91b799' />
					<path d='M-27 6Q-5 -2 13 0' stroke='#f4d994' strokeWidth='.9' />
				</g>
			</svg>
			<canvas ref={ref} aria-hidden='true' />
		</div>
	)
}

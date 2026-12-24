import { useEffect, useRef, type RefObject } from 'react'
import { landscape } from './landscape'
import { voyage } from './voyage'
import { renderLyrics } from './lyrics'
import { score } from './score'
import './style.css'

export default function InkVoyage({ audio, onExit }: { audio: RefObject<HTMLAudioElement | null>; onExit: () => void }) {
	const canvas = useRef<HTMLCanvasElement>(null)
	const line = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const player = audio.current
		const ctx = canvas.current?.getContext('2d')
		const caption = line.current
		const main = caption?.closest('main')
		if (!player || !ctx || !caption || !main) return
		let width = 0,
			height = 0,
			frame = 0,
			last = -1
		const home = Array.from(main.querySelectorAll<HTMLElement>('.home-cards, .home-nav')).filter(node => !node.inert)
		home.forEach(node => (node.inert = true))
		let timeout = 0
		let docked = false
		const hide = () => main.classList.add('ink-idle')
		const reveal = () => {
			if (!docked) return
			clearTimeout(timeout)
			main.classList.remove('ink-idle')
			if (!player.paused) timeout = window.setTimeout(hide, 1800)
		}
		main.classList.add('voyage-active')
		const draw = () => {
			const t = player.currentTime
			if (t === last) return
			last = t
			const scene = score(t)
			const { active, dark } = scene
			// Change the player's layout only after the home grid has faded out.
			if (docked !== (active === 1)) {
				docked = active === 1
				main.classList.toggle('ink-docked', docked)
				clearTimeout(timeout)
				if (docked && !player.paused) hide()
				else main.classList.remove('ink-idle')
			}
			ctx.save()
			landscape(ctx, width, height, scene)
			voyage(ctx, width, height, scene)
			ctx.restore()
			main.style.setProperty('--ink-scene', String(active))
			renderLyrics(caption, t, dark)
		}
		const resize = () => {
			width = window.innerWidth
			height = window.innerHeight
			const ratio = Math.min(devicePixelRatio, 1.5, 2200 / width)

			ctx.canvas.width = Math.round(width * ratio)
			ctx.canvas.height = Math.round(height * ratio)
			ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
			last = -1
			draw()
		}
		const tick = () => {
			draw()
			if (!player.paused && !player.ended) frame = requestAnimationFrame(tick)
		}
		const start = () => {
			if (docked && !player.paused) hide()
			cancelAnimationFrame(frame)
			tick()
		}
		function key(event: KeyboardEvent) {
			if (event.key === 'Escape') onExit()
		}
		resize()
		start()
		player.addEventListener('pause', reveal)
		window.addEventListener('pointermove', reveal)
		window.addEventListener('pointerdown', reveal)
		player.addEventListener('playing', start)
		player.addEventListener('seeked', draw)
		window.addEventListener('resize', resize)
		window.addEventListener('keydown', key)
		return () => {
			cancelAnimationFrame(frame)
			player.removeEventListener('playing', start)
			player.removeEventListener('seeked', draw)
			window.removeEventListener('resize', resize)
			window.removeEventListener('keydown', key)
			clearTimeout(timeout)
			player.removeEventListener('pause', reveal)
			window.removeEventListener('pointermove', reveal)
			window.removeEventListener('pointerdown', reveal)
			home.forEach(node => (node.inert = false))
			main.classList.remove('voyage-active', 'ink-idle', 'ink-docked')
			main.style.removeProperty('--ink-scene')
		}
	}, [audio, onExit])
	return (
		<>
			<canvas ref={canvas} className='ink-stage' aria-hidden />
			<div ref={line} className='ink-line' />
		</>
	)
}

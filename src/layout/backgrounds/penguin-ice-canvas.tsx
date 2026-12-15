'use client'

import { useEffect, useRef, useState } from 'react'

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
			<RoamingPenguin />
		</div>
	)
}

const IDLE_FRAMES = ['front', 'happy', 'wink', 'wave', 'pout', 'happy', 'front', 'dizzy'] as const
type PenguinFrame = (typeof IDLE_FRAMES)[number] | 'side' | 'back' | 'side-pout'

/**
 * 凑企鹅在页面底部随机走动：走一会儿、停下来随机待机动作（挥手/开心/眨眼/噘嘴/晕乎乎），
 * 偶尔转身背对大家或蹦一下。点击会冒泡说话。
 */
function RoamingPenguin() {
	const wrapRef = useRef<HTMLDivElement>(null)
	const [frame, setFrame] = useState<PenguinFrame>('front')
	const [bubble, setBubble] = useState('')
	const [flip, setFlip] = useState(false)
	const bubbleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

	useEffect(() => {
		const el = wrapRef.current
		if (!el) return
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
		let raf = 0
		let x = window.innerWidth * 0.72
		let targetX = x
		let mode: 'idle' | 'walk' = 'idle'
		let until = performance.now() + 1800
		let last = performance.now()
		let hopUntil = 0

		const pickIdle = () => {
			mode = 'idle'
			until = performance.now() + 2200 + Math.random() * 3800
			const roll = Math.random()
			if (roll < 0.12) setFrame('back')
			else if (roll < 0.2) setFrame('side-pout')
			else setFrame(IDLE_FRAMES[Math.floor(Math.random() * IDLE_FRAMES.length)])
			if (Math.random() < 0.22) hopUntil = performance.now() + 520
		}
		const pickWalk = () => {
			mode = 'walk'
			const margin = 24
			targetX = margin + Math.random() * Math.max(80, window.innerWidth - margin * 2 - 110)
			setFlip(targetX < x)
			setFrame('side')
		}

		const tick = (now: number) => {
			const dt = Math.min(50, now - last)
			last = now
			if (mode === 'walk') {
				const dir = Math.sign(targetX - x)
				x += dir * dt * 0.085
				if (Math.abs(targetX - x) < 4) pickIdle()
			} else if (now > until) {
				if (Math.random() < 0.72) pickWalk()
				else pickIdle()
			}
			const walking = mode === 'walk'
			const bob = walking ? Math.abs(Math.sin(now * 0.012)) * 7 : Math.sin(now * 0.0022) * 2.5
			const hop = now < hopUntil ? Math.sin(((hopUntil - now) / 520) * Math.PI) * 26 : 0
			const tilt = walking ? Math.sin(now * 0.012) * 4 : 0
			el.style.transform = `translate3d(${x}px, ${-(bob + hop)}px, 0) rotate(${tilt}deg)`
			raf = requestAnimationFrame(tick)
		}
		if (!reduced) raf = requestAnimationFrame(tick)
		else el.style.transform = `translate3d(${x}px, 0, 0)`
		return () => cancelAnimationFrame(raf)
	}, [])

	const say = () => {
		const lines = ['咕咕嘎嘎！', '雪下得好大呀~', '凑企鹅巡逻中 🐧', '别戳我啦，嘎！', '今天也要开心哦']
		setBubble(lines[Math.floor(Math.random() * lines.length)])
		setFrame('happy')
		if (bubbleTimer.current) clearTimeout(bubbleTimer.current)
		bubbleTimer.current = setTimeout(() => setBubble(''), 2200)
	}

	return (
		<div ref={wrapRef} className='pointer-events-auto absolute bottom-1 left-0 z-10 will-change-transform'>
			{bubble && (
				<div className='absolute -top-9 left-1/2 -translate-x-1/2 rounded-full border border-white/90 bg-white/85 px-3 py-1 text-xs whitespace-nowrap text-sky-900 shadow-lg backdrop-blur-md'>
					{bubble}
				</div>
			)}
			<button type='button' aria-label='凑企鹅' onClick={say} className='block cursor-pointer'>
				<img
					src={`/avatar/penguin-${frame}.webp`}
					alt='凑企鹅'
					draggable={false}
					className='w-24 drop-shadow-[0_10px_18px_rgba(90,150,210,0.35)] max-sm:w-16'
					style={{ transform: flip && frame === 'side' ? 'scaleX(-1)' : undefined }}
				/>
			</button>
		</div>
	)
}

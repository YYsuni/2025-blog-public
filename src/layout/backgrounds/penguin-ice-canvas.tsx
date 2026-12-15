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
		<>
		<div
			className='theme-bg-kenburns pointer-events-none fixed inset-0 z-0 overflow-hidden'
			style={{
				backgroundImage:
					'linear-gradient(180deg, rgba(255,255,255,0.14), rgba(235,246,255,0.3)), url(/themes/penguin-ice-bg.webp)',
				backgroundSize: 'cover',
				backgroundPosition: 'center'
			}}>
			<canvas ref={canvasRef} className='h-full w-full' />
		</div>
		<RoamingPenguin />
		</>
	)
}

const IDLE_FRAMES = ['front', 'happy', 'wink', 'wave', 'pout', 'happy', 'front', 'dizzy'] as const
type PenguinFrame = (typeof IDLE_FRAMES)[number] | 'side' | 'back' | 'side-pout'
const LINES = ['咕咕嘎嘎！', '雪下得好大呀~', '凑企鹅巡逻中 🐧', '滑雪咯——', '今天也要开心哦', '嘎！被发现了', '想吃小鱼干…']

interface Footprint {
	id: number
	x: number
	flip: boolean
}

/**
 * 凑企鹅桌宠：固定在页面最上层（不被卡片遮挡），在底部随机走动。
 * 行为：散步 / 滑行 / 待机表情 / 转圈 / 打盹冒 Zzz / 偶尔跟着鼠标跑一段，
 * 走过的地方留下会淡掉的雪地脚印，偶尔自己冒泡说话，点击也会回应。
 */
function RoamingPenguin() {
	const wrapRef = useRef<HTMLDivElement>(null)
	const [frame, setFrame] = useState<PenguinFrame>('front')
	const [bubble, setBubble] = useState('')
	const [flip, setFlip] = useState(false)
	const [prints, setPrints] = useState<Footprint[]>([])
	const bubbleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
	const mouseX = useRef(-1)
	const printId = useRef(0)

	const say = (line?: string) => {
		setBubble(line ?? LINES[Math.floor(Math.random() * LINES.length)])
		if (bubbleTimer.current) clearTimeout(bubbleTimer.current)
		bubbleTimer.current = setTimeout(() => setBubble(''), 2400)
	}

	useEffect(() => {
		const el = wrapRef.current
		if (!el) return
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
		let raf = 0
		let x = window.innerWidth * 0.7
		let targetX = x
		let mode: 'idle' | 'walk' | 'slide' | 'spin' | 'sleep' = 'idle'
		let until = performance.now() + 1500
		let modeStart = performance.now()
		let last = performance.now()
		let hopUntil = 0
		let lastPrintX = x
		let speed = 0.09

		const onMouse = (e: MouseEvent) => {
			mouseX.current = e.clientX
		}
		window.addEventListener('mousemove', onMouse)

		const pickIdle = (now: number) => {
			mode = 'idle'
			modeStart = now
			until = now + 2000 + Math.random() * 3200
			const roll = Math.random()
			if (roll < 0.1) setFrame('back')
			else if (roll < 0.18) setFrame('side-pout')
			else setFrame(IDLE_FRAMES[Math.floor(Math.random() * IDLE_FRAMES.length)])
			if (Math.random() < 0.25) hopUntil = now + 520
			if (Math.random() < 0.18) say()
		}
		const pickMove = (now: number) => {
			const margin = 16
			const maxX = Math.max(margin + 60, window.innerWidth - margin - 120)
			// 偶尔朝鼠标方向跑过去
			if (mouseX.current > 0 && Math.random() < 0.3) {
				targetX = Math.min(maxX, Math.max(margin, mouseX.current - 55))
			} else {
				targetX = margin + Math.random() * (maxX - margin)
			}
			setFlip(targetX < x)
			modeStart = now
			if (Math.random() < 0.28 && Math.abs(targetX - x) > 260) {
				mode = 'slide'
				speed = 0.34
			} else {
				mode = 'walk'
				speed = 0.07 + Math.random() * 0.07
			}
			setFrame('side')
		}
		const pickSpecial = (now: number) => {
			modeStart = now
			if (Math.random() < 0.5) {
				mode = 'spin'
				until = now + 900
				setFrame('happy')
			} else {
				mode = 'sleep'
				until = now + 4200
				setFrame('front')
				say('Zzz… 💤')
			}
		}

		const tick = (now: number) => {
			const dt = Math.min(50, now - last)
			last = now
			let tilt = 0
			let bob = Math.sin(now * 0.0022) * 2.5
			if (mode === 'walk' || mode === 'slide') {
				const dir = Math.sign(targetX - x)
				x += dir * dt * speed
				if (mode === 'walk') {
					bob = Math.abs(Math.sin(now * 0.013)) * 8
					tilt = Math.sin(now * 0.013) * 5
				} else {
					bob = 1
					tilt = dir * -14
				}
				if (Math.abs(x - lastPrintX) > 34) {
					lastPrintX = x
					const id = ++printId.current
					const px = x + 52
					setPrints(prev => [...prev.slice(-22), { id, x: px, flip: dir < 0 }])
					setTimeout(() => setPrints(prev => prev.filter(fp => fp.id !== id)), 5200)
				}
				if (Math.abs(targetX - x) < 5) pickIdle(now)
			} else if (mode === 'spin') {
				tilt = ((now - modeStart) / 900) * 360
				bob = Math.sin(((now - modeStart) / 900) * Math.PI) * 22
				if (now > until) pickIdle(now)
			} else if (mode === 'sleep') {
				bob = Math.sin(now * 0.0016) * 1.6
				tilt = 3
				if (now > until) {
					say('睡醒啦，咕咕嘎嘎！')
					pickMove(now)
				}
			} else if (now > until) {
				const roll = Math.random()
				if (roll < 0.62) pickMove(now)
				else if (roll < 0.8) pickSpecial(now)
				else pickIdle(now)
			}
			const hop = now < hopUntil ? Math.sin(((hopUntil - now) / 520) * Math.PI) * 28 : 0
			el.style.transform = `translate3d(${x}px, ${-(bob + hop)}px, 0) rotate(${tilt}deg)`
			raf = requestAnimationFrame(tick)
		}
		if (!reduced) raf = requestAnimationFrame(tick)
		else el.style.transform = `translate3d(${x}px, 0, 0)`
		return () => {
			cancelAnimationFrame(raf)
			window.removeEventListener('mousemove', onMouse)
		}
	}, [])

	return (
		<div className='pointer-events-none fixed inset-0 z-[60] overflow-hidden' aria-hidden='false'>
			{prints.map(fp => (
				<span
					key={fp.id}
					className='absolute bottom-2 text-[13px] opacity-45 transition-opacity duration-[4000ms]'
					style={{ left: fp.x, transform: fp.flip ? 'scaleX(-1)' : undefined }}>
					🐾
				</span>
			))}
			<div ref={wrapRef} className='pointer-events-auto absolute bottom-1 left-0 will-change-transform'>
				{bubble && (
					<div className='absolute -top-10 left-1/2 -translate-x-1/2 rounded-full border border-white/90 bg-white/90 px-3 py-1 text-xs whitespace-nowrap text-sky-900 shadow-lg backdrop-blur-md'>
						{bubble}
					</div>
				)}
				<button
					type='button'
					aria-label='凑企鹅'
					onClick={() => {
						setFrame('happy')
						say()
					}}
					className='block cursor-pointer'>
					<img
						src={`/avatar/penguin-${frame}.webp`}
						alt='凑企鹅'
						draggable={false}
						className='w-28 drop-shadow-[0_12px_20px_rgba(70,130,190,0.4)] max-sm:w-20'
						style={{ transform: flip && frame === 'side' ? 'scaleX(-1)' : undefined }}
					/>
				</button>
			</div>
		</div>
	)
}

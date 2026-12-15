'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type TargetAndTransition } from 'motion/react'

type PenguinFrame = 'front' | 'happy' | 'wink' | 'pout' | 'wave' | 'dizzy' | 'side' | 'sidePout' | 'back'

const FRAMES: Record<PenguinFrame, string> = {
	front: '/avatar/penguin-front.webp',
	happy: '/avatar/penguin-happy.webp',
	wink: '/avatar/penguin-wink.webp',
	pout: '/avatar/penguin-pout.webp',
	wave: '/avatar/penguin-wave.webp',
	dizzy: '/avatar/penguin-dizzy.webp',
	side: '/avatar/penguin-side.webp',
	sidePout: '/avatar/penguin-side-pout.webp',
	back: '/avatar/penguin-back.webp'
}

/** 一段动作里依次展示的帧（表情 / 三视图） */
interface FrameStep {
	frame: PenguinFrame
	/** 停留时长（毫秒） */
	hold: number
}

interface Interaction {
	id: string
	label: string
	frames: FrameStep[]
	/** 企鹅本体的动作动画 */
	animate: TargetAndTransition
	duration: number
	/** 摸头时飘小心心 */
	hearts?: boolean
	lines: string[]
}

const INTERACTIONS: Interaction[] = [
	{
		id: 'greet',
		label: '打招呼',
		frames: [
			{ frame: 'wave', hold: 1500 },
			{ frame: 'happy', hold: 900 },
			{ frame: 'front', hold: 800 }
		],
		animate: { y: [0, -22, 0, -12, 0], rotate: [0, -3, 3, -1.5, 0] },
		duration: 1.2,
		lines: ['咕咕嘎嘎！我是凑企鹅 🐧', '嘎嘎~ 今天也要一起玩吗？', '咕咕！见到你超开心的！']
	},
	{
		id: 'pet',
		label: '摸摸头',
		frames: [
			{ frame: 'happy', hold: 2400 },
			{ frame: 'front', hold: 800 }
		],
		animate: { scaleY: [1, 0.9, 1.04, 0.94, 1], scaleX: [1, 1.07, 0.97, 1.04, 1], y: [0, 8, -4, 5, 0] },
		duration: 1.2,
		hearts: true,
		lines: ['咕噜咕噜……好舒服~', '咕咕嘎嘎，再摸摸头嘛', '企鹅的毛毛是不是软软的？']
	},
	{
		id: 'blink',
		label: '眨眨眼',
		frames: [
			{ frame: 'wink', hold: 700 },
			{ frame: 'happy', hold: 450 },
			{ frame: 'wink', hold: 700 },
			{ frame: 'front', hold: 800 }
		],
		animate: { scaleY: [1, 0.97, 1, 0.97, 1], rotate: [0, 3, 0, -3, 0] },
		duration: 1.1,
		lines: ['咕？你也在看我吗？', '嘎嘎，被你发现啦', '眨眨眼，发送企鹅电波 ⚡']
	},
	{
		id: 'shake',
		label: '摇摇头',
		frames: [
			{ frame: 'sidePout', hold: 420 },
			{ frame: 'dizzy', hold: 420 },
			{ frame: 'sidePout', hold: 420 },
			{ frame: 'dizzy', hold: 1200 },
			{ frame: 'front', hold: 600 }
		],
		animate: { rotate: [0, -6, 6, -6, 6, 0], x: [0, -8, 8, -8, 8, 0] },
		duration: 1.5,
		lines: ['嘎嘎，不行不行~', '咕咕，我都摇成拨浪鼓啦', '才不要呢，企鹅摇头拒绝！']
	},
	{
		id: 'poke',
		label: '戳一下',
		frames: [
			{ frame: 'pout', hold: 800 },
			{ frame: 'back', hold: 1400 },
			{ frame: 'pout', hold: 700 },
			{ frame: 'front', hold: 600 }
		],
		animate: { scaleX: [1, 1.12, 0.9, 1.06, 1], scaleY: [1, 0.86, 1.1, 0.95, 1], rotate: [0, -3, 3, -1, 0] },
		duration: 1.1,
		lines: ['咕！别戳我肚子啦', '嘎！尾巴球都要被戳扁了', '咕咕嘎嘎，再戳我就转过去不理你']
	}
]

const IDLE_LINE = '咕咕嘎嘎，我是凑企鹅，点点我或者摸摸头吧 🐧'
const HEARTS = ['♡', '♥', '♡', '♥', '♡']

/* ---------------- 舒缓可爱音效（WebAudio 音乐盒合成，无音频文件） ---------------- */

let audioCtx: AudioContext | null = null

/** 音乐盒拨弦：基音 + 弱泛音，慢衰减，音量轻柔 */
function pluck(freq: number, delay: number, volume = 0.08, duration = 0.9) {
	if (!audioCtx) audioCtx = new window.AudioContext()
	const ctx = audioCtx
	if (ctx.state === 'suspended') void ctx.resume()
	const start = ctx.currentTime + delay
	;[
		{ ratio: 1, gain: 1 },
		{ ratio: 2, gain: 0.25 },
		{ ratio: 3, gain: 0.08 }
	].forEach(({ ratio, gain }) => {
		const osc = ctx.createOscillator()
		const env = ctx.createGain()
		osc.type = 'sine'
		osc.frequency.value = freq * ratio
		env.gain.setValueAtTime(0, start)
		env.gain.linearRampToValueAtTime(volume * gain, start + 0.012)
		env.gain.exponentialRampToValueAtTime(0.0001, start + duration)
		osc.connect(env).connect(ctx.destination)
		osc.start(start)
		osc.stop(start + duration + 0.05)
	})
}

/** 柔软的泡泡音：低频正弦快速下滑，戳肚子用 */
function bubble(delay: number, volume = 0.1) {
	if (!audioCtx) audioCtx = new window.AudioContext()
	const ctx = audioCtx
	if (ctx.state === 'suspended') void ctx.resume()
	const start = ctx.currentTime + delay
	const osc = ctx.createOscillator()
	const env = ctx.createGain()
	osc.type = 'sine'
	osc.frequency.setValueAtTime(420, start)
	osc.frequency.exponentialRampToValueAtTime(180, start + 0.16)
	env.gain.setValueAtTime(0, start)
	env.gain.linearRampToValueAtTime(volume, start + 0.01)
	env.gain.exponentialRampToValueAtTime(0.0001, start + 0.22)
	osc.connect(env).connect(ctx.destination)
	osc.start(start)
	osc.stop(start + 0.3)
}

// 五声音阶：C5 D5 E5 G5 A5 C6
const NOTE = { C: 523.25, D: 587.33, E: 659.25, G: 783.99, A: 880, C6: 1046.5 }

/** 每个动作一段小旋律 */
const SOUNDS: Record<string, (count: number) => void> = {
	greet: () => [NOTE.C, NOTE.E, NOTE.G, NOTE.C6].forEach((f, i) => pluck(f, i * 0.13, 0.075)),
	pet: () => [NOTE.E, NOTE.G, NOTE.A].forEach((f, i) => pluck(f, i * 0.22, 0.06, 1.2)),
	blink: () => {
		pluck(NOTE.A, 0, 0.055, 0.6)
		pluck(NOTE.C6, 0.5, 0.045, 0.6)
	},
	shake: () => [NOTE.G, NOTE.E, NOTE.D].forEach((f, i) => pluck(f, i * 0.18, 0.06, 0.8)),
	poke: () => {
		bubble(0)
		pluck(NOTE.D, 0.14, 0.05, 0.7)
	}
}

export default function AvatarStage() {
	const lineIndexRef = useRef<Record<string, number>>({})
	const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])
	const activeRef = useRef(false)

	const [frame, setFrame] = useState<PenguinFrame>('front')
	const [bubble, setBubble] = useState<string>(IDLE_LINE)
	const [activeId, setActiveId] = useState<string | null>(null)
	const [action, setAction] = useState<{ item: Interaction; key: number } | null>(null)
	const [showHearts, setShowHearts] = useState(false)
	const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 })
	const [soundOn, setSoundOn] = useState(true)

	// 预加载全部帧，切换表情不闪烁；恢复音效偏好
	useEffect(() => {
		Object.values(FRAMES).forEach(src => {
			const img = new window.Image()
			img.src = src
		})
		setSoundOn(window.localStorage.getItem('penguin-sound') !== 'off')
		return () => timersRef.current.forEach(clearTimeout)
	}, [])

	// 待机自动眨眼：随机间隔切到闭眼开心帧一小会儿
	useEffect(() => {
		let blinkTimer: ReturnType<typeof setTimeout>
		let restoreTimer: ReturnType<typeof setTimeout>
		const schedule = () => {
			blinkTimer = setTimeout(
				() => {
					if (!activeRef.current) {
						setFrame('happy')
						restoreTimer = setTimeout(() => {
							if (!activeRef.current) setFrame('front')
						}, 160)
					}
					schedule()
				},
				2400 + Math.random() * 2600
			)
		}
		schedule()
		return () => {
			clearTimeout(blinkTimer)
			clearTimeout(restoreTimer)
		}
	}, [])

	const trigger = (item: Interaction) => {
		const idx = lineIndexRef.current[item.id] ?? 0
		lineIndexRef.current[item.id] = idx + 1

		timersRef.current.forEach(clearTimeout)
		timersRef.current = []
		activeRef.current = true

		setBubble(item.lines[idx % item.lines.length])
		setActiveId(item.id)
		setAction({ item, key: Date.now() })
		setShowHearts(Boolean(item.hearts))
		if (soundOn) SOUNDS[item.id]?.(idx)

		// 按节奏切换表情 / 三视图，最后回到正面待机
		let elapsed = 0
		item.frames.forEach(step => {
			timersRef.current.push(setTimeout(() => setFrame(step.frame), elapsed))
			elapsed += step.hold
		})
		timersRef.current.push(
			setTimeout(() => {
				setFrame('front')
				setActiveId(null)
				setShowHearts(false)
				activeRef.current = false
			}, elapsed)
		)
	}

	const handlePenguinClick = () => {
		const clickPool = [INTERACTIONS[1], INTERACTIONS[0], INTERACTIONS[4]]
		const nextIdx = (lineIndexRef.current.__click ?? 0) % clickPool.length
		lineIndexRef.current.__click = nextIdx + 1
		trigger(clickPool[nextIdx])
	}

	const toggleSound = () => {
		setSoundOn(prev => {
			window.localStorage.setItem('penguin-sound', prev ? 'off' : 'on')
			return !prev
		})
	}

	// 鼠标/手指移动时企鹅微微探头跟随
	const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
		const rect = e.currentTarget.getBoundingClientRect()
		const dx = (e.clientX - rect.left) / rect.width - 0.5
		const dy = (e.clientY - rect.top) / rect.height - 0.5
		setTilt({ rotateX: -dy * 10, rotateY: dx * 14 })
	}

	return (
		<div className='relative flex w-full max-w-[560px] flex-col items-center justify-center select-none'>
			{/* 柔和氛围光晕 */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[420px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl'
				style={{
					background:
						'radial-gradient(circle at 46% 44%, color-mix(in srgb, var(--color-brand) 22%, transparent), transparent 64%), radial-gradient(circle at 58% 60%, color-mix(in srgb, var(--color-brand-secondary) 18%, transparent), transparent 60%)'
				}}
			/>

			{/* 气泡台词 */}
			<div className='mb-5 flex min-h-[44px] items-center justify-center'>
				<AnimatePresence mode='wait'>
					<motion.div
						key={bubble}
						initial={{ opacity: 0, y: 6, scale: 0.96 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: -4, scale: 0.97 }}
						transition={{ duration: 0.2 }}
						className='bg-card/85 text-primary relative rounded-full border px-5 py-2 text-sm shadow-sm backdrop-blur-md'>
						{bubble}
					</motion.div>
				</AnimatePresence>
			</div>

			{/* 凑企鹅本体 */}
			<motion.div
				initial={{ opacity: 0, scale: 0.9 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 0.45, ease: 'easeOut' }}
				role='button'
				tabIndex={0}
				aria-label='点击和凑企鹅互动'
				onClick={handlePenguinClick}
				onPointerMove={handlePointerMove}
				onPointerLeave={() => setTilt({ rotateX: 0, rotateY: 0 })}
				onKeyDown={e => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault()
						handlePenguinClick()
					}
				}}
				className='relative flex h-[320px] w-[320px] cursor-pointer items-center justify-center outline-none max-sm:h-[260px] max-sm:w-[260px]'
				style={{ perspective: 700 }}>
				{/* 摸头飘心 */}
				<AnimatePresence>
					{showHearts &&
						HEARTS.map((heart, i) => (
							<motion.span
								key={`${action?.key}-${i}`}
								initial={{ opacity: 0, y: 10, scale: 0.6 }}
								animate={{ opacity: [0, 1, 0], y: -90 - i * 14, x: (i - 2) * 34, scale: 1.15, rotate: (i - 2) * 12 }}
								exit={{ opacity: 0 }}
								transition={{ duration: 1.6, delay: i * 0.14, ease: 'easeOut' }}
								className='text-brand pointer-events-none absolute top-[16%] left-1/2 z-10 text-xl'>
								{heart}
							</motion.span>
						))}
				</AnimatePresence>

				{/* 探头跟随 */}
				<motion.div animate={tilt} transition={{ type: 'spring', stiffness: 160, damping: 18 }} className='flex h-full items-center justify-center'>
					{/* 待机呼吸浮动 */}
					<motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} className='flex h-full items-center justify-center'>
						{/* 动作动画 */}
						<motion.div
							key={action?.key ?? 'idle'}
							animate={action?.item.animate}
							transition={{ duration: action?.item.duration ?? 0.3, ease: 'easeInOut' }}
							className='relative flex h-full items-center justify-center'
							style={{ transformOrigin: '50% 92%' }}>
							{/* 表情 / 三视图帧叠放交叉淡入，换表情像真的动起来 */}
							{(Object.keys(FRAMES) as PenguinFrame[]).map(name => (
								<motion.img
									key={name}
									src={FRAMES[name]}
									alt={name === 'front' ? '凑企鹅' : ''}
									aria-hidden={name !== 'front'}
									draggable={false}
									initial={false}
									animate={{
										opacity: frame === name ? 1 : 0,
										rotateY: frame === name ? 0 : name === 'side' || name === 'back' ? 40 : 0,
										scale: frame === name ? 1 : 0.985
									}}
									transition={{ duration: 0.16, ease: 'easeOut' }}
									className={`pointer-events-none h-full w-auto object-contain drop-shadow-[0_18px_24px_rgba(80,90,110,0.25)] ${
										name === 'front' ? 'relative' : 'absolute inset-0 m-auto'
									}`}
								/>
							))}
						</motion.div>
					</motion.div>
				</motion.div>
			</motion.div>

			{/* 轻量化互动胶囊栏 */}
			<motion.div
				initial={{ opacity: 0, y: 12 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ delay: 0.15, duration: 0.35 }}
				className='bg-card/75 mt-8 flex flex-wrap items-center justify-center gap-1.5 rounded-full border p-1.5 shadow-sm backdrop-blur-md'
				role='group'
				aria-label='与凑企鹅互动'>
				{INTERACTIONS.map(item => {
					const active = activeId === item.id
					return (
						<button
							key={item.id}
							type='button'
							onClick={() => trigger(item)}
							className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
								active ? 'bg-brand shadow-xs text-white' : 'text-secondary hover:text-primary hover:bg-white/70'
							}`}>
							{item.label}
						</button>
					)
				})}
				<button
					type='button'
					onClick={toggleSound}
					aria-label={soundOn ? '关闭音效' : '打开音效'}
					title={soundOn ? '关闭音效' : '打开音效'}
					className='text-secondary hover:text-primary rounded-full px-2.5 py-1.5 text-xs transition hover:bg-white/70'>
					{soundOn ? '🔊' : '🔇'}
				</button>
			</motion.div>
		</div>
	)
}

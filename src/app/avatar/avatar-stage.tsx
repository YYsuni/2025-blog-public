'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type TargetAndTransition } from 'motion/react'

type PenguinView = 'front' | 'side' | 'back'

const VIEWS: Record<PenguinView, string> = {
	front: '/avatar/penguin-front.webp',
	side: '/avatar/penguin-side.webp',
	back: '/avatar/penguin-back.webp'
}

interface Interaction {
	id: string
	label: string
	/** 动作期间依次展示的视角（正/侧/背三视图） */
	views: PenguinView[]
	/** 每个视角停留时长（毫秒），与 views 一一对应 */
	viewDurations: number[]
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
		views: ['front'],
		viewDurations: [3200],
		animate: { y: [0, -26, 0, -14, 0], rotate: [0, -4, 4, -2, 0] },
		duration: 1.1,
		lines: ['咕咕嘎嘎！我是凑企鹅 🐧', '嘎嘎~ 今天也要一起玩吗？', '咕咕！见到你超开心的！']
	},
	{
		id: 'pet',
		label: '摸摸头',
		views: ['front'],
		viewDurations: [3200],
		animate: { scaleY: [1, 0.9, 1.04, 0.94, 1], scaleX: [1, 1.07, 0.97, 1.04, 1], y: [0, 8, -4, 5, 0] },
		duration: 1.2,
		hearts: true,
		lines: ['咕噜咕噜……好舒服~', '咕咕嘎嘎，再摸摸头嘛', '企鹅的毛毛是不是软软的？']
	},
	{
		id: 'blink',
		label: '眨眨眼',
		views: ['front'],
		viewDurations: [3200],
		animate: { scaleY: [1, 0.96, 1, 0.96, 1], rotate: [0, 3, 0, -3, 0] },
		duration: 0.9,
		lines: ['咕？你也在看我吗？', '嘎嘎，被你发现啦', '眨眨眼，发送企鹅电波 ⚡']
	},
	{
		id: 'shake',
		label: '摇摇头',
		views: ['side', 'front', 'side', 'front'],
		viewDurations: [420, 420, 420, 1940],
		animate: { rotate: [0, -6, 6, -6, 6, 0], x: [0, -8, 8, -8, 8, 0] },
		duration: 1.4,
		lines: ['嘎嘎，不行不行~', '咕咕，我都摇成拨浪鼓啦', '才不要呢，企鹅摇头拒绝！']
	},
	{
		id: 'poke',
		label: '戳一下',
		views: ['front', 'back', 'front'],
		viewDurations: [650, 1500, 1050],
		animate: { scaleX: [1, 1.12, 0.9, 1.06, 1], scaleY: [1, 0.86, 1.1, 0.95, 1], rotate: [0, -3, 3, -1, 0] },
		duration: 1.1,
		lines: ['咕！别戳我肚子啦', '嘎！尾巴球都要被戳扁了', '咕咕嘎嘎，再戳我就转过去不理你']
	}
]

const IDLE_LINE = '咕咕嘎嘎，我是凑企鹅，点点我或者摸摸头吧 🐧'
const HEARTS = ['♡', '♥', '♡', '♥', '♡']

export default function AvatarStage() {
	const lineIndexRef = useRef<Record<string, number>>({})
	const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

	const [view, setView] = useState<PenguinView>('front')
	const [bubble, setBubble] = useState<string>(IDLE_LINE)
	const [activeId, setActiveId] = useState<string | null>(null)
	const [action, setAction] = useState<{ item: Interaction; key: number } | null>(null)
	const [showHearts, setShowHearts] = useState(false)
	const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 })

	// 预加载侧/背视图，切换时不闪烁
	useEffect(() => {
		Object.values(VIEWS).forEach(src => {
			const img = new window.Image()
			img.src = src
		})
		return () => timersRef.current.forEach(clearTimeout)
	}, [])

	const trigger = (item: Interaction) => {
		const idx = lineIndexRef.current[item.id] ?? 0
		lineIndexRef.current[item.id] = idx + 1

		timersRef.current.forEach(clearTimeout)
		timersRef.current = []

		setBubble(item.lines[idx % item.lines.length])
		setActiveId(item.id)
		setAction({ item, key: Date.now() })
		setShowHearts(Boolean(item.hearts))

		// 按节奏切换三视图，最后回到正面
		let elapsed = 0
		item.views.forEach((v, i) => {
			timersRef.current.push(setTimeout(() => setView(v), elapsed))
			elapsed += item.viewDurations[i]
		})
		timersRef.current.push(
			setTimeout(() => {
				setView('front')
				setActiveId(null)
				setShowHearts(false)
			}, elapsed)
		)
	}

	const handlePenguinClick = () => {
		const clickPool = [INTERACTIONS[1], INTERACTIONS[0], INTERACTIONS[4]]
		const nextIdx = (lineIndexRef.current.__click ?? 0) % clickPool.length
		lineIndexRef.current.__click = nextIdx + 1
		trigger(clickPool[nextIdx])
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
							className='flex h-full items-center justify-center'
							style={{ transformOrigin: '50% 92%' }}>
							<AnimatePresence mode='wait'>
								<motion.img
									key={view}
									src={VIEWS[view]}
									alt='凑企鹅'
									draggable={false}
									initial={{ opacity: 0, rotateY: 55, scale: 0.96 }}
									animate={{ opacity: 1, rotateY: 0, scale: 1 }}
									exit={{ opacity: 0, rotateY: -55, scale: 0.96 }}
									transition={{ duration: 0.22, ease: 'easeOut' }}
									className='pointer-events-none h-full w-auto object-contain drop-shadow-[0_18px_24px_rgba(80,90,110,0.25)]'
								/>
							</AnimatePresence>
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
			</motion.div>
		</div>
	)
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { BotAvatar, type AvatarAction, type AvatarExpression, type BotAvatarElement } from '@bot-avatar/react'
import { AnimatePresence, motion } from 'motion/react'

interface Interaction {
	id: string
	label: string
	action: AvatarAction
	expression?: AvatarExpression
	lines: string[]
}

const INTERACTIONS: Interaction[] = [
	{
		id: 'greet',
		label: '打招呼',
		action: 'nod',
		expression: 'neutral',
		lines: ['你好呀，欢迎来我的小站~', '今天过得怎么样？', '很高兴见到你！']
	},
	{
		id: 'pet',
		label: '摸摸头',
		action: 'happy',
		expression: 'happy',
		lines: ['嘿嘿，心情瞬间变好了~', '再多摸两下也可以哦', '被夸奖的感觉真好 ✨']
	},
	{
		id: 'blink',
		label: '眨眨眼',
		action: 'blink',
		expression: 'neutral',
		lines: ['盯—— 正在看着你的鼠标呢', '悄悄观察你中…', '被你发现啦']
	},
	{
		id: 'shake',
		label: '摇摇头',
		action: 'shake',
		expression: 'neutral',
		lines: ['才不要呢~', '不行不行，这个可不能答应', '嗯哼，再想想看？']
	},
	{
		id: 'poke',
		label: '戳一下',
		action: 'angry',
		expression: 'angry',
		lines: ['喂，别老戳我脸啦！', '草帽都要被你戳歪了！', '哼，再戳就不理你了']
	}
]

const IDLE_LINE = '嗨，我是 Suni，动动鼠标或点我玩玩吧~'

export default function AvatarStage() {
	const avatarRef = useRef<BotAvatarElement>(null)
	const lineIndexRef = useRef<Record<string, number>>({})
	const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	const [mounted, setMounted] = useState(false)
	const [loaded, setLoaded] = useState(false)
	const [expression, setExpression] = useState<AvatarExpression>('neutral')
	const [bubble, setBubble] = useState<string>(IDLE_LINE)
	const [activeId, setActiveId] = useState<string | null>(null)

	useEffect(() => {
		setMounted(true)
		return () => {
			if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
		}
	}, [])

	const trigger = (item: Interaction) => {
		const idx = lineIndexRef.current[item.id] ?? 0
		lineIndexRef.current[item.id] = idx + 1
		const line = item.lines[idx % item.lines.length]

		setBubble(line)
		setActiveId(item.id)
		if (item.expression) setExpression(item.expression)
		avatarRef.current?.play(item.action)

		if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
		resetTimerRef.current = setTimeout(() => {
			setExpression('neutral')
			setActiveId(null)
		}, 3200)
	}

	const handleAvatarClick = () => {
		const clickPool = [INTERACTIONS[1], INTERACTIONS[0], INTERACTIONS[4]]
		const nextIdx = (lineIndexRef.current.__click ?? 0) % clickPool.length
		lineIndexRef.current.__click = nextIdx + 1
		trigger(clickPool[nextIdx])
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
						className='bg-card/85 relative rounded-full border px-5 py-2 text-sm text-primary shadow-sm backdrop-blur-md'>
						{bubble}
					</motion.div>
				</AnimatePresence>
			</div>

			{/* 居中 2.5D 形象 */}
			<motion.div
				initial={{ opacity: 0, scale: 0.9 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 0.45, ease: 'easeOut' }}
				role='button'
				tabIndex={0}
				aria-label='点击和 Suni 互动'
				onClick={handleAvatarClick}
				onKeyDown={e => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault()
						handleAvatarClick()
					}
				}}
				className='relative flex h-[280px] w-[280px] cursor-pointer items-center justify-center outline-none max-sm:h-[230px] max-sm:w-[230px]'>
				{!loaded && <div className='text-secondary absolute inset-0 flex items-center justify-center text-xs'>加载中…</div>}
				{mounted && (
					<BotAvatar
						ref={avatarRef}
						pack='/avatar/suni.json'
						track='page'
						expression={expression}
						onLoad={() => setLoaded(true)}
						style={{
							width: '100%',
							transition: 'opacity 0.3s ease',
							opacity: loaded ? 1 : 0
						}}
					/>
				)}
			</motion.div>

			{/* 轻量化互动胶囊栏 */}
			<motion.div
				initial={{ opacity: 0, y: 12 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ delay: 0.15, duration: 0.35 }}
				className='bg-card/75 mt-8 flex flex-wrap items-center justify-center gap-1.5 rounded-full border p-1.5 shadow-sm backdrop-blur-md'
				role='group'
				aria-label='与 Suni 互动'>
				{INTERACTIONS.map(item => {
					const active = activeId === item.id
					return (
						<button
							key={item.id}
							type='button'
							onClick={() => trigger(item)}
							className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
								active ? 'bg-brand text-white shadow-xs' : 'text-secondary hover:bg-white/70 hover:text-primary'
							}`}>
							{item.label}
						</button>
					)
				})}
			</motion.div>
		</div>
	)
}

import { useCallback, useEffect, useState } from 'react'
import useSWR from 'swr'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { Heart } from 'lucide-react'
import clsx from 'clsx'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { BLOG_SLUG_KEY } from '@/consts'

type LikeButtonProps = {
	slug?: string
	className?: string
	delay?: number
	effect?: 'particles' | 'ripple'
}

const ENDPOINT = 'https://blog-liker.yysuni1001.workers.dev/api/like'

function LikeBurst() {
	return (
		<span aria-hidden='true' className='pointer-events-none absolute inset-0'>
			<motion.span
				className='absolute inset-0 rounded-full border-2 border-rose-400/70 bg-rose-300/25'
				initial={{ scale: 0.55, opacity: 1 }}
				animate={{ scale: 1.7, opacity: 0 }}
				transition={{ duration: 0.55, ease: 'easeOut' }}
			/>
			{Array.from({ length: 10 }, (_, i) => {
				const dot = i % 2 === 1
				return (
					<span key={i} className='absolute inset-0 grid place-items-center' style={{ transform: `rotate(${i * 36}deg)` }}>
						<motion.span
							className={clsx('rounded-full', dot ? 'size-1.5 bg-orange-300' : 'h-2.5 w-1 bg-rose-400')}
							initial={{ y: -14, scale: 0 }}
							animate={{ y: [-14, dot ? -30 : -36, dot ? -39 : -48], scale: [0, 1, 0], opacity: [1, 1, 0] }}
							transition={{ delay: dot ? 0.1 : 0.04, duration: 0.5, times: [0, 0.36, 1], ease: 'easeOut' }}
						/>
					</span>
				)
			})}
		</span>
	)
}

export default function LikeButton({ slug = 'yysuni', delay, className, effect = 'particles' }: LikeButtonProps) {
	slug = BLOG_SLUG_KEY + slug
	const [clicks, setClicks] = useState(0)
	const liked = clicks > 0
	const ripple = effect === 'ripple'
	const reduceMotion = useReducedMotion()
	const showRipple = ripple && liked && !reduceMotion
	const [show, setShow] = useState(false)
	const [justLiked, setJustLiked] = useState(false)
	const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number }>>([])

	useEffect(() => {
		if (delay === 0) return
		const timer = setTimeout(() => setShow(true), delay ?? 1000)
		return () => clearTimeout(timer)
	}, [delay])

	useEffect(() => {
		if (justLiked) {
			const timer = setTimeout(() => setJustLiked(false), 600)
			return () => clearTimeout(timer)
		}
	}, [justLiked])

	const fetcher = useCallback(async (url: string): Promise<number | null> => {
		const res = await fetch(url, { method: 'GET', cache: 'no-store' })
		if (!res.ok) return null
		const data = await res.json().catch(() => ({}))
		return typeof data?.count === 'number' ? data.count : null
	}, [])

	const { data: fetchedCount, mutate } = useSWR(slug ? `${ENDPOINT}?slug=${encodeURIComponent(slug)}` : null, fetcher, {
		revalidateOnFocus: false,
		dedupingInterval: 1000 * 10
	})

	const handleLike = useCallback(async () => {
		if (!slug) return
		setClicks(value => value + 1)
		if (!ripple) {
			setJustLiked(true)
			const newParticles = Array.from({ length: 6 }, (_, i) => ({
				id: Date.now() + i,
				x: Math.random() * 60 - 30,
				y: Math.random() * 60 - 30
			}))
			setParticles(newParticles)
			setTimeout(() => setParticles([]), 1000)
		}

		try {
			const url = `${ENDPOINT}?slug=${encodeURIComponent(slug)}`
			const res = await fetch(url, { method: 'POST' })
			const data = await res.json().catch(() => ({}))
			if (data.reason == 'rate_limited') toast('谢谢啦😘，今天已经不能再点赞啦💕')
			const value = typeof data?.count === 'number' ? data.count : (fetchedCount ?? 0) + 1
			await mutate(value, { revalidate: false })
		} catch {
			// ignore
		}
	}, [slug, fetchedCount, mutate, ripple])

	const count = typeof fetchedCount === 'number' ? fetchedCount : null

	if (show || delay === 0)
		return (
			<motion.button
				initial={delay === 0 ? false : { opacity: 0, scale: 0.6 }}
				animate={{ opacity: 1, scale: 1 }}
				whileHover={ripple && reduceMotion ? undefined : { scale: ripple ? 1.07 : 1.05 }}
				whileTap={ripple && reduceMotion ? undefined : { scale: ripple ? 0.9 : 0.95 }}
				aria-label='Like this post'
				data-liked={liked}
				onClick={handleLike}
				className={clsx('card heartbeat-container relative overflow-visible rounded-full p-3', className)}>
				{showRipple && <LikeBurst key={clicks} />}
				<AnimatePresence>
					{particles.map(particle => (
						<motion.div
							key={particle.id}
							className='pointer-events-none absolute inset-0 flex items-center justify-center'
							initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
							animate={{
								opacity: [1, 1, 0],
								scale: [0, 1.2, 0.8],
								x: particle.x,
								y: particle.y
							}}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.8, ease: 'easeOut' }}>
							<Heart className='fill-rose-400 text-rose-400' size={12} />
						</motion.div>
					))}
				</AnimatePresence>

				{typeof count === 'number' && (
					<motion.span
						initial={{ scale: 0.4 }}
						animate={{ scale: 1 }}
						className={cn(
							'like-count-badge absolute -top-2 -right-2 min-w-6 rounded-full px-1.5 py-0.5 text-center text-[11px] font-medium tabular-nums shadow-xs',
							liked ? 'bg-rose-400 text-white' : 'bg-slate-400/85 text-white'
						)}>
						{count}
					</motion.span>
				)}
				<motion.div
					key={showRipple ? `pulse-${clicks}` : 'heart'}
					animate={showRipple ? { scale: [0.86, 1.38, 0.94, 1.12, 1], y: [0, -4, 0, -1, 0] } : justLiked ? { scale: [1, 1.4, 1], rotate: [0, -10, 10, 0] } : {}}
					transition={showRipple ? { duration: 0.58, times: [0, 0.25, 0.51, 0.72, 1], ease: 'easeOut' } : { duration: 0.6, ease: 'easeOut' }}>
					<Heart className={clsx(!ripple && 'heartbeat', liked ? 'fill-rose-400 text-rose-400' : 'fill-rose-300/70 text-rose-300')} size={26} />
				</motion.div>
			</motion.button>
		)
}

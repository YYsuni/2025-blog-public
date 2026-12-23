'use client'

import { ANIMATION_DELAY } from '@/consts'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'
import { useSize } from '@/hooks/use-size'
import { usePathname } from 'next/navigation'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'

interface Props {
	className?: string
	order: number
	width: number
	height?: number
	x: number
	y: number
	children: React.ReactNode
}

export default function Card({ children, order, width, height, x, y, className }: Props) {
	const { maxSM, init } = useSize()
	const siteContent = useConfigStore(state => state.siteContent)
	const theme = getActiveThemeId(siteContent)
	const bamboo = theme === 'bamboo-ink'
	const onHome = usePathname() === '/'
	const staged = bamboo && onHome
	const isEmbeddedTheme = bamboo || theme === 'lotus-moonlight'
	const reducedMotion = useReducedMotion()
	let [show, setShow] = useState(false)
	if (maxSM && init) order = 0

	useEffect(() => {
		if (show) return
		if (staged) {
			if (init) setShow(true)
			return
		}
		if (x === 0 && y === 0) return
		const timer = setTimeout(() => setShow(true), reducedMotion ? 0 : order * ANIMATION_DELAY * 1000)
		return () => clearTimeout(timer)
	}, [x, y, show, order, reducedMotion, staged, init])

	if (staged ? init : show)
		return (
			<motion.div
				className={cn('card squircle', className)}
				initial={staged ? false : { opacity: 0, scale: bamboo || reducedMotion ? 1 : 0.6, y: bamboo && !reducedMotion ? 7 : 0, left: x, top: y, width, height }}
				animate={{ opacity: 1, scale: 1, y: 0, left: x, top: y, width, height }}
				transition={bamboo ? { y: { duration: 0.45, ease: 'easeOut' }, opacity: { duration: 0.35 } } : undefined}
				whileHover={isEmbeddedTheme ? undefined : { scale: 1.05 }}
				whileTap={isEmbeddedTheme ? undefined : { scale: 0.95 }}>
				{children}
			</motion.div>
		)

	return null
}

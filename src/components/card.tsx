'use client'

import { ANIMATION_DELAY } from '@/consts'
import { motion } from 'motion/react'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'
import { useSize } from '@/hooks/use-size'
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
	const isEmbeddedTheme = ['bamboo-ink', 'lotus-moonlight'].includes(getActiveThemeId(siteContent))
	let [show, setShow] = useState(false)
	if (maxSM && init) order = 0

	useEffect(() => {
		if (show) return
		if (x === 0 && y === 0) return
		setTimeout(
			() => {
				setShow(true)
			},
			order * ANIMATION_DELAY * 1000
		)
	}, [x, y, show])

	if (show)
		return (
			<motion.div
				className={cn('card squircle', className)}
				initial={{ opacity: 0, scale: 0.6, left: x, top: y, width, height }}
				animate={{ opacity: 1, scale: 1, left: x, top: y, width, height }}
				whileHover={isEmbeddedTheme ? undefined : { scale: 1.05 }}
				whileTap={isEmbeddedTheme ? undefined : { scale: 0.95 }}>
				{children}
			</motion.div>
		)

	return null
}

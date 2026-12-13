'use client'

import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import TopSVG from '@/svgs/top.svg'
import { getActiveThemeId, useConfigStore } from '@/app/(home)/stores/config-store'
import { cn } from '@/lib/utils'
import './scroll-top-button.css'

type ScrollTopButtonProps = {
	className?: string
	delay?: number
}

export function ScrollTopButton({ className, delay }: ScrollTopButtonProps) {
	const bamboo = useConfigStore(state => getActiveThemeId(state.siteContent) === 'bamboo-ink')
	const [show, setShow] = useState(false)
	const [active, setActive] = useState(false)
	useEffect(() => {
		const timer = setTimeout(() => setShow(true), delay || 1000)
		return () => clearTimeout(timer)
	}, [delay])

	useEffect(() => {
		const handleScroll = () => {
			setActive(window.scrollY > 200)
		}
		handleScroll()
		window.addEventListener('scroll', handleScroll, { passive: true })
		return () => window.removeEventListener('scroll', handleScroll)
	}, [])

	if (!show || !active) return null

	const handleClick = () => {
		window.scrollTo({ top: 0, behavior: 'smooth' })
	}

	return (
		<motion.button
			initial={{ opacity: 0, scale: 0.4 }}
			animate={{ opacity: 1, scale: 1 }}
			whileHover={{ scale: 1.05 }}
			whileTap={{ scale: 0.95 }}
			onClick={handleClick}
			type='button'
			aria-label='回到顶部'
			title='回到顶部'
			className={bamboo ? 'ink-scroll-top' : cn('card text-secondary static gap-2 rounded-full p-3 text-sm', className)}>
			{bamboo ? (
				<svg aria-hidden='true' viewBox='0 0 48 48' width='48' height='48' fill='currentColor'>
					<path d='M14 24L24 14L34 24M24 15V34' fill='none' stroke='currentColor' strokeWidth='2.6' strokeLinecap='round' strokeLinejoin='round' />
				</svg>
			) : (
				<TopSVG className='w-7' />
			)}
		</motion.button>
	)
}

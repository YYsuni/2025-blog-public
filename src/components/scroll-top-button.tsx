'use client'

import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpToLine } from 'lucide-react'
import TopSVG from '@/svgs/top.svg'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'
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
			{bamboo ? <ArrowUpToLine aria-hidden='true' size={20} strokeWidth={1.75} /> : <TopSVG className='w-7' />}
		</motion.button>
	)
}

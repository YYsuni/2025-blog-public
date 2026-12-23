'use client'

import './bamboo-home.css'
import './bamboo-opening.css'
import HiCard from '@/app/(home)/hi-card'
import ArtCard from '@/app/(home)/art-card'
import ClockCard from '@/app/(home)/clock-card'
import CalendarCard from '@/app/(home)/calendar-card'
import SocialButtons from '@/app/(home)/social-buttons'
import ShareCard from '@/app/(home)/share-card'
import ArticleCard from '@/app/(home)/article-card'
import WriteButtons from '@/app/(home)/write-buttons'
import LikePosition from './like-position'
import BeianCard from './beian-card'
import { useSize } from '@/hooks/use-size'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'
import dynamic from 'next/dynamic'
import { useEffect, useLayoutEffect, useState } from 'react'

const ConfigDialog = dynamic(() => import('./config-dialog/index'), { ssr: false })

export default function Home() {
	const { maxSM, init } = useSize()
	const { siteContent, configDialogOpen, setConfigDialogOpen } = useConfigStore()
	const [opening, setOpening] = useState(() => getActiveThemeId(siteContent) === 'bamboo-ink')

	useLayoutEffect(() => {
		if (!opening || !init) return
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			setOpening(false)
			return
		}

		const wasInert = document.body.inert
		document.body.inert = true

		// 只等待本次开场的 CSS 动画，排除常驻的动效和其他页面的过渡。
		let active = true
		const frame = requestAnimationFrame(() => {
			const animations = document.getAnimations().filter(a => a instanceof CSSAnimation && a.animationName.startsWith('bamboo-'))
			Promise.allSettled(animations.map(a => a.finished)).then(() => {
				if (active) setOpening(false)
			})
		})
		return () => {
			active = false
			cancelAnimationFrame(frame)
			document.body.inert = wasInert
		}
	}, [init, opening])

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === ',')) {
				e.preventDefault()
				if (!document.body.inert) setConfigDialogOpen(true)
			}
		}

		window.addEventListener('keydown', handleKeyDown)
		return () => {
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [setConfigDialogOpen])

	return (
		<>
			<div data-opening={opening || undefined} className='home-cards max-sm:flex max-sm:flex-col max-sm:items-center max-sm:gap-6 max-sm:pt-28 max-sm:pb-20'>
				<ArtCard />
				<HiCard />
				{!maxSM && <ClockCard />}
				{!maxSM && <CalendarCard />}
				<SocialButtons />
				{!maxSM && <ShareCard />}
				<ArticleCard />
				{!maxSM && <WriteButtons />}
				{init && <LikePosition />}
				<BeianCard />
			</div>

			{configDialogOpen && <ConfigDialog open={configDialogOpen} onClose={() => setConfigDialogOpen(false)} />}
		</>
	)
}

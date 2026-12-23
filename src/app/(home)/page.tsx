'use client'

import './bamboo-home.css'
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
import { useConfigStore } from '@/stores/config-store'
import dynamic from 'next/dynamic'
import { useEffect } from 'react'

const ConfigDialog = dynamic(() => import('./config-dialog/index'), { ssr: false })

export default function Home() {
	const { maxSM } = useSize()
	const { configDialogOpen, setConfigDialogOpen } = useConfigStore()

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === ',')) {
				e.preventDefault()
				setConfigDialogOpen(true)
			}
		}

		window.addEventListener('keydown', handleKeyDown)
		return () => {
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [setConfigDialogOpen])

	return (
		<>
			<div className='home-cards max-sm:flex max-sm:flex-col max-sm:items-center max-sm:gap-6 max-sm:pt-28 max-sm:pb-20'>
				<ArtCard />
				<HiCard />
				{!maxSM && <ClockCard />}
				{!maxSM && <CalendarCard />}
				<SocialButtons />
				{!maxSM && <ShareCard />}
				<ArticleCard />
				{!maxSM && <WriteButtons />}
				<LikePosition />
				<BeianCard />
			</div>

			{configDialogOpen && <ConfigDialog open={configDialogOpen} onClose={() => setConfigDialogOpen(false)} />}
		</>
	)
}

'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import Card from '@/components/card'
import { useCenterStore } from '@/hooks/use-center'
import { CARD_SPACING } from '@/consts'
import MusicSVG from '@/svgs/music.svg'
import PlaySVG from '@/svgs/play.svg'
import cardStyles from '@/config/card-styles.json'
import { Pause } from 'lucide-react'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { useReducedMotion } from 'motion/react'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'
import MusicSparks from './music-sparks'

const track = '/music/ke-shi-wo-zhe-yi-sheng.m4a'

export default function MusicCard() {
	const pathname = usePathname()
	const center = useCenterStore()
	const styles = cardStyles.musicCard
	const hiCardStyles = cardStyles.hiCard
	const clockCardStyles = cardStyles.clockCard
	const calendarCardStyles = cardStyles.calendarCard

	const [isPlaying, setIsPlaying] = useState(false)
	const bamboo = useConfigStore(state => getActiveThemeId(state.siteContent) === 'bamboo-ink')
	const reducedMotion = useReducedMotion()
	const [progress, setProgress] = useState(0)
	const audioRef = useRef<HTMLAudioElement | null>(null)

	const isHomePage = pathname === '/'

	const position = useMemo(() => {
		// If not on home page, always position at bottom-right corner when playing
		if (!isHomePage) {
			return {
				x: center.width - styles.width - 16,
				y: center.height - styles.height - 16
			}
		}

		// Default position on home page
		return {
			x: center.x + CARD_SPACING + hiCardStyles.width / 2 - styles.offset,
			y: center.y - clockCardStyles.offset + CARD_SPACING + calendarCardStyles.height + CARD_SPACING
		}
	}, [isHomePage, center, styles, hiCardStyles, clockCardStyles, calendarCardStyles])

	const { x, y } = position

	useEffect(() => {
		const audio = new Audio()
		audio.preload = 'metadata'
		audio.src = track
		audioRef.current = audio
		audio.onplaying = () => setIsPlaying(true)
		audio.onpause = () => setIsPlaying(false)
		audio.onended = () => setProgress(0)
		audio.ontimeupdate = () => {
			if (audio.duration) setProgress(audio.ended ? 0 : (audio.currentTime / audio.duration) * 100)
		}
		return () => {
			audio.onplaying = audio.onpause = audio.onended = audio.ontimeupdate = null
			audio.pause()
			audio.removeAttribute('src')
			audioRef.current = null
		}
	}, [])

	const togglePlayPause = () => {
		const audio = audioRef.current
		if (!audio) return
		if (!audio.paused) {
			audio.pause()
			return
		}

		void audio.play().catch(console.error)
	}

	// Hide component if not on home page and not playing
	if (!isHomePage && !isPlaying) {
		return null
	}

	return (
		<Card
			order={styles.order}
			width={styles.width}
			height={styles.height}
			x={x}
			y={y}
			className={clsx('home-music flex items-center gap-3', !isHomePage && 'fixed')}>
			<MusicSVG className='h-8 w-8' />

			<div className='min-w-0 flex-1' title='清歌漫漫 · 可是我这一生（民谣叙事版）'>
				<div className='text-secondary truncate text-sm leading-tight italic'>可是我这一生</div>

				<div className='music-progress-track mt-1 h-2 rounded-full bg-white/60'>
					<div className='bg-linear relative h-full rounded-full transition-all duration-300' style={{ width: `${progress}%` }}>
						{bamboo && isPlaying && !reducedMotion && <MusicSparks />}
					</div>
				</div>
			</div>

			<button
				aria-label={isPlaying ? '暂停音乐' : '播放音乐'}
				onClick={togglePlayPause}
				className='music-play-btn flex h-10 w-10 items-center justify-center rounded-full bg-white transition-all hover:opacity-85'>
				{isPlaying ? <Pause className='text-brand h-4 w-4' /> : <PlaySVG className='text-brand ml-1 h-4 w-4' />}
			</button>
		</Card>
	)
}

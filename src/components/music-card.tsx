'use client'

import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import dynamic from 'next/dynamic'
import Card from '@/components/card'
import { useCenterStore } from '@/hooks/use-center'
import { CARD_SPACING } from '@/consts'
import MusicSVG from '@/svgs/music.svg'
import PlaySVG from '@/svgs/play.svg'
import cardStyles from '@/config/card-styles.json'
import { Pause, X, Sailboat } from 'lucide-react'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { useReducedMotion } from 'motion/react'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'
import MusicSparks from './music-sparks'

const track = '/music/ke-shi-wo-zhe-yi-sheng.m4a'
const InkVoyage = dynamic(() => import('./ink-voyage'), { ssr: false })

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
	const [watching, setWatching] = useState(false)
	const exit = useCallback(() => setWatching(false), [])
	const canWatch = bamboo && isHomePage && !reducedMotion
	const showing = canWatch && watching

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
		audio.onended = () => {
			setProgress(0)
			setWatching(false)
		}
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

		if (!audio.currentTime || audio.ended) setWatching(true)
		void audio.play().catch(error => {
			setWatching(false)
			console.error(error)
		})
	}

	// Hide component if not on home page and not playing
	if (!isHomePage && !isPlaying) {
		return null
	}

	return (
		<>
			{showing && <InkVoyage audio={audioRef} onExit={exit} />}
			<Card
				order={styles.order}
				width={styles.width}
				height={styles.height}
				x={x}
				y={y}
				className={clsx('home-music flex items-center gap-3', !isHomePage && 'fixed')}>
				<MusicSVG className='h-8 w-8' />

				<div className='min-w-0 flex-1' title='羽 · 可是我这一生（民谣叙事版）'>
					<div className='text-secondary truncate text-sm leading-tight italic'>可是我这一生</div>

					<div className='music-progress-track relative mt-1 h-2 rounded-full bg-white/60'>
						<div className='bg-linear relative h-full rounded-full transition-all duration-300' style={{ width: `${progress}%` }}>
							{bamboo && isPlaying && !reducedMotion && !showing && <MusicSparks />}
						</div>
						{canWatch && (
							<input
								type='range'
								aria-label='歌曲进度'
								min={0}
								max={100}
								step={0.1}
								value={progress}
								className='absolute inset-x-0 -top-1 h-4 w-full cursor-pointer opacity-0 focus-visible:opacity-100'
								onChange={event => {
									const audio = audioRef.current
									if (!audio?.duration) return
									const value = event.currentTarget.valueAsNumber
									audio.currentTime = (audio.duration * value) / 100
									setProgress(value)
								}}
							/>
						)}
					</div>
				</div>

				<button
					aria-label={isPlaying ? '暂停音乐' : '播放音乐'}
					onClick={togglePlayPause}
					className='music-play-btn flex h-10 w-10 items-center justify-center rounded-full bg-white transition-all hover:opacity-85'>
					{isPlaying ? <Pause className='text-brand h-4 w-4' /> : <PlaySVG className='text-brand ml-1 h-4 w-4' />}
				</button>
				{canWatch && (showing || isPlaying || progress > 0) && (
					<button
						type='button'
						className={clsx('text-brand cursor-pointer p-1', showing && 'voyage-close hidden')}
						aria-label={showing ? '收起画卷' : '展开画卷'}
						title={showing ? '收起画卷，继续听歌' : '展开画卷'}
						onClick={() => setWatching(!watching)}>
						{showing ? <X size={16} /> : <Sailboat size={16} />}
					</button>
				)}
			</Card>
		</>
	)
}

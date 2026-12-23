'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Card from '@/components/card'
import { useCenterStore } from '@/hooks/use-center'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'
import { CARD_SPACING } from '@/consts'
import cardStyles from '@/config/card-styles.json'
import { Colon, SevenSegmentDigit } from '@/components/seven-segment'

export default function ClockCard() {
	const center = useCenterStore()
	const { siteContent } = useConfigStore()
	const [time, setTime] = useState(new Date())
	const styles = cardStyles.clockCard
	const hiCardStyles = cardStyles.hiCard
	const theme = getActiveThemeId(siteContent)
	const showSeconds = siteContent.clockShowSeconds ?? false

	useEffect(() => {
		const interval = showSeconds ? 1000 : 5000
		const timer = setInterval(() => {
			setTime(new Date())
		}, interval)

		return () => clearInterval(timer)
	}, [showSeconds])

	const hours = time.getHours().toString().padStart(2, '0')
	const minutes = time.getMinutes().toString().padStart(2, '0')
	const seconds = time.getSeconds().toString().padStart(2, '0')

	const x = center.x + CARD_SPACING + hiCardStyles.width / 2
	const y = center.y - styles.offset - styles.height

	return (
		<Card order={styles.order} width={styles.width} height={styles.height} x={x} y={y} className='home-clock p-2'>
			<Link href='/clock' title='打开时钟' className='bg-secondary/20 card-rounded flex h-full w-full cursor-pointer items-center justify-center gap-1.5 p-2'>
				{theme === 'bamboo-ink' ? (
					<BambooClock time={time} display={hours + ':' + minutes} seconds={showSeconds ? seconds : undefined} />
				) : theme === 'lotus-moonlight' ? (
					<time className='home-time' dateTime={hours + ':' + minutes + (showSeconds ? ':' + seconds : '')}>
						{hours}:{minutes}
						{showSeconds && <small>:{seconds}</small>}
					</time>
				) : (
					<>
						<SevenSegmentDigit value={parseInt(hours[0])} />
						<SevenSegmentDigit value={parseInt(hours[1])} />
						<Colon />
						<SevenSegmentDigit value={parseInt(minutes[0])} />
						<SevenSegmentDigit value={parseInt(minutes[1])} />
						{showSeconds && (
							<>
								<Colon />
								<SevenSegmentDigit value={parseInt(seconds[0])} />
								<SevenSegmentDigit value={parseInt(seconds[1])} />
							</>
						)}
					</>
				)}
			</Link>
		</Card>
	)
}

const branches = '子丑寅卯辰巳午未申酉戌亥'
const ticks = Array.from({ length: 60 }, (_, index) => {
	const major = index % 5 === 0
	return (
		<line
			key={index}
			transform={`rotate(${index * 6})`}
			y1='-46'
			y2={major ? -40 : -44}
			stroke={major ? 'var(--clock-gold)' : 'currentColor'}
			strokeWidth={major ? 1.8 : 1}
			opacity={major ? 1 : 0.52}
		/>
	)
})

function BambooClock({ time, display, seconds }: { time: Date; display: string; seconds?: string }) {
	const hour = time.getHours()
	const minute = time.getMinutes() + (seconds ? time.getSeconds() / 60 : 0)
	const branch = branches[Math.floor((hour + 1) / 2) % 12]
	return (
		<>
			<svg aria-hidden='true' width='94' height='94' viewBox='-50 -50 100 100' strokeLinecap='round'>
				<defs>
					<linearGradient id='jade-dial' x2='0.8' y2='1'>
						<stop stopColor='#649a84' />
						<stop offset='0.6' stopColor='#407864' />
						<stop offset='1' stopColor='#305f53' />
					</linearGradient>
				</defs>
				<circle r='49' stroke='#f2e1b4' fill='url(#jade-dial)' />
				{ticks}
				<g stroke='currentColor'>
					<line y1='4' y2='-23' strokeWidth='4' transform={`rotate(${hour * 30 + minute / 2})`} />
					<line y1='5' y2='-35' strokeWidth='2.4' transform={`rotate(${minute * 6})`} />
				</g>
				{seconds && <line y1='9' y2='-38' stroke='var(--clock-gold)' transform={`rotate(${time.getSeconds() * 6})`} />}
				<circle r='3.2' fill='var(--clock-gold)' />
			</svg>
			<time className='home-time' dateTime={seconds ? display + ':' + seconds : display}>
				{display}
				{seconds && <small>:{seconds}</small>}
				<span>{branch}时</span>
			</time>
		</>
	)
}

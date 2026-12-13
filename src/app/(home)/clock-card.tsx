'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/card'
import { useCenterStore } from '@/hooks/use-center'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'
import { useLayoutEditStore } from './stores/layout-edit-store'
import { CARD_SPACING } from '@/consts'
import { HomeDraggableLayer } from './home-draggable-layer'
import { Colon, SevenSegmentDigit } from '@/components/seven-segment'

export default function ClockCard() {
	const router = useRouter()
	const center = useCenterStore()
	const { cardStyles, siteContent } = useConfigStore()
	const editing = useLayoutEditStore(state => state.editing)
	const [time, setTime] = useState(new Date())
	const styles = cardStyles.clockCard
	const hiCardStyles = cardStyles.hiCard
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

	const x = styles.offsetX !== null ? center.x + styles.offsetX : center.x + CARD_SPACING + hiCardStyles.width / 2
	const y = styles.offsetY !== null ? center.y + styles.offsetY : center.y - styles.offset - styles.height

	return (
		<HomeDraggableLayer cardKey='clockCard' x={x} y={y} width={styles.width} height={styles.height}>
			<Card order={styles.order} width={styles.width} height={styles.height} x={x} y={y} className='home-clock p-2'>
				<div
					onClick={() => {
						if (!editing) {
							router.push('/clock')
						}
					}}
					className='bg-secondary/20 card-rounded flex h-full w-full cursor-pointer items-center justify-center gap-1.5 p-2'>
					{['bamboo-ink', 'lotus-moonlight'].includes(getActiveThemeId(siteContent)) ? (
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
				</div>
			</Card>
		</HomeDraggableLayer>
	)
}

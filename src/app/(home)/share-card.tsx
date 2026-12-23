'use client'

import { useEffect, useState } from 'react'
import Card from '@/components/card'
import { useCenterStore } from '@/hooks/use-center'
import { CARD_SPACING } from '@/consts'
import shareList from '@/app/share/list.json'
import Link from 'next/link'
import cardStyles from '@/config/card-styles.json'

type ShareItem = {
	name: string
	url: string
	logo: string
	description: string
	tags: string[]
	stars: number
}

export default function ShareCard() {
	const center = useCenterStore()
	const [randomItem, setRandomItem] = useState<ShareItem | null>(null)
	const styles = cardStyles.shareCard
	const hiCardStyles = cardStyles.hiCard
	const socialButtonsStyles = cardStyles.socialButtons

	useEffect(() => {
		const randomIndex = Math.floor(Math.random() * shareList.length)
		setRandomItem(shareList[randomIndex])
	}, [])

	if (!randomItem) {
		return null
	}

	const x = center.x + hiCardStyles.width / 2 - socialButtonsStyles.width
	const y = center.y + hiCardStyles.height / 2 + CARD_SPACING + socialButtonsStyles.height + CARD_SPACING

	return (
		<Card className='home-share' order={styles.order} width={styles.width} height={styles.height} x={x} y={y}>
			<h2 className='text-secondary text-sm'>随机推荐</h2>

			<Link href='/share' className='mt-2 block space-y-2'>
				<div className='flex items-center'>
					<div className='relative mr-3 h-12 w-12 shrink-0 overflow-hidden rounded-xl'>
						<img src={randomItem.logo} alt={randomItem.name} className='h-full w-full object-contain' />
					</div>
					<h3 className='text-sm font-medium'>{randomItem.name}</h3>
				</div>

				<p className='text-secondary line-clamp-3 text-xs'>{randomItem.description}</p>
			</Link>
		</Card>
	)
}

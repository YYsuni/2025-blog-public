import { useCenterStore } from '@/hooks/use-center'
import Card from '@/components/card'
import { getActiveThemeId, getAvatarUrl, useConfigStore } from '@/stores/config-store'
import BambooPortrait from './bamboo-portrait'
import cardStyles from '@/config/card-styles.json'
import Link from 'next/link'

function getGreeting(hour: number) {
	if (hour >= 6 && hour < 12) {
		return 'Good Morning'
	} else if (hour >= 12 && hour < 18) {
		return 'Good Afternoon'
	} else if (hour >= 18 && hour < 22) {
		return 'Good Evening'
	} else {
		return 'Good Night'
	}
}

export default function HiCard() {
	const center = useCenterStore()
	const { siteContent } = useConfigStore()
	const bamboo = getActiveThemeId(siteContent) === 'bamboo-ink'
	const greeting = getGreeting(new Date().getHours())
	const styles = cardStyles.hiCard
	const username = siteContent.meta.username || 'Suni'

	const x = center.x - styles.width / 2
	const y = center.y - styles.height / 2

	const profile = (
		<>
			<Link href='/avatar' className='hi-card-avatar-frame relative mx-auto inline-block'>
				<img
					src={getAvatarUrl(siteContent)}
					alt='avatar'
					className='hi-card-avatar mx-auto rounded-full object-cover'
					style={{ width: 120, height: 120, boxShadow: ' 0 16px 32px -5px #E2D9CE' }}
				/>
			</Link>
			<h1 className='font-averia mt-3 text-2xl'>
				{greeting} <br /> I'm <span className='text-linear text-[32px]'>{username}</span> , Nice to <br /> meet you!
			</h1>
		</>
	)

	return (
		<Card
			order={styles.order}
			width={styles.width}
			height={styles.height}
			x={x}
			y={y}
			className='home-profile relative text-center max-sm:static max-sm:translate-0'>
			{bamboo ? <BambooPortrait>{profile}</BambooPortrait> : profile}
		</Card>
	)
}

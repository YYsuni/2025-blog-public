import Card from '@/components/card'
import { useCenterStore } from '@/hooks/use-center'
import { useConfigStore } from '@/stores/config-store'
import { CARD_SPACING } from '@/consts'
import Link from 'next/link'
import cardStyles from '@/config/card-styles.json'

export default function ArtCard() {
	const center = useCenterStore()
	const { siteContent } = useConfigStore()
	const styles = cardStyles.artCard
	const hiCardStyles = cardStyles.hiCard

	const x = center.x - styles.width / 2
	const y = center.y - hiCardStyles.height / 2 - styles.height - CARD_SPACING

	const artImages = siteContent.artImages ?? []
	const currentId = siteContent.currentArtImageId
	const currentArt = (currentId ? artImages.find(item => item.id === currentId) : undefined) ?? artImages[0]
	const artUrl = currentArt?.url || '/images/art/cat.png'

	return (
		<Card className='home-art p-2 max-sm:static max-sm:translate-0' order={styles.order} width={styles.width} height={styles.height} x={x} y={y}>
			<Link href='/pictures' aria-label='打开相册' className='block h-full rounded-[inherit] focus-visible:outline-offset-[-4px]'>
				<img src={artUrl} alt='wall art' className='art-card-img h-full w-full rounded-[32px] object-cover' />
			</Link>
		</Card>
	)
}

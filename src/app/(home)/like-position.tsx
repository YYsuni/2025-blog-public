import LikeButton from '@/components/like-button'
import { ANIMATION_DELAY, CARD_SPACING } from '@/consts'
import { motion } from 'motion/react'
import { useCenterStore } from '@/hooks/use-center'
import cardStyles from '@/config/card-styles.json'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'

export default function LikePosition() {
	const center = useCenterStore()
	const bamboo = useConfigStore(state => getActiveThemeId(state.siteContent) === 'bamboo-ink')
	const hiCardStyles = cardStyles.hiCard
	const socialButtonsStyles = cardStyles.socialButtons
	const musicCardStyles = cardStyles.musicCard
	const shareCardStyles = cardStyles.shareCard

	const x = center.x + hiCardStyles.width / 2 - socialButtonsStyles.width + shareCardStyles.width + CARD_SPACING
	const y = center.y + hiCardStyles.height / 2 + CARD_SPACING + socialButtonsStyles.height + CARD_SPACING + musicCardStyles.height + CARD_SPACING

	return (
		<motion.div className='absolute max-sm:static' initial={{ left: x, top: y }} animate={{ left: x, top: y }}>
			<LikeButton effect='ripple' className='home-like' delay={bamboo ? 0 : cardStyles.shareCard.order * ANIMATION_DELAY * 1000} />
		</motion.div>
	)
}

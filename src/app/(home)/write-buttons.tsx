import { ANIMATION_DELAY, CARD_SPACING } from '@/consts'
import { Feather } from 'lucide-react'
import PenSVG from '@/svgs/pen.svg'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'
import { useCenterStore } from '@/hooks/use-center'
import { useRouter } from 'next/navigation'
import { useSize } from '@/hooks/use-size'
import DotsSVG from '@/svgs/dots.svg'
import cardStyles from '@/config/card-styles.json'

export default function WriteButton() {
	const center = useCenterStore()
	const { setConfigDialogOpen, siteContent } = useConfigStore()
	const bamboo = getActiveThemeId(siteContent) === 'bamboo-ink'
	const { maxSM } = useSize()
	const router = useRouter()
	const styles = cardStyles.writeButtons
	const hiCardStyles = cardStyles.hiCard
	const clockCardStyles = cardStyles.clockCard

	const [show, setShow] = useState(false)

	useEffect(() => {
		setTimeout(() => setShow(true), styles.order * ANIMATION_DELAY * 1000)
	}, [styles.order])

	if (maxSM) return null

	if (!show) return null

	const x = center.x + CARD_SPACING + hiCardStyles.width / 2
	const y = center.y - clockCardStyles.offset - styles.height - CARD_SPACING / 2 - clockCardStyles.height

	return (
		<motion.div initial={{ left: x, top: y }} animate={{ left: x, top: y }} className='absolute flex items-center gap-4'>
			<motion.button
				onClick={() => router.push('/write')}
				initial={{ opacity: 0, scale: 0.6 }}
				animate={{ opacity: 1, scale: 1 }}
				whileHover={{ scale: 1.05 }}
				whileTap={{ scale: 0.95 }}
				style={{ boxShadow: 'inset 0 0 12px rgba(255, 255, 255, 0.4)' }}
				className='home-write brand-btn whitespace-nowrap'>
				{bamboo ? <Feather size={17} strokeWidth={1.65} aria-hidden /> : <PenSVG />}
				<span>写文章</span>
			</motion.button>
			<motion.button
				initial={{ opacity: 0, scale: 0.6 }}
				animate={{ opacity: 1, scale: 1 }}
				whileHover={{ scale: 1.05 }}
				whileTap={{ scale: 0.95 }}
				onClick={() => setConfigDialogOpen(true)}
				aria-label='打开站点设置'
				className='home-settings p-2'>
				<DotsSVG className='h-6 w-6' />
			</motion.button>
		</motion.div>
	)
}

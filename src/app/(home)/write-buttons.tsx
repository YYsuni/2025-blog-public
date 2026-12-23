import { ANIMATION_DELAY, CARD_SPACING } from '@/consts'
import { Pen } from 'lucide-react'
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
	const { maxSM, init } = useSize()
	const router = useRouter()
	const styles = cardStyles.writeButtons
	const hiCardStyles = cardStyles.hiCard
	const clockCardStyles = cardStyles.clockCard

	const [show, setShow] = useState(false)

	useEffect(() => {
		if (bamboo) return
		const timer = setTimeout(() => setShow(true), styles.order * ANIMATION_DELAY * 1000)
		return () => clearTimeout(timer)
	}, [styles.order, bamboo])

	if (maxSM) return null

	if (bamboo ? !init : !show) return null

	const x = center.x + CARD_SPACING + hiCardStyles.width / 2
	const y = center.y - clockCardStyles.offset - styles.height - CARD_SPACING / 2 - clockCardStyles.height
	const buttonMotion = {
		initial: bamboo ? (false as const) : { opacity: 0, scale: 0.6 },
		animate: { opacity: 1, scale: 1 },
		whileHover: bamboo ? undefined : { scale: 1.05 },
		whileTap: bamboo ? undefined : { scale: 0.95 }
	}

	return (
		<motion.div initial={{ left: x, top: y }} animate={{ left: x, top: y }} className='home-actions absolute flex items-center gap-4'>
			<motion.button
				onClick={() => router.push('/write')}
				{...buttonMotion}
				style={bamboo ? undefined : { boxShadow: 'inset 0 0 12px rgba(255, 255, 255, 0.4)' }}
				className={bamboo ? 'home-write' : 'home-write brand-btn whitespace-nowrap'}>
				{bamboo ? <Pen size={16} strokeWidth={1.65} aria-hidden /> : <PenSVG />}
				<span>写文章</span>
			</motion.button>
			<motion.button {...buttonMotion} onClick={() => setConfigDialogOpen(true)} aria-label='打开站点设置' className='home-settings p-2'>
				<DotsSVG className='h-6 w-6' />
			</motion.button>
		</motion.div>
	)
}

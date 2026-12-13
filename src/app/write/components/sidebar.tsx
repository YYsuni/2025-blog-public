import { ChevronDown } from 'lucide-react'
import { motion } from 'motion/react'
import { CoverSection } from './sections/cover-section'
import { MetaSection } from './sections/meta-section'
import { ImagesSection } from './sections/images-section'
import { AttachmentsSection } from './sections/attachments-section'
import { ANIMATION_DELAY, INIT_DELAY } from '@/consts'

const sections = [
	{ title: '封面', Section: CoverSection },
	{ title: '文章设置', Section: MetaSection },
	{ title: '图片', Section: ImagesSection },
	{ title: '附件', Section: AttachmentsSection }
]

export function WriteSidebar() {
	return (
		<div className='w-[320px] space-y-6'>
			{sections.map(({ title, Section }, index) => (
				<motion.details
					key={title}
					open={Section === CoverSection}
					initial={{ opacity: 0, scale: 0.96 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={{ delay: INIT_DELAY + ANIMATION_DELAY * index }}
					className='card group/sidebar relative p-0'>
					<summary className='flex cursor-pointer list-none items-center justify-between rounded-full px-5 py-4 text-sm font-medium select-none [&::-webkit-details-marker]:hidden'>
						{title}
						<ChevronDown aria-hidden size={16} className='text-secondary transition-transform group-open/sidebar:rotate-180' />
					</summary>
					<div className='px-5 pb-5'>
						<Section />
					</div>
				</motion.details>
			))}
		</div>
	)
}

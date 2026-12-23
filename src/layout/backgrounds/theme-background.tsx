'use client'

import dynamic from 'next/dynamic'
import type { ThemeId } from '@/config/themes'

const BlurredBubblesBackground = dynamic(() => import('./blurred-bubbles'), { ssr: false })
const LotusMoonlight = dynamic(() => import('./lotus-moonlight'), { ssr: false })
const MonochromeGridCanvas = dynamic(() => import('./monochrome-grid-canvas'), { ssr: false })

interface ThemeBackgroundProps {
	themeId: ThemeId
	bubbleColors?: string[]
	regenerateKey?: number
}

export function ThemeBackground({ themeId, bubbleColors, regenerateKey = 0 }: ThemeBackgroundProps) {
	if (themeId === 'lotus-moonlight') {
		return <LotusMoonlight />
	}

	if (themeId === 'monochrome-grid') {
		return <MonochromeGridCanvas />
	}

	if (themeId === 'bamboo-ink') {
		return <div aria-hidden='true' className='bamboo-landscape pointer-events-none fixed inset-0 z-0 overflow-hidden' />
	}

	// glass-sky & glass-spring
	return <BlurredBubblesBackground colors={bubbleColors} regenerateKey={regenerateKey} />
}

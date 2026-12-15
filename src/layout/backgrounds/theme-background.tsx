'use client'

import dynamic from 'next/dynamic'
import type { ThemeId } from '@/config/themes'

const BlurredBubblesBackground = dynamic(() => import('./blurred-bubbles'), { ssr: false })
const LotusMoonlight = dynamic(() => import('./lotus-moonlight'), { ssr: false })
const MonochromeGridCanvas = dynamic(() => import('./monochrome-grid-canvas'), { ssr: false })
const BambooInkCanvas = dynamic(() => import('./bamboo-ink-canvas'), { ssr: false })
const SakuraSkyCanvas = dynamic(() => import('./sakura-sky-canvas'), { ssr: false })
const PenguinIceCanvas = dynamic(() => import('./penguin-ice-canvas'), { ssr: false })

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
		return <BambooInkCanvas />
	}

	if (themeId === 'sakura-sky') {
		return <SakuraSkyCanvas />
	}

	if (themeId === 'penguin-ice') {
		return <PenguinIceCanvas />
	}

	// glass-sky & glass-spring
	return <BlurredBubblesBackground colors={bubbleColors} regenerateKey={regenerateKey} />
}

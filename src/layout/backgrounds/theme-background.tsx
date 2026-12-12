'use client'

import dynamic from 'next/dynamic'
import type { ThemeId } from '@/config/themes'

const BlurredBubblesBackground = dynamic(() => import('./blurred-bubbles'), { ssr: false })
const SciFi3DCanvas = dynamic(() => import('./scifi-3d-canvas'), { ssr: false })
const MonochromeGridCanvas = dynamic(() => import('./monochrome-grid-canvas'), { ssr: false })
const BambooInkCanvas = dynamic(() => import('./bamboo-ink-canvas'), { ssr: false })

interface ThemeBackgroundProps {
	themeId: ThemeId
	bubbleColors?: string[]
	regenerateKey?: number
}

export function ThemeBackground({ themeId, bubbleColors, regenerateKey = 0 }: ThemeBackgroundProps) {
	if (themeId === 'cyber-nexus') {
		return <SciFi3DCanvas />
	}

	if (themeId === 'monochrome-grid') {
		return <MonochromeGridCanvas />
	}

	if (themeId === 'bamboo-ink') {
		return <BambooInkCanvas />
	}

	// glass-sky & glass-spring
	return <BlurredBubblesBackground colors={bubbleColors} regenerateKey={regenerateKey} />
}

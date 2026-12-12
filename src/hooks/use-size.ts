'use client'

import { useEffect } from 'react'
import { create } from 'zustand'

type SizeState = {
	init: boolean
	maxXL: boolean
	maxLG: boolean
	maxMD: boolean
	maxSM: boolean
	maxXS: boolean
	recalc: () => void
}

const initState = {
	init: false,
	maxXL: false,
	maxLG: false,
	maxMD: false,
	maxSM: false,
	maxXS: false
}

const computeSize = (): Omit<SizeState, 'recalc'> => {
	if (typeof window !== 'undefined') {
		const width = window.innerWidth

		return {
			init: true,
			maxXL: width < 1280,
			maxLG: width < 1024,
			maxMD: width < 768,
			maxSM: width < 640,
			maxXS: width < 360
		}
	}

	return initState
}

export const useSizeStore = create<SizeState>((set, get) => ({
	...initState,
	recalc: () => {
		const next = computeSize()
		const curr = get()
		if (
			curr.init === next.init &&
			curr.maxXL === next.maxXL &&
			curr.maxLG === next.maxLG &&
			curr.maxMD === next.maxMD &&
			curr.maxSM === next.maxSM &&
			curr.maxXS === next.maxXS
		) {
			return
		}
		set(next)
	}
}))

export function useSizeInit() {
	useEffect(() => {
		let rafId = 0
		const update = () => {
			if (rafId) return
			rafId = window.requestAnimationFrame(() => {
				rafId = 0
				useSizeStore.getState().recalc()
			})
		}
		useSizeStore.getState().recalc()
		window.addEventListener('resize', update, { passive: true })
		return () => {
			if (rafId) window.cancelAnimationFrame(rafId)
			window.removeEventListener('resize', update)
		}
	}, [])
}

export const useSize = useSizeStore

'use client'

import { RefObject, useEffect } from 'react'

type FocusLevel = 'active' | 'near' | 'far'

const NEAR_FEATHER_PX = 220
const HOVER_REST_MS = 240

function getBandDistance(rect: DOMRect, bandTop: number, bandBottom: number): number {
	if (rect.bottom >= bandTop && rect.top <= bandBottom) return 0
	if (rect.bottom < bandTop) return bandTop - rect.bottom
	return rect.top - bandBottom
}

function getReadingBand(container: HTMLElement): [number, number] {
	const vh = window.innerHeight
	const scrollY = window.scrollY
	const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh)

	const halfBand = Math.max(150, vh * 0.22)
	let center = vh * 0.42

	// Near the top of the article: keep the opening half of the viewport cleanly focused
	if (scrollY < 200) {
		const topRect = container.getBoundingClientRect()
		const topCenter = Math.min(center, Math.max(120, topRect.top + halfBand * 0.65))
		const t = scrollY / 200
		center = topCenter + (center - topCenter) * t
	}

	// Near the bottom of the article: shift the band downward so concluding paragraphs stay crisp
	const remaining = maxScroll - scrollY
	if (remaining < 240) {
		const t = 1 - Math.max(0, remaining) / 240
		center = center + (vh * 0.68 - center) * t
	}

	return [center - halfBand, center + halfBand]
}

export function useReadingFocus(containerRef: RefObject<HTMLElement | null>, enabled: boolean, contentKey: unknown) {
	useEffect(() => {
		const container = containerRef.current
		if (!container) return

		const clearAll = () => {
			for (const child of Array.from(container.children)) {
				if (child instanceof HTMLElement) {
					delete child.dataset.focus
				}
			}
		}

		if (!enabled) {
			clearAll()
			return
		}

		let rafId = 0
		let restTimer: number | null = null
		let hoveredBlock: HTMLElement | null = null

		const getDirectBlock = (target: EventTarget | null): HTMLElement | null => {
			if (!(target instanceof Node)) return null
			let node: Node | null = target
			while (node && node.parentNode !== container) {
				node = node.parentNode
			}
			return node instanceof HTMLElement ? node : null
		}

		const update = () => {
			const blocks = Array.from(container.children).filter(
				(el): el is HTMLElement => el instanceof HTMLElement && el.offsetHeight > 0
			)

			const maxScroll = document.documentElement.scrollHeight - window.innerHeight
			if (blocks.length <= 3 || maxScroll <= 100) {
				clearAll()
				return
			}

			const [bandTop, bandBottom] = getReadingBand(container)
			const hoveredIdx = hoveredBlock ? blocks.indexOf(hoveredBlock) : -1

			for (let i = 0; i < blocks.length; i++) {
				const dist = getBandDistance(blocks[i].getBoundingClientRect(), bandTop, bandBottom)
				let level: FocusLevel = 'far'

				if (dist === 0) {
					level = 'active'
				} else if (dist <= NEAR_FEATHER_PX) {
					level = 'near'
				}

				// Calm pointer-rest softly lifts the rested block and its immediate neighbors
				if (hoveredIdx !== -1) {
					const delta = Math.abs(i - hoveredIdx)
					if (delta === 0) {
						level = 'active'
					} else if (delta === 1 && level === 'far') {
						level = 'near'
					}
				}

				if (blocks[i].dataset.focus !== level) {
					blocks[i].dataset.focus = level
				}
			}
		}

		const scheduleUpdate = () => {
			if (rafId) return
			rafId = window.requestAnimationFrame(() => {
				rafId = 0
				update()
			})
		}

		const clearRestTimer = () => {
			if (restTimer) {
				window.clearTimeout(restTimer)
				restTimer = null
			}
		}

		const onScroll = () => {
			clearRestTimer()
			if (hoveredBlock) {
				hoveredBlock = null
			}
			scheduleUpdate()
		}

		// True pointer-rest detection: while mouse is moving back and forth, nothing flickers.
		// Only once the cursor genuinely settles on a block does focus calmly shift.
		const onPointerMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return
			const block = getDirectBlock(e.target)
			clearRestTimer()

			// Ignore inter-paragraph margin gaps so crossing whitespace never causes flicker
			if (!block || block === hoveredBlock) return

			restTimer = window.setTimeout(() => {
				restTimer = null
				hoveredBlock = block
				scheduleUpdate()
			}, HOVER_REST_MS)
		}

		const onPointerLeave = () => {
			clearRestTimer()
			if (hoveredBlock) {
				hoveredBlock = null
				scheduleUpdate()
			}
		}

		update()
		const settleTimer = window.setTimeout(update, 240)

		const ro = new ResizeObserver(scheduleUpdate)
		ro.observe(container)

		container.addEventListener('pointermove', onPointerMove, { passive: true })
		container.addEventListener('pointerleave', onPointerLeave)
		window.addEventListener('scroll', onScroll, { passive: true })
		window.addEventListener('resize', scheduleUpdate, { passive: true })

		return () => {
			if (rafId) window.cancelAnimationFrame(rafId)
			clearRestTimer()
			window.clearTimeout(settleTimer)
			ro.disconnect()
			container.removeEventListener('pointermove', onPointerMove)
			container.removeEventListener('pointerleave', onPointerLeave)
			window.removeEventListener('scroll', onScroll)
			window.removeEventListener('resize', scheduleUpdate)
			clearAll()
		}
	}, [containerRef, enabled, contentKey])
}

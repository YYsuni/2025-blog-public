import { useEffect, useRef } from 'react'

export default function MusicSparks() {
	const ref = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const ctx = ref.current?.getContext('2d')
		if (!ctx) return
		ctx.setTransform(2, 0, 0, 2, 0, 0)
		let frame = 0
		let last = 0
		const draw = (now: number) => {
			frame = requestAnimationFrame(draw)
			if (now - last < 33) return
			last = now
			ctx.clearRect(0, 0, 32, 28)
			for (let i = 0; i < 5; i++) {
				const t = (now / 1450 + i / 5) % 1
				const x = 16 + t * (9 * Math.sin(i * 2.4) + 3 * Math.sin(t * 5 + i))
				const y = 24 - t * (17 + (i % 3) * 2.5)
				ctx.globalAlpha = (1 - t) * 0.9
				ctx.fillStyle = i % 2 ? '#c79943' : '#469c76'
				ctx.beginPath()
				ctx.arc(x, y, 1.5 - t * 0.9, 0, Math.PI * 2)
				ctx.fill()
			}
		}
		frame = requestAnimationFrame(draw)
		return () => cancelAnimationFrame(frame)
	}, [])

	return (
		<canvas
			ref={ref}
			aria-hidden='true'
			width={64}
			height={56}
			className='pointer-events-none absolute right-0 bottom-1/2 h-7 w-8 translate-x-1/2 translate-y-1'
		/>
	)
}

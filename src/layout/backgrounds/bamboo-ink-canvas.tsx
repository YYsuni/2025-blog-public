'use client'

import { useEffect, useRef } from 'react'

interface GroveCulm {
	xRatio: number
	width: number
	segHeight: number
	hue: 'celadon' | 'jade' | 'mist'
	alpha: number
	bendFactor: number
	phaseOffset: number
}

// 12 bamboo culms forming a serene grove ("竹子不是个体，群竹一心")
// Center area stays ultra-whisper-faint for clean reading; edges carry richer depth.
const GROVE_CULMS: GroveCulm[] = [
	{ xRatio: 0.03, width: 20, segHeight: 118, hue: 'jade', alpha: 0.48, bendFactor: 1.0, phaseOffset: 0.0 },
	{ xRatio: 0.075, width: 9, segHeight: 102, hue: 'celadon', alpha: 0.14, bendFactor: 0.85, phaseOffset: 0.15 },
	{ xRatio: 0.125, width: 11, segHeight: 112, hue: 'mist', alpha: 0.1, bendFactor: 0.9, phaseOffset: 0.28 },
	{ xRatio: 0.19, width: 7.5, segHeight: 96, hue: 'celadon', alpha: 0.065, bendFactor: 0.75, phaseOffset: 0.42 },
	{ xRatio: 0.28, width: 8, segHeight: 108, hue: 'mist', alpha: 0.04, bendFactor: 0.7, phaseOffset: 0.6 },
	{ xRatio: 0.42, width: 7, segHeight: 100, hue: 'mist', alpha: 0.03, bendFactor: 0.65, phaseOffset: 0.85 },
	{ xRatio: 0.58, width: 7.5, segHeight: 105, hue: 'mist', alpha: 0.03, bendFactor: 0.65, phaseOffset: 1.1 },
	{ xRatio: 0.72, width: 8, segHeight: 104, hue: 'mist', alpha: 0.045, bendFactor: 0.72, phaseOffset: 1.35 },
	{ xRatio: 0.82, width: 9, segHeight: 98, hue: 'celadon', alpha: 0.08, bendFactor: 0.85, phaseOffset: 1.55 },
	{ xRatio: 0.885, width: 10, segHeight: 110, hue: 'celadon', alpha: 0.13, bendFactor: 0.95, phaseOffset: 1.72 },
	{ xRatio: 0.935, width: 17, segHeight: 122, hue: 'jade', alpha: 0.48, bendFactor: 1.05, phaseOffset: 1.88 },
	{ xRatio: 0.978, width: 9.5, segHeight: 106, hue: 'celadon', alpha: 0.16, bendFactor: 0.9, phaseOffset: 2.02 }
]

interface InkLeaf {
	tOnBranch: number // 0..1 along drooping branch
	angle: number // radians
	length: number
	width: number
	inkTone: number // 0.12 (淡墨) to 0.72 (焦浓墨)
}

interface DroopingBranch {
	startXRatio: number
	startY: number
	ctrlXOffset: number
	ctrlYOffset: number
	endXOffset: number
	endYOffset: number
	alpha: number
	leaves: InkLeaf[]
}

// Graceful drooping ink-wash bamboo branches from top-right (inspired by classic sumi-e)
const DROOPING_BRANCHES: DroopingBranch[] = [
	{
		startXRatio: 0.92,
		startY: -10,
		ctrlXOffset: -115,
		ctrlYOffset: 110,
		endXOffset: -230,
		endYOffset: 240,
		alpha: 0.32,
		leaves: [
			{ tOnBranch: 0.24, angle: 2.85, length: 68, width: 8.5, inkTone: 0.52 },
			{ tOnBranch: 0.34, angle: 2.55, length: 58, width: 7.5, inkTone: 0.24 },
			{ tOnBranch: 0.48, angle: 2.32, length: 74, width: 9, inkTone: 0.42 },
			{ tOnBranch: 0.62, angle: 2.68, length: 62, width: 8, inkTone: 0.18 },
			{ tOnBranch: 0.78, angle: 2.22, length: 66, width: 8.5, inkTone: 0.48 },
			{ tOnBranch: 0.94, angle: 2.48, length: 54, width: 7, inkTone: 0.28 }
		]
	},
	{
		startXRatio: 0.965,
		startY: -10,
		ctrlXOffset: -55,
		ctrlYOffset: 175,
		endXOffset: -125,
		endYOffset: 370,
		alpha: 0.26,
		leaves: [
			{ tOnBranch: 0.2, angle: 2.42, length: 60, width: 8, inkTone: 0.36 },
			{ tOnBranch: 0.36, angle: 1.92, length: 72, width: 9, inkTone: 0.56 },
			{ tOnBranch: 0.5, angle: 2.38, length: 56, width: 7.5, inkTone: 0.16 },
			{ tOnBranch: 0.66, angle: 1.82, length: 68, width: 8.5, inkTone: 0.44 },
			{ tOnBranch: 0.82, angle: 2.25, length: 62, width: 8, inkTone: 0.22 },
			{ tOnBranch: 0.96, angle: 1.72, length: 58, width: 7.5, inkTone: 0.54 }
		]
	},
	{
		startXRatio: 0.86,
		startY: -10,
		ctrlXOffset: -90,
		ctrlYOffset: 65,
		endXOffset: -185,
		endYOffset: 135,
		alpha: 0.18,
		leaves: [
			{ tOnBranch: 0.32, angle: 2.95, length: 64, width: 8, inkTone: 0.34 },
			{ tOnBranch: 0.58, angle: 2.65, length: 58, width: 7.5, inkTone: 0.16 },
			{ tOnBranch: 0.86, angle: 2.82, length: 52, width: 6.5, inkTone: 0.28 }
		]
	}
]

const HUE_RGB: Record<GroveCulm['hue'], [number, number, number]> = {
	jade: [33, 66, 52],
	celadon: [66, 103, 88],
	mist: [95, 123, 104]
}

// Local coordinates, angle and length of brush strokes along a forked twig.
const SPRAY = [
	[21, -21, 1.13, 65],
	[36, -35, 0.59, 76],
	[45, -56, -2.02, 46],
	[60, -75, -1.36, 62],
	[73, -87, -0.28, 70],
	[96, -103, -0.81, 49],
	[66, -48, 1.54, 72],
	[81, -52, 0.85, 84],
	[99, -54, -0.64, 60],
	[115, -54, 1.08, 57],
	[115, -54, 0.45, 81],
	[139, -52, -0.35, 57],
	[156, -48, 0.18, 73]
] as const

const evalQuad = (p0: number, p1: number, p2: number, t: number) => {
	const mt = 1 - t
	return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2
}

// Draw one culm with double-line bamboo nodes & unified gentle wind bend
const drawCulm = (ctx: CanvasRenderingContext2D, culm: GroveCulm, width: number, height: number) => {
	const [r, g, b] = HUE_RGB[culm.hue]
	const baseX = width * culm.xRatio
	const scale = Math.min(1, width / 800)
	const lean = Math.cos(culm.phaseOffset * 16) * Math.min(width * 0.065, 96)
	const totalBend = Math.sin(culm.phaseOffset * 5) * 12 * culm.bendFactor * scale

	const segCount = Math.ceil((height + 80) / culm.segHeight)
	let currX = baseX
	let currY = height + 20

	for (let s = 1; s <= segCount; s++) {
		const p = s / segCount
		const nextY = currY - culm.segHeight
		// Bamboo bends gracefully more toward the upper crown (quadratic bend curve)
		const nextX = baseX + lean * p + totalBend * p * p
		// Work in the segment's local coordinates so pigment, end caps and nodes stay aligned.
		const dx = nextX - currX
		const length = Math.hypot(dx, culm.segHeight)
		ctx.save()
		ctx.translate(nextX, nextY)
		ctx.rotate(Math.atan2(dx, culm.segHeight))
		const w = culm.width * Math.max(0.6, scale) * (1 - p * 0.25)

		// Watercolor translucent culm fill (soft lighter core, richer edges — like hollow water-storing bamboo!)
		const grad = ctx.createLinearGradient(-w * 0.6, 0, w * 0.6, 0)
		grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${culm.alpha * 0.85})`)
		grad.addColorStop(0.45, `rgba(${r + 24}, ${g + 26}, ${b + 18}, ${culm.alpha * 0.38})`)
		grad.addColorStop(1, `rgba(${r - 12}, ${g - 8}, ${b + 6}, ${culm.alpha * 0.92})`)

		ctx.strokeStyle = grad
		ctx.lineWidth = w
		ctx.lineCap = 'butt'
		ctx.beginPath()
		ctx.moveTo(0, length - 1.5)
		ctx.lineTo(0, 1.5)
		ctx.stroke()

		// Delicate double-line bamboo node (双线竹节)

		ctx.strokeStyle = `rgba(${Math.max(0, r - 28)}, ${Math.max(0, g - 28)}, ${Math.max(0, b - 20)}, ${culm.alpha * 1.45})`
		ctx.lineWidth = 1.15
		ctx.beginPath()
		ctx.moveTo(-w * 0.62, -1.6)
		ctx.quadraticCurveTo(0, -2.5, w * 0.62, -1.6)
		ctx.moveTo(-w * 0.58, 1.5)
		ctx.quadraticCurveTo(0, 0.7, w * 0.58, 1.5)
		ctx.stroke()
		ctx.restore()

		// Anchor sprays to moving nodes. Alternate the side and reach of each twig.
		if (culm.alpha >= 0.1 && s % 3 === (culm.xRatio < 0.5 ? 2 : 1) && nextY > -40) {
			const phase = s * 2.3 + culm.phaseOffset * 7
			const direction = culm.xRatio < 0.5 ? 1 : -1
			const reach = Math.max(0.52, scale) * (0.88 + 0.24 * Math.sin(phase))
			ctx.save()
			ctx.translate(nextX, nextY)
			ctx.scale(direction * reach, reach)
			ctx.rotate(Math.sin(phase) * 0.46)
			ctx.strokeStyle = 'rgba(31,57,45,' + culm.alpha + ')'
			ctx.lineWidth = 1.6
			ctx.beginPath()
			ctx.moveTo(0, 0)
			ctx.quadraticCurveTo(63, -72, 156, -48)
			ctx.moveTo(35.73, -34.56)
			ctx.quadraticCurveTo(50, -78, 96, -103)
			ctx.stroke()
			for (const [x, y, angle, len] of SPRAY) {
				drawSumiLeaf(ctx, x, y, angle, len, len * 0.17, culm.alpha * (1.1 + 0.38 * Math.sin(x)))
			}
			ctx.restore()
		}
		currX = nextX
		currY = nextY
	}
}

// Sumi-e brush leaf with 5-tone ink-wash gradient (墨分五色)
const drawSumiLeaf = (ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, len: number, w: number, tone: number) => {
	ctx.save()
	ctx.translate(x, y)
	ctx.rotate(angle)
	const grad = ctx.createLinearGradient(0, 0, len, 0)
	grad.addColorStop(0, `rgba(26, 36, 31, ${tone * 0.92})`)
	grad.addColorStop(0.55, `rgba(34, 48, 41, ${tone * 0.68})`)
	grad.addColorStop(1, `rgba(48, 66, 56, ${tone * 0.25})`)
	ctx.fillStyle = grad
	ctx.beginPath()
	ctx.moveTo(0, 0)
	ctx.bezierCurveTo(len * 0.26, -w * 1.18, len * 0.65, -w * 0.63, len, w * 0.65)
	ctx.quadraticCurveTo(len * 0.32, w * 0.35, 0, 0)
	ctx.fill()
	ctx.restore()
}

const drawDroopingBranches = (ctx: CanvasRenderingContext2D, width: number) => {
	for (const br of DROOPING_BRANCHES) {
		const x0 = width * br.startXRatio
		const y0 = br.startY
		const x1 = x0 + br.ctrlXOffset
		const y1 = y0 + br.ctrlYOffset
		const x2 = x0 + br.endXOffset
		const y2 = y0 + br.endYOffset

		// Slender flexible bamboo twig
		ctx.strokeStyle = `rgba(30, 42, 36, ${br.alpha})`
		ctx.lineWidth = 1.1
		ctx.beginPath()
		ctx.moveTo(x0, y0)
		ctx.quadraticCurveTo(x1, y1, x2, y2)
		ctx.stroke()

		for (const leaf of br.leaves) {
			const lx = evalQuad(x0, x1, x2, leaf.tOnBranch)
			const ly = evalQuad(y0, y1, y2, leaf.tOnBranch)
			drawSumiLeaf(ctx, lx, ly, leaf.angle, leaf.length, leaf.width, leaf.inkTone * 0.72)
		}
	}
}

// Rasterize once per size. Only the narrow foreground layers move.
function prepare(canvas: HTMLCanvasElement, width: number, height: number) {
	const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
	canvas.width = Math.ceil(width * dpr)
	canvas.height = Math.ceil(height * dpr)
	canvas.style.width = width + 'px'
	canvas.style.height = height + 'px'
	const ctx = canvas.getContext('2d')
	ctx?.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
	return ctx
}

export default function BambooInkCanvas() {
	const grove = useRef<HTMLDivElement>(null)
	useEffect(() => {
		const root = grove.current
		if (!root) return
		const [far, left, right, canopy] = root.querySelectorAll('canvas')
		const paint = () => {
			const width = root.clientWidth
			const height = root.clientHeight
			if (!width || !height) return
			// Include the outermost stem's lean, the longest spray and a margin for sway.
			const edge = Math.min(width, Math.ceil(width * 0.13 + Math.min(96, width * 0.065) + 310 * Math.max(0.52, Math.min(1, width / 800))))
			const distant = prepare(far, width, height)
			const west = prepare(left, edge, height)
			const east = prepare(right, edge, height)
			east?.translate(edge - width, 0)
			for (const culm of GROVE_CULMS) {
				const ctx = culm.alpha < 0.1 ? distant : culm.xRatio < 0.5 ? west : east
				if (ctx) drawCulm(ctx, culm, width, height)
			}
			const scale = Math.min(1, width / 870)
			const span = Math.ceil(width * 0.14 + 320 * scale)
			const branches = prepare(canopy, span, Math.ceil(440 * scale))
			if (branches) {
				branches.translate(span - width * scale, 0)
				branches.scale(scale, scale)
				drawDroopingBranches(branches, width)
			}
		}
		paint()
		let frame = 0
		const resize = () => {
			cancelAnimationFrame(frame)
			frame = requestAnimationFrame(paint)
		}
		window.addEventListener('resize', resize)
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener('resize', resize)
		}
	}, [])

	return (
		<div aria-hidden='true' className='pointer-events-none fixed inset-0 z-0 overflow-hidden'>
			{/* Authentic Xuan-paper matte fiber grain & gentle vignette */}
			<div
				className='absolute inset-0'
				style={{
					backgroundImage:
						'linear-gradient(to top, rgba(136,196,168,0.11), transparent 45%), radial-gradient(ellipse at 44% 33%, #fffdf2 0%, #f1f0e4 46%, #c3d1c4 100%)'
				}}
			/>
			{/* Static washes stay off the animation loop. */}
			<svg className='absolute bottom-0 h-[42%] w-full' viewBox='0 0 1200 320' preserveAspectRatio='none'>
				<defs>
					<linearGradient id='ridge-wash' x2='0' y2='1'>
						<stop stopColor='#436454' stopOpacity='.29' />
						<stop offset='.78' stopColor='#a5b8a4' stopOpacity='0' />
					</linearGradient>
					<filter id='ridge-edge' x='-5%' y='-10%' width='110%' height='120%'>
						<feTurbulence baseFrequency='.012 .036' numOctaves='4' result='grain' />
						<feDisplacementMap in='SourceGraphic' in2='grain' scale='46' xChannelSelector='R' yChannelSelector='G' />
					</filter>
				</defs>
				<g fill='url(#ridge-wash)' filter='url(#ridge-edge)'>
					<path d='M-40 94 L42 65 95 88 172 34 218 72 250 68 367 133 454 118 566 159 765 113 805 121 954 40 1014 75 1102 31 1240 104V320H-40Z' />
					<path d='M-40 72 Q48 103 128 162 L195 140 326 210 451 184 620 247 823 172 902 194 1045 109 1081 135 1240 61V360H-40Z' />
				</g>
			</svg>
			{/* Subtle SVG paper-fiber noise texture overlay */}
			<svg className='absolute inset-0 h-full w-full opacity-[0.095]' aria-hidden='true'>
				<filter id='xuan-paper-grain'>
					<feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch' />
					<feColorMatrix type='saturate' values='0' />
				</filter>
				<rect width='100%' height='100%' filter='url(#xuan-paper-grain)' />
			</svg>
			<div ref={grove} className='absolute inset-0'>
				<canvas className='absolute top-0 left-0' />
				<canvas className='bamboo-edge absolute top-0 left-0' />
				<canvas className='bamboo-edge absolute top-0 right-0' style={{ animationDelay: '-1.6s' }} />
				<canvas className='bamboo-canopy absolute top-0 right-0' />
			</div>
		</div>
	)
}

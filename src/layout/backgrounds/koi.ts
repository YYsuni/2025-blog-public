const widths = [0, 5, 7.2, 8, 8, 7.4, 6.2, 5, 3.8, 2.6, 2, 1.9]
const colors = [
	['#fff4dc', '#ed694a', '#273540'],
	['#ffbd62', '#ea6239', '#fff0b4'],
	['#cfede6', '#33485b', '#eb7154']
]

// Local coordinates follow the spine from nose to tail. The wave reaches the fins last.
function drawKoi(ctx: CanvasRenderingContext2D, phase: number, index: number) {
	const [base, patch, fleck] = colors[index % colors.length]
	const spine = widths.map((_, i) => Math.sin(phase - i * 0.43) * i * i * 0.074)
	const body = new Path2D()
	for (const side of [1, -1]) {
		for (let j = 0; j < widths.length; j++) {
			const i = side === 1 ? j : widths.length - 1 - j
			body.lineTo(-i * 4.5, spine[i] + side * widths[i])
		}
	}
	body.closePath()
	ctx.save()
	ctx.translate(-3, 7)
	ctx.fillStyle = '#03182070'
	ctx.fill(body)
	ctx.restore()

	ctx.fillStyle = base + 'da'
	for (const side of [1, -1]) {
		ctx.save()
		ctx.translate(-14, spine[3])
		ctx.scale(1, side)
		ctx.rotate(0.16 * Math.sin(phase))
		ctx.fill(new Path2D('M0 4 Q-4 17 -16 16 Q-14 9 -7 4Z'))
		ctx.restore()
	}
	ctx.save()
	ctx.translate(-49, spine[11])
	ctx.rotate(Math.atan2(spine[9] - spine[11], 9))
	ctx.fill(new Path2D('M2 0 Q-5 -5 -22 -11 Q-18 -4 -9 0 Q-18 4 -22 11 Q-5 5 2 0'))
	ctx.restore()

	ctx.save()
	ctx.fillStyle = base
	ctx.fill(body)
	ctx.clip(body)
	for (const i of [2, 4, 5, 8, 9]) {
		ctx.fillStyle = (index + i) % 4 === 0 ? fleck : patch
		ctx.beginPath()
		ctx.ellipse(-4.5 * i, spine[i] + Math.sin(i * index + i) * 4, i === 9 ? 3 : 6, 4.5, i, 0, Math.PI * 2)
		ctx.fill()
	}
	ctx.strokeStyle = '#ffffff68'
	ctx.lineWidth = 1.4
	ctx.beginPath()
	spine.forEach((y, i) => ctx.lineTo(-i * 4.5, y - 1))
	ctx.stroke()
	ctx.fillStyle = '#142632'
	for (const side of [1, -1]) {
		ctx.beginPath()
		ctx.arc(-6, side * 4, 1.15, 0, Math.PI * 2)
		ctx.fill()
	}
	ctx.restore()
}

export function swim(ctx: CanvasRenderingContext2D, time: number, w: number, h: number) {
	const mobile = w < 640
	const perBank = mobile ? 2 : 4
	for (let i = 0; i < perBank * 2; i++) {
		const bank = i % 2 ? -1 : 1
		// Keep a gap between neighbours even after several laps.
		const offset = Math.floor(i / 2) * (2 * Math.PI / perBank)
		const t = time * (0.14 + bank * 0.016) + offset + bank + 0.13 * Math.sin(time * 0.4 + i)
		const radius = Math.min(w * 0.14, 195)
		const x = (bank === 1 ? 0 : w) + bank * radius * (1.22 + Math.cos(t) + 0.12 * Math.sin(3 * t))
		const y = h * (0.5 + 0.39 * Math.sin(t + 0.34 * Math.sin(i)))
		const dx = bank * radius * (-Math.sin(t) + 0.36 * Math.cos(3 * t))
		const dy = h * 0.39 * Math.cos(t + 0.34 * Math.sin(i))
		const scale = (mobile ? 0.78 : 1.16) * (1 + 0.23 * Math.sin(i * 4))
		ctx.save()
		ctx.translate(x, y)
		ctx.rotate(Math.atan2(dy, dx))
		ctx.scale(scale, scale)
		drawKoi(ctx, time * 3.6 + i, i)
		ctx.restore()
	}
}

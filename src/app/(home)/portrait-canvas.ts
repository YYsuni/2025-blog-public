type Brush = CanvasRenderingContext2D

// 每片叶子的着生点 (x, y)、倾角（度）、长度、宽度和墨色浓度。叶尖随风偏移，叶根始终贴着枝条。
const leaves = [
	[3, 54, 98, 72, 12, 0.48],
	[4, 52, 65, 53, 9, 0.74],
	[13, 40, -115, 48, 11, 0.8],
	[15, 39, 22, 65, 12, 0.5],
	[22, 33, 75, 64, 11, 0.92],
	[35, 24, -77, 44, 9, 0.75],
	[42, 20, -50, 48, 8, 0.97],
	[46, 18, 51, 67, 10, 0.92],
	[62, 12, 12, 63, 9, 0.65],
	[70, 10, -23, 58, 8, 0.81],
	[80, 8, 33, 37, 6, 0.49]
] as const

function blade(ctx: Brush, length: number, width: number, bend: number) {
	ctx.scale(length, width)
	const ink = ctx.createLinearGradient(0, -0.4, 0.7, 0.45)
	ink.addColorStop(0, '#123e32')
	ink.addColorStop(0.55, '#337c60')
	ink.addColorStop(1, '#95b591')
	ctx.fillStyle = ink
	ctx.beginPath()
	ctx.moveTo(0, 0)
	ctx.bezierCurveTo(0.3, -0.92, 0.64, -0.55 + bend * 0.4, 1, bend)
	ctx.bezierCurveTo(0.61, 0.03 + bend * 0.4, 0.45, 0.62, 0, 0)
	ctx.fill()
	ctx.beginPath()
	ctx.moveTo(0, 0)
	ctx.quadraticCurveTo(0.54, -0.38, 1, bend)
	ctx.lineTo(0.44, -0.08 + bend * 0.18)
	ctx.fillStyle = '#f8d7808c'
	ctx.fill()
}

let stem: Path2D
let twig: Path2D
function preparePaths() {
	// Path2D 只在浏览器中可用，首次绘制时再构造，后续帧复用。
	stem ??= new Path2D('M-17 95Q-4 26 71 9L102 4L71 10Q-2 28 -14 96Z')
	twig ??= new Path2D('M271 305Q350 281 374 187Q352 286 270 308Z M338 255Q332 237 339 218Q335 238 340 252Z M298 296Q285 287 264 287Q281 285 301 294Z')
}

function blossom(ctx: Brush, x: number, y: number, size: number) {
	ctx.save()
	ctx.translate(x, y)
	ctx.rotate(x)
	ctx.scale(size, size)
	const silk = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
	silk.addColorStop(0, '#d5a655')
	silk.addColorStop(0.46, '#fff2cc')
	silk.addColorStop(1, '#fffef9')
	ctx.fillStyle = silk
	ctx.strokeStyle = '#bd944b99'
	ctx.lineWidth = 0.04
	for (let i = 0; i < 5; i++) {
		ctx.rotate((Math.PI * 2) / 5)
		ctx.beginPath()
		ctx.ellipse(0, -0.53, 0.4, 0.55, i * 0.03, 0, Math.PI * 2)
		ctx.fill()
		ctx.stroke()
	}
	ctx.fillStyle = '#b88023'
	for (let i = 0; i < 9; i++) {
		ctx.rotate(2.4)
		ctx.beginPath()
		ctx.arc(0.1 + i * 0.029, 0, 0.047, 0, Math.PI * 2)
		ctx.fill()
	}
	ctx.restore()
}

function drawBranches(ctx: Brush, time: number, breeze: number) {
	ctx.fillStyle = '#385937'
	ctx.fill(stem)
	for (const [x, y, angle, length, width, alpha] of leaves) {
		const flutter = Math.sin(time * 1.4 + x * 0.09)
		ctx.save()
		ctx.translate(x, y)
		ctx.rotate((angle * Math.PI) / 180 + breeze * 0.105 + flutter * 0.04)
		ctx.globalAlpha *= alpha
		blade(ctx, length, width, 0.45 + Math.cos(x) * 0.55 + flutter * 0.28 + breeze * 0.42)
		ctx.restore()
	}

	ctx.save()
	ctx.translate(271, 305)
	ctx.rotate(0.024 * breeze)
	ctx.translate(-271, -305)
	ctx.fillStyle = '#615334'
	ctx.fill(twig)
	for (const [x, y, angle, length] of [
		[309, 289, 2.97, 42],
		[327, 269, -1.96, 41],
		[351, 245, -0.55, 33],
		[361, 221, -1.83, 46]
	]) {
		ctx.save()
		ctx.translate(x, y)
		ctx.rotate(angle)
		blade(ctx, length, 9, 0.44 + breeze * 0.35)
		ctx.restore()
	}
	blossom(ctx, 339, 220, 6)
	blossom(ctx, 369, 202, 8)
	blossom(ctx, 358, 238, 13)
	blossom(ctx, 337, 258, 8)
	blossom(ctx, 320, 281, 15)
	blossom(ctx, 296, 295, 7)
	blossom(ctx, 268, 287, 5)
	ctx.restore()
}

function drawHalo(ctx: Brush, time: number, wind: number, age: number) {
	ctx.translate(179, 87)
	// 手机端卡面变窄，头像仍是正圆。抵消整个画布的横向压缩，让金线贴合头像。
	ctx.scale(ctx.canvas.height / 350 / (ctx.canvas.width / 422), 1)
	ctx.rotate(0.16 * wind + Math.sin(time * 0.55) * 0.09)
	ctx.strokeStyle = '#bd934890'
	ctx.lineWidth = 0.85
	for (const start of [-1.88, 1.26]) {
		ctx.beginPath()
		ctx.arc(0, 0, 72, start, start + 1.88)
		ctx.stroke()
	}
	const burst = Math.min(age / 1.45, 1)
	for (let i = 0; i < 24; i++) {
		const angle = i * 2.4 + time * 0.13 + burst * 0.45
		const r = i % 6 === 0 ? 78 : 72 + burst * (14 + (i % 7) * 6)
		ctx.globalAlpha = (1 - burst) * 0.92
		if (i % 6 === 0) ctx.globalAlpha = 0.6 + 0.35 * Math.sin(time * 1.6 + i)
		else if (burst === 1) continue
		ctx.fillStyle = '#c4953c'
		ctx.beginPath()
		ctx.arc(Math.cos(angle) * r, Math.sin(angle) * r * (i % 6 === 0 ? 1 : 1 - 0.32 * burst), i % 6 === 0 ? 1.75 : 1, 0, Math.PI * 2)
		ctx.fill()
	}
}

// 以 358 × 286 的卡片内框为坐标系，四周各留 32 个单位供竹叶和梅枝越界。
// time 为动画时间，age 为上次互动后的秒数。未互动时 age 为 Infinity，仅保留自然风。
export function paintPortrait(ctx: Brush, time: number, wind: number, age: number) {
	preparePaths()
	const { width, height } = ctx.canvas
	if (!width || !height) return
	ctx.clearRect(0, 0, width, height)
	ctx.save()
	ctx.scale(width / 422, height / 350)
	ctx.translate(32, 32)
	const gust = age < 3 ? Math.exp(-age * 2.2) * Math.sin(age * 8) : 0
	const breeze = wind + gust + 0.27 * Math.sin(time * 0.94)
	ctx.save()
	ctx.translate(-5, -4)
	ctx.scale(1.035, 1.03)
	// 同一姿态先画偏移的淡影，再画枝叶。阴影随风移动，光环不继承枝叶的缩放。
	ctx.save()
	ctx.translate(1 + breeze, 4)
	ctx.globalAlpha = 0.065
	drawBranches(ctx, time, breeze)
	ctx.restore()
	drawBranches(ctx, time, breeze)
	ctx.restore()
	drawHalo(ctx, time, wind, age)
	ctx.restore()
}

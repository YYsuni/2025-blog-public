import type { Scene } from './score'

type Context = CanvasRenderingContext2D
const { sin, cos, PI } = Math

// Fixed seeds keep the same brush strokes on pause, resize and seek.
export function seed(i: number) {
	const n = sin(i * 12.9898 + 1.73) * 43758.545
	return n - Math.floor(n)
}
export function glow(c: Context, x: number, y: number, r: number, color: string) {
	const g = c.createRadialGradient(x, y, 0, x, y, r)
	g.addColorStop(0, color)
	g.addColorStop(1, color.slice(0, 7) + '00')
	c.fillStyle = g
	c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

function ridge(c: Context, w: number, h: number, level: number, s: Scene) {
	const { t, solitude, dawn, dark } = s
	const horizon = h * 0.58
	const ink = c.createLinearGradient(0, horizon - h * 0.36, 0, horizon + 5)
	ink.addColorStop(0, dark > 0.95 ? '#254348' : '#285859')
	ink.addColorStop(0.72, '#568581')
	ink.addColorStop(1, '#bbcec1')
	c.fillStyle = ink
	c.globalAlpha = (0.32 + level * 0.12) * (1 - solitude) * (1 - 0.72 * dawn)
	c.beginPath()
	c.moveTo(0, horizon)
	for (let x = 0; x <= w + 3; x += 3) {
		const u = x / w
		const p = 8 * u + level * 13 + 0.08 * sin(t * 0.12 + level)
		const crags = 0.2 * sin(p * 2) + 0.08 * cos(p * 5) + 0.04 * sin(p * 13) + 0.017 * cos(p * 33) + 0.012 * seed(x)
		const height = (0.42 - level * 0.085 + crags) * Math.pow(Math.abs(2 * u - 1), 0.85)
		c.lineTo(x, horizon - h * Math.max(0.002, height))
	}
	c.lineTo(w, horizon)
	c.fill()
	// Narrow washes between the ridges leave the peaks clear above the mist.
	c.save()
	c.globalAlpha *= 0.44
	c.scale(1, 0.085)
	for (let i = 0; i < 5; i++) {
		const x = w * (i * 0.24 + 0.065 * sin(t * 0.09 + i + level))
		const y = horizon - h * (0.14 - level * 0.04 + 0.032 * sin(i * 3))
		glow(c, x, y / 0.085, w * 0.23, '#fffcedcd')
	}
	c.restore()
}

function flock(c: Context, w: number, h: number, s: Scene) {
	const { t, dark, solitude, dawn } = s
	if (solitude === 1 || dark === 1) return
	c.save()
	const flight = (t - 186) * 0.056
	for (let i = 0; i < 13; i++) {
		const returning = i >= 6
		const scale = returning ? 0.7 + seed(i) * 1.7 : 0.45 + 0.58 * seed(i)
		const u = returning ? flight - (i - 6) * 0.042 : (t * 0.021 + 0.62 + i * 0.019) % 1
		const height = returning ? 0.56 - 0.35 * u + 0.04 * sin(i) : 0.35 + 0.055 * sin(t * 0.23) + seed(i) * 0.07
		const wing = sin(4 * t + i) * 5
		c.save()
		c.globalAlpha = (1 - solitude) * (1 - dark) * (returning ? dawn : 0.65)
		c.translate(w * u, h * height)
		c.scale(scale, scale)
		c.rotate(-0.14 + 0.1 * sin(t + i))
		c.fillStyle = returning ? '#fffdf2' : '#304c46'
		c.strokeStyle = '#314944'
		c.lineWidth = 0.7
		c.beginPath()
		c.moveTo(-11, -wing)
		c.quadraticCurveTo(-6, -3, 0, 1)
		c.quadraticCurveTo(5, -4, 11, -wing)
		c.quadraticCurveTo(4, -1, 1, 3)
		c.lineTo(-3, 4)
		c.quadraticCurveTo(-3, 0, -11, -wing)
		c.fill()
		c.stroke()
		c.restore()
	}
	c.restore()
}

// Shared swell for the boat and the crest just beneath the hull.
export function swell(x: number, h: number, layer: number, { wavePhase, storm }: Scene) {
	const phase = x * 0.009 + wavePhase + layer * 3
	return (3 + storm * h * 0.057) * (sin(phase) + 0.35 * cos(phase * 2.7))
}

function sunlight(c: Context, w: number, h: number, x: number, r: number, s: Scene) {
	if (!s.sunrise) return
	const horizon = h * 0.58
	c.save()
	c.globalAlpha = s.sunrise * 0.54
	const gold = c.createLinearGradient(0, horizon, 0, h)
	gold.addColorStop(0, '#fff9d1')
	gold.addColorStop(0.42, '#ffcd76aa')
	gold.addColorStop(1, '#ffcc6700')
	c.fillStyle = gold
	c.beginPath()
	c.moveTo(x - r * 0.26, horizon)
	c.lineTo(x + r * 0.26, horizon)
	c.lineTo(x + r * 2, h)
	c.lineTo(x - r * 2, h)
	c.fill()
	// Stagger the glints so the path of light breaks up toward the viewer.
	for (let i = 0; i < 110; i++) {
		const depth = seed(i + 624)
		const span = r * (0.35 + depth * 2.3)
		const shimmer = sin(i * 4 + s.t * (1 + depth))
		c.globalAlpha = s.sunrise * (0.48 + 0.38 * shimmer) * (1 - depth * 0.62)
		c.fillStyle = i % 3 ? '#fffddd' : '#ffbc63'
		c.beginPath()
		c.ellipse(x + span * (seed(i + 82) - 0.5), horizon + depth * (h - horizon) + shimmer * 2, 2 + span * seed(i) * 0.29, 0.6 + depth, 0, 0, 2 * PI)
		c.fill()
	}
	c.restore()
}
export function landscape(c: Context, w: number, h: number, s: Scene) {
	const { t, dusk, dark, storm, dawn, solitude, winter } = s
	const horizon = h * 0.58
	function wash(top: string, mid: string, bottom: string, alpha: number) {
		if (!alpha) return
		c.globalAlpha = alpha
		const gradient = c.createLinearGradient(0, 0, 0, h)
		gradient.addColorStop(0, top)
		gradient.addColorStop(0.58, mid)
		gradient.addColorStop(1, bottom)
		c.fillStyle = gradient
		c.fillRect(0, 0, w, h)
	}
	wash('#ddeae1', '#fffbee', '#679c96', 1)
	wash('#deb198', '#ffe6b9', '#816f64', dusk)
	wash('#dae3e6', '#fffefa', '#9caeb3', winter)
	wash('#122735', '#64848a', '#0c2b36', dark)
	wash('#e3e9e5', '#fffdf6', '#d2dfdb', solitude)
	wash('#f0bf95', '#fff3c9', '#578383', dawn)
	// Change the framing while the sky is completely veiled.
	const sunX = w * (t < 168 ? 0.76 : 0.58)
	const sunY = horizon - h * (t < 168 ? 0.24 : 0.21 * s.sunrise - 0.065)
	const r = Math.min(w, h) * (0.04 + 0.027 * dawn)
	c.save()
	c.beginPath()
	c.rect(0, 0, w, horizon)
	c.clip()
	c.globalAlpha = (1 - dark) * (1 - solitude)
	glow(c, sunX, sunY, r * 4, '#fff2bbbd')
	c.fillStyle = '#fff9d9'
	c.beginPath()
	c.arc(sunX, sunY, r, 0, 2 * PI)
	c.fill()
	c.restore()
	for (let i = 0; i < 3; i++) ridge(c, w, h, i, s)

	flock(c, w, h, s)

	for (let i = 0; i < 11; i++) {
		c.globalAlpha = (0.045 + i * 0.009 + storm * 0.2) * (1 - 0.86 * solitude)
		c.fillStyle = '#174e54'
		c.beginPath()
		const y = horizon + h * i * 0.041
		for (let x = 0; x <= w + 6; x += 6) {
			c.lineTo(x, y + swell(x, h, i, s))
		}
		if (storm) {
			c.strokeStyle = '#d3efdf'
			c.lineWidth = 1.7 * storm
			c.stroke()
		}
		c.lineTo(w, h)
		c.lineTo(0, h)
		c.fill()
	}
	c.fillStyle = '#ffffea'
	for (let i = 0; i < 480; i++) {
		const depth = seed(i)
		const x = w * seed(i + 532) + 12 * sin(t + depth * 30)
		const y = horizon + h * 0.42 * depth + 2 * cos(t * 1.4 + i)
		c.globalAlpha = (0.08 + 0.18 * seed(i + 73)) * (0.65 + 0.35 * sin(t * 2 + i))
		c.fillRect(x, y, 3 + seed(i + 87) * 32 * depth, 1)
	}
	c.fillStyle = '#fff1b9'
	for (let i = 0; i < 160; i++) {
		const depth = seed(i + 47)
		c.globalAlpha = (0.1 + 0.6 * dawn + 0.2 * dusk) * (1 - dark) * (1 - solitude) * (0.7 + 0.3 * sin(i + 3 * t))
		c.fillRect(sunX + (seed(i) - 0.5) * r * (1 + depth * 4) + sin(i + t) * 7, horizon + h * 0.42 * depth, 4 + seed(i + 1) * 26, 1.4)
	}
	sunlight(c, w, h, sunX, r, s)
	c.globalAlpha = 1
}

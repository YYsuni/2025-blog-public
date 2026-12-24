import { glow, seed } from './landscape'
import { ease, type Scene } from './score'

type Context = CanvasRenderingContext2D
const { sin, cos, PI } = Math

// Follow the ferry lantern into the boat, then echo that arc after the storm.
export function carryFlame(c: Context, w: number, h: number, s: Scene, x: number, y: number) {
	const returning = s.t > 150
	const progress = returning ? (s.t - 170) / 7 : (s.t - 5) / 5
	if (progress < 0 || progress > 1.25) return
	const sourceX = returning ? w * 0.17 : w * (302 / 1440 - 0.38 * ease(s.t, 3, 19))
	const sourceY = h * (returning ? 0.57 : 0.762 - 97 / 860)
	c.save()
	for (let i = 18; i >= 0; i--) {
		const u = progress - i * 0.011
		if (u < 0 || u > 1) continue
		const k = ease(u, 0, 1)
		const px = sourceX + (x - sourceX) * k + sin(u * PI * 2) * w * 0.04
		const py = sourceY + (y - sourceY) * k - h * 0.22 * sin(u * PI) + sin(u * PI * 4) * h * 0.023
		c.globalAlpha = (1 - i / 19) * (0.75 + 0.25 * sin(19 * u))
		if (!i) glow(c, px, py, 32, '#ef9827ee')
		c.fillStyle = i ? '#e39336' : '#fff9c6'
		c.beginPath()
		c.arc(px, py, 4 - i * 0.17, 0, PI * 2)
		c.fill()
	}
	c.restore()
}

export function lanterns(c: Context, w: number, h: number, s: Scene) {
	const { t, dusk } = s
	if (t < 83 || t > 115) return
	c.save()
	for (let i = 0; i < 23; i++) {
		const u = (t - 83 - seed(i) * 13) / 18
		if (u <= 0 || u >= 1) continue
		const depth = seed(i + 62)
		const x = w * (0.04 + depth * 0.42 + u * 0.16 + 0.015 * sin(6 * u + i))
		const y = h * (0.58 - u * (0.48 + depth * 0.18))
		const r = (3 + depth * 6) * Math.min(1.5, w / 1250)
		c.save()
		c.globalAlpha = sin(PI * u) * (0.48 + 0.5 * dusk)
		c.translate(x, y)
		c.rotate(sin(t + i) * 0.12)
		glow(c, 0, 0, r * 5, '#ffab48cb')
		const ink = c.createLinearGradient(0, -r, 0, r)
		ink.addColorStop(0, '#bb522d')
		ink.addColorStop(0.75, '#ffa448')
		ink.addColorStop(1, '#fff2b8')
		c.fillStyle = ink
		c.beginPath()
		c.moveTo(-r * 0.55, r)
		c.quadraticCurveTo(-r * 1.4, -r * 1.5, 0, -r * 1.45)
		c.quadraticCurveTo(r * 1.4, -r * 1.5, r * 0.55, r)
		c.fill()
		c.fillStyle = '#ffefae'
		c.beginPath()
		c.ellipse(0, r, r * 0.55, r * 0.17, 0, 0, 2 * PI)
		c.fill()
		c.restore()
		for (let j = 0; j < 7; j++) {
			c.globalAlpha = (1 - j / 7) * 0.48 * sin(PI * u)
			c.fillStyle = '#fff1b0'
			c.fillRect(x + r * sin(j + t * 2), h * (0.6 + u * 0.25) + j * 4, r * 1.5, 1.4)
		}
	}
	c.restore()
}

export function wake(c: Context, h: number, s: Scene, x: number, y: number, size: number) {
	const { t, storm, surge, sail } = s
	c.save()
	c.translate(x, y + size * 5)
	c.scale(size, size)
	const speed = 0.38 + storm * 0.42 + surge + sail
	for (let i = 0; i < 34; i++) {
		const u = (seed(i) + t * 0.42) % 1
		const side = i % 2 ? 1 : -1
		c.globalAlpha = (1 - u) * Math.min(1, 0.32 + 0.44 * speed) * (1 - 0.86 * s.solitude)
		c.strokeStyle = '#fff8df'
		c.lineWidth = 1 + seed(i + 7) * 1.5
		const dx = side * (24 + u * speed * 146) - u * speed * 62
		const dy = u * (14 + speed * 21) + sin(i + t * 2) * 3
		c.beginPath()
		c.moveTo(dx, dy)
		c.quadraticCurveTo(dx + side * 14, dy - 2, dx + side * 28, dy - 2 - u * 4)
		c.stroke()
	}
	c.restore()
	if (!storm && !surge && !s.crest) return
	c.save()
	for (let i = 0; i < 55; i++) {
		const u = (seed(i + 31) + t * (0.7 + seed(i) * 0.55)) % 1
		const side = i % 2 ? 1 : -1
		const dx = x + side * size * (38 + u * (18 + seed(i) * 69))
		const dy = y - h * (storm + surge + s.crest * 2.4) * 0.14 * u * (1 - u) * seed(i) + 12 * u
		c.globalAlpha = (1 - u) * Math.min(1, storm + surge + s.crest)
		c.fillStyle = '#f6ffed'
		c.beginPath()
		c.arc(dx, dy, seed(i) * 2.1 + 0.4, 0, PI * 2)
		c.fill()
	}
	c.restore()
}

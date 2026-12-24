import { glow, seed, swell } from './landscape'
import { carryFlame, lanterns, wake } from './lanterns'
import { jetty, shore } from './shore'
import { ease, type Scene } from './score'
type Context = CanvasRenderingContext2D
const { sin, cos, PI } = Math

function boat(c: Context, angle: number, sail: number, light: number) {
	c.save()
	c.rotate(angle)
	function fold(color: string, ...points: number[]) {
		c.fillStyle = color
		c.beginPath()
		for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
		c.fill()
	}
	fold('#9f7851', -52, -21, 0, -10, 54, -22, 24, 2, -24, 2)
	fold('#fffae4', -32, -7, 4, -42, 23, -6)
	fold('#d8c19c', 4, -42, 23, -6, 4, -5)
	fold('#fff8da', -52, -21, 25, 2, -24, 2)
	fold('#e6cea1', 54, -22, -24, 2, 25, 2)
	fold('#ba8052', -24, 2, 25, 2, 17, 5, -18, 5)
	if (sail) {
		c.save()
		c.scale(1, sail)
		fold('#553f2e', 1, -11, 2, -92, 4, -11)
		c.fillStyle = '#b24932'
		c.beginPath()
		c.moveTo(5, -89)
		c.quadraticCurveTo(47, -67, 44, -30)
		c.lineTo(5, -22)
		c.fill()
		fold('#fff4d3', 0, -81, -32, -29, 0, -25)
		c.strokeStyle = '#692e2388'
		c.lineWidth = 0.8
		for (let i = 0; i < 4; i++) {
			c.beginPath()
			c.moveTo(6, -76 + i * 14)
			c.lineTo([19, 31, 39, 43][i], -79 + i * 14)
			c.stroke()
		}
		c.strokeStyle = '#644734'
		c.beginPath()
		c.moveTo(-42, -14)
		c.lineTo(2, -90)
		c.lineTo(48, -16)
		c.stroke()
		c.restore()
	}
	c.fillStyle = '#68422a'
	c.fillRect(25, -31, 1.5, 19)
	c.fillRect(21, -26, 10, 2)
	c.fillRect(21, -15, 10, 2)
	c.fillStyle = '#a5482a'
	c.fillRect(22, -24, 8, 9)
	if (light > 0) {
		glow(c, 26, -19, 64 * light, '#ffaf36dc')
		c.globalAlpha *= Math.min(1, light * 1.6)
		c.fillStyle = '#fffbca'
		c.fillRect(23, -23, 6, 8)
	}
	c.restore()
}

function reflection(c: Context, angle: number, s: Scene) {
	c.save()
	c.fillStyle = '#173d4052'
	c.beginPath()
	c.ellipse(0, 5, 38, 4, 0, 0, 2 * PI)
	c.fill()
	// One mirrored hull, seen only through changing bands between ripples.
	c.beginPath()
	for (let i = 0; i < 22; i++) {
		const v = i / 22
		const shift = sin(i * 3 + s.t * 2.6)
		c.rect(-45 + shift * 9, 6 + i * 3 + shift, 92, 2.4 - v * 1.8)
	}
	c.clip()
	c.globalAlpha = 0.36 * (1 - s.storm * 0.82)
	c.translate(0, 9)
	c.scale(1, -0.68)
	boat(c, angle, s.sail, 0)
	c.restore()
}

function fireworks(c: Context, w: number, h: number, time: number, reflection: boolean) {
	for (let j = 0; j < 3; j++) {
		const u = (time - j * 0.86) / 2.4
		if (u <= 0 || u >= 1) continue
		c.globalAlpha = sin(PI * u) * 0.94
		c.strokeStyle = ['#cb7947', '#a44835', '#ae9344'][j]
		c.lineWidth = 1.6
		for (let i = 0; i < 74; i++) {
			const a = i * 2.4
			const r = h * (0.08 + 0.11 * seed(i)) * (1 - (1 - u) ** 3)
			const x = w * [0.21, 0.79, 0.28][j] + cos(a) * r
			const y = h * 0.3 + sin(a) * r + h * 0.13 * u * u
			const py = reflection ? h * 1.1 - y : y
			c.beginPath()
			c.moveTo(x + (reflection ? sin(i + u * 15) * 5 : 0), py)
			c.lineTo(x - 9 * cos(a), py + (reflection ? 1 : -8 * sin(a)))
			c.stroke()
		}
	}
	c.globalAlpha = 1
}

function branches(c: Context, w: number, h: number, s: Scene) {
	const time = s.t > 85 ? s.t - 76.1 : s.t
	const growth = ease(time, 20, 24) * (1 - ease(time, 25, 29))
	const strength = Math.max(growth, s.fog)
	if (!strength) return
	for (const side of [-1, 1]) {
		c.save()
		c.translate(side === 1 ? 0 : w, h * 0.72)
		c.scale(side, 1)
		c.globalAlpha = 0.78 * strength
		c.strokeStyle = c.fillStyle = growth ? '#547755' : '#293e3e'
		for (let i = 0; i < 32 * strength; i++) {
			const p = i / 32
			const x = w * 0.19 * p + sin(p * 8) * 12
			const y = -h * p * 0.54
			c.lineWidth = 4 * (1 - p) + 0.5
			c.beginPath()
			c.moveTo(x, y)
			c.lineTo(x + (w * 0.19) / 32 + sin((p + 1 / 32) * 8) * 12 - sin(p * 8) * 12, y - (h * 0.54) / 32)
			c.stroke()
			if (i % 3) continue
			c.save()
			c.translate(x, y)
			c.rotate((i % 2 ? 1 : -1) * (0.94 + 0.2 * sin(s.t + i)))
			c.beginPath()
			c.moveTo(0, 0)
			c.quadraticCurveTo(10, -20, 0, growth ? -52 : -28)
			c.quadraticCurveTo(growth ? -6 : 0, -19, 0, 0)
			c.fill()
			c.restore()
		}
		c.restore()
	}
}

export function voyage(c: Context, w: number, h: number, s: Scene) {
	const { t, dust, fog, storm, winter, orbit, solitude, dawn, returning } = s

	shore(c, w, h, s)
	jetty(c, w, h, s)
	lanterns(c, w, h, s)
	branches(c, w, h, s)
	const autumn = ease(t, 99, 105) * (1 - ease(t, 111, 115))
	const breeze = ease(t, 0, 4) * (1 - ease(t, 22, 28)) + autumn
	if (breeze) {
		for (let i = 0; i < 22; i++) {
			const depth = seed(i + 47)
			c.save()
			c.globalAlpha = breeze * (0.3 + 0.5 * depth)
			c.fillStyle = autumn ? (i % 2 ? '#bd7036' : '#dfa74d') : '#427861'
			c.translate(w * ((seed(i) + t * 0.048) % 1), h * ((depth + t * 0.055) % 1) + 12 * sin(t + i))
			c.rotate(0.7 * sin(t * 1.6 + i) + 0.6)
			c.scale(0.45 + depth, 0.4 + depth)
			c.beginPath()
			c.moveTo(-15, 0)
			c.quadraticCurveTo(0, -7, 15, 0)
			c.quadraticCurveTo(1, 4, -15, 0)
			c.fill()
			c.restore()
		}
	}
	fireworks(c, w, h, s.firework, false)
	fireworks(c, w, h, s.reflection, true)
	if (fog) {
		c.save()
		c.scale(1, 0.19)
		for (let i = 0; i < 7; i++) {
			c.globalAlpha = 0.56 * fog
			glow(c, w * (0.5 + 0.52 * sin(t * 0.38 + i)), h * (1.6 + i * 0.33), w * 0.45, '#f5f6ebcf')
		}
		c.restore()
	}
	const turn = ((t - 72) * PI) / 3
	const x =
		w * (0.344 + 0.17 * ease(t, 3, 24) + 0.08 * orbit * (cos(turn) - 1) + 0.18 * ease(t, 79, 87) - 0.24 * ease(t, 94, 124) + 0.115 * dawn + 0.011 * returning)
	const wave = swell(x, h, 5, s)
	const y = h * (0.785 + 0.065 * orbit * sin(turn) - 0.1 * solitude - 0.105 * dawn - 0.083 * returning) + wave
	const size = Math.min(1.65, h / 570, w / 800) * (1 - 0.62 * solitude - 0.3 * dawn - 0.43 * returning)
	const half = 40 * size
	const pitch = Math.atan((swell(x + half, h, 5, s) - swell(x - half, h, 5, s)) / (2 * half))
	const angle = pitch + 0.54 * sin((t - 55) * 3) * ease(t, 54, 55) * (1 - ease(t, 55, 57))
	const light = ease(t, 9.5, 10.2) * (1 - 0.98 * s.hush) * (0.62 + 0.14 * sin(t * 5.92) + fog * 0.45 + s.spark * 1.25)
	const lampX = 26 * cos(angle) + 19 * sin(angle)
	const lampY = 26 * sin(angle) - 19 * cos(angle)
	carryFlame(c, w, h, s, x + lampX * size, y + lampY * size)
	wake(c, h, s, x, y, size)
	c.save()
	c.translate(x, y)
	c.scale(size, size)
	reflection(c, angle, s)
	for (let i = 0; i < 17; i++) {
		const u = i / 17
		c.globalAlpha = (1 - u) * Math.min(0.94, light * 0.62)
		c.fillStyle = '#ffda82'
		const length = 7 + seed(i) * u * 34
		c.fillRect(lampX - length / 2 + sin(i * 4 + t * 2) * u * 16, 8 + i * 3.6, length, 1.6)
	}
	c.globalAlpha = 1
	boat(c, angle, s.sail, light)
	c.restore()
	if (dust) {
		c.font = '16px KaiTi, serif'
		c.fillStyle = s.dark > 0.45 ? '#fff6d7' : '#344839'
		const words = '旁观者千千万万笑着我的独白看客们三三两两谈论我的成败'
		for (let i = 0; i < 150; i++) {
			const a = i * 2.4 + t * (0.3 + seed(i) * 0.4)
			const radius = (0.15 + 0.4 * seed(i + 17)) * (1 - 0.64 * orbit) + s.release * (0.42 + 0.33 * seed(i))
			c.globalAlpha = dust * (0.15 + seed(i) * 0.56)
			const dx = x + w * (cos(a) * radius - s.release * 0.3),
				dy = y - h * (0.18 * (1 - orbit) - sin(a) * radius)
			if (i % 4) c.fillRect(dx, dy, 2, 2)
			else c.fillText(words[i % words.length], dx, dy)
		}
	}
	c.globalAlpha = 1
	if (winter || storm) {
		c.globalAlpha = 0.64 * (winter + storm)
		c.fillStyle = c.strokeStyle = '#fffbe4'
		c.beginPath()
		for (let i = 0; i < 240; i++) {
			const px = w * ((seed(i) + t * (winter ? 0.022 : 0.28)) % 1)
			const py = h * ((seed(i + 743) + t * (winter ? 0.11 : 1.2)) % 1)
			if (winter) c.fillRect(px, py, 3, 3)
			else {
				c.moveTo(px, py)
				c.lineTo(px - 8, py - 19)
			}
		}
		c.stroke()
	}
	c.globalAlpha = 1
}

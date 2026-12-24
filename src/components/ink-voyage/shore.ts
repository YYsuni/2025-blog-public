import { ease, type Scene } from './score'
import { glow, seed } from './landscape'

type Context = CanvasRenderingContext2D

// The same riverside settlement passes twice, first at daybreak, then at dusk.
export function shore(c: Context, w: number, h: number, s: Scene) {
	const { t, dusk, winter } = s
	const departure = ease(t, 6, 32)
	const passing = ease(t, 79, 97) * (1 - ease(t, 114, 129))
	if (departure === 1 && !passing) return
	c.save()
	c.translate(w * (-0.49 * departure + passing * 0.45), h * 0.59)
	c.scale(w / 1440, Math.min(h / 860, w / 1150))
	c.fillStyle = '#3d5e57'
	c.beginPath()
	c.moveTo(0, 8)
	c.quadraticCurveTo(226, -51, 560, -4)
	c.lineTo(680, 6)
	c.fill()
	for (let i = 0; i < 17; i++) {
		const x = i * 29,
			y = -4 - 11 * Math.sin(i * 0.2)
		const size = 13 + seed(i) * 17
		c.fillStyle = '#435f59'
		c.fillRect(x, y - size, size * 1.5, size + 4)
		c.fillStyle = winter > 0.5 ? '#e3ebea' : '#293f3f'
		c.beginPath()
		c.moveTo(x - 8, y - size - 5)
		c.quadraticCurveTo(x, y - size + 4, x + size * 0.5, y - size * 1.5)
		c.lineTo(x + size * 1.12, y - size * 1.5)
		c.quadraticCurveTo(x + size * 1.38, y - size, x + size * 1.9, y - size - 5)
		c.lineTo(x + size * 1.55, y - size + 3)
		c.lineTo(x, y - size + 3)
		c.fill()
		if (i % 3 === 0) continue
		c.save()
		c.globalAlpha = 0.16 + 0.84 * dusk
		const lamp = x + size
		glow(c, lamp, y - 8, 22, '#ffba5eaa')
		c.fillStyle = '#ffde94'
		c.fillRect(lamp, y - 13, 6, 9)
		for (let j = 0; j < 10; j++) {
			c.globalAlpha = dusk * (1 - j / 10) * 0.7
			c.fillRect(lamp + Math.sin(j * 2 + t * 3) * 5, 11 + j * 4, 8 + seed(i + j) * 13, 1.6)
		}
		c.restore()
	}
	c.restore()
}

export function jetty(c: Context, w: number, h: number, s: Scene) {
	const drift = ease(s.t, 3, 19)
	if (drift === 1) return
	c.save()
	c.translate(-w * 0.38 * drift, h * 0.762)
	c.scale(w / 1440, h / 860)
	c.fillStyle = '#254443'
	for (let i = 0; i < 5; i++) {
		c.fillRect(i * 88, -34, 9, 87)
		c.fillRect(i * 88 - 1, -35, 11, 5)
		c.fillStyle = '#38534e'
		c.fillRect(i * 88 - 8, -11, 95, 13)
		c.fillStyle = '#254443'
	}
	c.fillRect(260, -145, 6, 140)
	c.fillRect(255, -142, 64, 5)
	c.fillRect(301, -142, 2, 29)
	glow(c, 302, -97, 69 * (1 - 0.9 * ease(s.t, 5, 6)), '#ffb653b5')
	c.fillStyle = '#b74c32'
	c.beginPath()
	c.roundRect(290, -115, 24, 34, 9)
	c.fill()
	c.fillStyle = '#ffe09b'
	c.fillRect(300, -109, 4, 22)
	c.fillStyle = '#813826'
	c.fillRect(301, -81, 2, 14)
	c.restore()
}

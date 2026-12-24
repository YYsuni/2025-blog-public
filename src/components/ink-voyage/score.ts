// Phrase boundaries and pickup offsets in beats, relative to each line.
const verse = [
	['从小总以为', '远方', '有一片海', 3, 4.5],
	['于是梦想', '生根', '在无人地带', 2.5, 4],
	['我捡起', '破碎的梦', '独自掩埋', 2, 4.5],
	['直到', '烟花落下', '慢慢衰败', 1.5, 4],
	['沿路长满', '荆棘', '又布满雾霭', 2.5, 4],
	['掌心里的', '微光', '微弱又苍白', 2.5, 4],
	['我不向世间', '讨要', '温柔偏爱', 3, 4.5],
	['只在这', '长路', '静静等待', 2, 3.5]
] satisfies Line[]
const chorus = [
	['可是', '我这一生', '也没有多么出彩', 1, 3.5],
	['跌到了', '麻木了', '也没学会释怀', 1.5, 3.5],
	['旁观者', '千千万万', '笑着我的独白', 1.5, 4],
	['说我这一路', '最后惹', '满身尘埃', 2.5, 4.5],
	['可是', '我这一程', '也没有什么期待', 1, 3.5],
	['风停了', '雾散了', '还在原地徘徊', 1.5, 3.5],
	['看客们', '三三两两', '谈论我的成败', 1.5, 4],
	['可我却', '撑着小舟', '奔赴沧海', 1.5, 4]
] satisfies Line[]
type Line = [string, string, string, number, number]
const beat = 60 / 113

// Estimated vocal entries in seconds. The second pass repeats after 76.1s.
const starts = [16.7, 20.8, 25, 29.2, 33.5, 37.8, 42, 46.2, 50.3, 54.7, 58.9, 63.1, 67.2, 71.6, 75.8, 80]
function section(lines: Line[], times: number[], end: number) {
	return lines.map(([lead, accent, tail, second, third], i) => ({
		text: lead + accent + tail,
		phrases: [lead, accent, tail],
		offsets: [0, second * beat, third * beat],
		start: times[i],
		end: times[i + 1] ?? end
	}))
}
export const lyrics = [
	...section([...verse, ...chorus], starts, 84.4),
	...section(
		[...verse, ...chorus],
		starts.map(t => t + 76.1),
		159.7
	),
	...section(chorus, [160.2, 164.4, 168.6, 172.8, 177, 181.3, 185.5, 189.7], 194.3)
]
// Keep the picture cues tied to the same phrase onsets as the typography.
function entries(phrase: string) {
	return lyrics.flatMap(line => line.phrases.flatMap((word, i) => (word === phrase ? [line.start + line.offsets[i]] : [])))
}
const [firstLight, secondLight] = entries('微光')
const [departure, tempest, openSea] = entries('奔赴沧海')
const [bloom, reflection] = entries('烟花落下')
export function ease(t: number, a: number, b: number) {
	const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
	return u * u * (3 - 2 * u)
}
export function score(t: number) {
	const window = (a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d))
	const storm = window(126, 142, 155, 160)
	const dawn = ease(t, 176, openSea + 2)
	const solitude = window(156, 161, 175, 190)
	const dusk = window(83, 94, 108, 118)
	const dark = window(31, 39, 48, 59) * 0.69 + storm
	const active = window(0, 1.15, 201, 205)
	return {
		t,
		active,
		dark,
		storm,
		// Accumulate the extra travel instead of multiplying time by a fading speed.
		wavePhase: t * 0.46 + 19 * ease(t, 126, 160),
		dawn,
		sunrise: ease(t, openSea - 10, openSea + 7),
		solitude,
		dusk,
		fog: window(31, 35, 46, 52) + window(107, 112, 120, 126),
		dust: window(57, 61, departure, departure + 1.6) + window(134, 138, 151, 157) + window(184, 186, 189, 192),
		release: ease(t, departure - 0.15, departure + 1.6) * (1 - ease(t, 86, 90)),
		crest: window(tempest - 1.2, tempest, tempest + 0.2, tempest + 1.8),
		winter: window(112, 117, 121, 125),
		orbit: window(70, 73, 77, 80),
		spark:
			window(firstLight - 0.5, firstLight + 0.25, firstLight + 1, firstLight + 3) +
			window(secondLight - 0.5, secondLight + 0.25, secondLight + 1, secondLight + 3),
		firework: t - bloom,
		reflection: t - reflection,
		surge: window(departure - 0.3, departure + 0.4, departure + 1, departure + 4) + window(tempest - 0.3, tempest + 0.4, tempest + 1, tempest + 3),
		sail: ease(t, openSea - 0.15, openSea + 0.76),
		hush: window(tempest - 4, tempest, 175, 178),
		returning: ease(t, 194, 204)
	}
}
export type Scene = ReturnType<typeof score>

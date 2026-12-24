import { ease, lyrics } from './score'
import './lyrics.css'

const title = {
	text: '可是我这一生',
	phrases: ['可是我这一生', '作词、作曲、演唱 · 羽'],
	offsets: [0, 2.6],
	start: 1.15,
	end: 15
}

function compose(root: HTMLElement, cue: typeof title) {
	const [lead, accent, tail] = cue.phrases
	const final = tail === '奔赴沧海'
	const chorus = lead === '可是'
	const quiet = cue.start >= 160 && cue.start < 177
	root.className = 'ink-line'
	root.classList.toggle('ink-title', cue === title)
	root.classList.toggle('ink-chorus', chorus)
	root.classList.toggle('ink-finale', final)
	root.classList.toggle('ink-quiet', quiet)
	root.classList.toggle('ink-break', accent === '破碎的梦' || tail === '满身尘埃')
	root.dataset.text = cue.text
	root.setAttribute('aria-label', cue.text)
	root.replaceChildren(
		...cue.phrases.map((phrase, index) => {
			const group = document.createElement('span')
			group.className = 'ink-phrase'
			const strong = cue === title ? index === 0 : index === (final ? 2 : 1)
			if (strong) group.classList.add('ink-accent')
			if (phrase === '微光') group.classList.add('ink-glimmer')
			group.style.setProperty('--offset', String(cue.offsets[index]))
			const delay = cue === title && strong ? 0.32 : strong ? 0.076 : 0.044
			for (const [i, char] of Array.from(phrase).entries()) {
				const glyph = document.createElement('span')
				glyph.textContent = char
				glyph.style.setProperty('--delay', String(i * delay))
				glyph.style.setProperty('--drift', String(i - (phrase.length - 1) / 2))
				group.appendChild(glyph)
			}
			return group
		})
	)
}

// All transitions use the audio clock so pausing or scrubbing preserves the pose.
export function renderLyrics(root: HTMLElement, t: number, dark: number) {
	const cue = t < title.end ? title : lyrics.find(line => line.start <= t && t < line.end)
	if (!cue) {
		root.style.opacity = '0'
		return
	}
	if (root.dataset.text !== cue.text) compose(root, cue)
	root.classList.toggle('ink-night', dark > 0.43)
	root.style.setProperty('--age', String(t - cue.start))
	root.style.setProperty('--out', String(ease(t, cue.end - 0.42, cue.end)))
	root.style.opacity = String(1 - ease(t, cue.end - 0.31, cue.end))
}

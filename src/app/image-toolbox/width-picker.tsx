import { useState } from 'react'
import { cn } from '@/lib/utils'

const WIDTH_PRESETS = [2560, 1920, 1280, 800]

export function WidthPicker({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
	const isPreset = value === null || WIDTH_PRESETS.includes(value)
	const [custom, setCustom] = useState(!isPreset)
	const [draft, setDraft] = useState(!isPreset && value ? String(value) : '')

	const commit = (text: string) => {
		const v = parseInt(text)
		if (Number.isFinite(v) && v > 0) onChange(v)
	}

	const chip = (active: boolean) =>
		cn('rounded-lg px-2.5 py-1 text-xs font-medium transition-colors', active ? 'bg-brand text-white shadow-sm' : 'text-secondary hover:text-brand')

	return (
		<div className='flex items-center gap-2'>
			<span className='text-secondary text-xs'>最大宽度</span>
			<div className='flex items-center rounded-xl bg-white/60 p-1'>
				<button
					className={chip(!custom && value === null)}
					onClick={() => {
						setCustom(false)
						onChange(null)
					}}>
					原尺寸
				</button>
				{WIDTH_PRESETS.map(w => (
					<button
						key={w}
						className={chip(!custom && value === w)}
						onClick={() => {
							setCustom(false)
							onChange(w)
						}}>
						{w}
					</button>
				))}
				{custom ? (
					<span className='bg-brand/10 ml-0.5 flex items-center rounded-lg pr-2'>
						<input
							autoFocus
							inputMode='numeric'
							value={draft}
							placeholder='宽度'
							onChange={e => {
								const text = e.target.value.replace(/\D/g, '').slice(0, 5)
								setDraft(text)
								commit(text)
							}}
							onBlur={() => !draft && (setCustom(false), onChange(null))}
							className='text-brand w-14 bg-transparent px-2 py-1 text-xs font-medium outline-none'
						/>
						<span className='text-brand/70 text-xs'>px</span>
					</span>
				) : (
					<button className={chip(false)} onClick={() => setCustom(true)}>
						自定义
					</button>
				)}
			</div>
		</div>
	)
}

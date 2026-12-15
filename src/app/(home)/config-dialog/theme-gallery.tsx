'use client'

import { Check } from 'lucide-react'
import { THEME_PRESETS, applyThemeToDocument, type ThemePreset } from '@/config/themes'
import { getActiveThemeId, type SiteContent } from '@/stores/config-store'
import { cn } from '@/lib/utils'

interface ThemeGalleryProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

function ThemeMiniature({ preset }: { preset: ThemePreset }) {
	const { preview } = preset

	if (preview.style === 'lotus') {
		return (
			<div className='pond-surface relative h-32 w-full overflow-hidden' aria-hidden='true'>
				<div className='pond-moon' style={{ width: 34, top: '28%' }} />
				<div className='absolute top-7 left-[35%] h-16 w-[43%] rounded-xl border p-3' style={{ background: preview.card, borderColor: preview.border }}>
					<div className='mb-2 h-1.5 w-2/3 rounded' style={{ background: preview.accent }} />
					<div className='mb-1 h-1 w-full rounded opacity-60' style={{ background: preview.text }} />
					<div className='h-1 w-3/4 rounded opacity-50' style={{ background: preview.muted }} />
				</div>
				<div className='pond-lotus' style={{ width: '52%' }} />
			</div>
		)
	}

	if (preview.style === 'monochrome') {
		return (
			<div
				className='relative h-32 w-full overflow-hidden border-b border-slate-200/70 p-3.5'
				style={{
					backgroundColor: preview.bg,
					backgroundImage:
						'linear-gradient(to right, rgba(20,22,26,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,22,26,0.06) 1px, transparent 1px)',
					backgroundSize: '14px 14px'
				}}>
				{/* Mini top ruler ticks */}
				<div className='pointer-events-none absolute inset-x-0 top-0 flex justify-between px-3 opacity-30'>
					{Array.from({ length: 12 }).map((_, i) => (
						<span key={i} className={`w-px bg-slate-900 ${i % 3 === 0 ? 'h-2' : 'h-1'}`} />
					))}
				</div>

				<div className='relative grid h-full grid-cols-12 gap-2.5'>
					<div
						className='relative col-span-5 flex flex-col justify-between rounded-[5px] border p-2.5'
						style={{
							backgroundColor: preview.card,
							borderColor: preview.border,
							boxShadow: 'inset 0 0 0 2px #F6F7F9, inset 0 0 0 3px rgba(20,22,26,0.07), 0 2px 0 rgba(20,22,26,0.08)'
						}}>
						<span className='pointer-events-none absolute top-1 left-1 h-1 w-1 bg-slate-800/50' />
						<span className='pointer-events-none absolute right-1 bottom-1 h-1 w-1 bg-slate-800/50' />
						<span className='h-2 w-8 rounded-xs bg-slate-900/85' />
						<div className='space-y-1'>
							<div className='h-1 w-full bg-slate-500/35' />
							<div className='h-1 w-3/4 bg-slate-500/25' />
						</div>
					</div>
					<div
						className='relative col-span-7 flex flex-col justify-center gap-1.5 rounded-[5px] border p-2.5'
						style={{
							backgroundColor: preview.card,
							borderColor: preview.border,
							boxShadow: 'inset 0 0 0 2px #F6F7F9, inset 0 0 0 3px rgba(20,22,26,0.07), 0 2px 0 rgba(20,22,26,0.08)'
						}}>
						<span className='pointer-events-none absolute top-1 right-1 h-1 w-1 bg-slate-800/50' />
						<span className='pointer-events-none absolute bottom-1 left-1 h-1 w-1 bg-slate-800/50' />
						<div className='h-2 w-16 bg-slate-900/85' />
						<div className='h-1.5 w-24 bg-slate-500/40' />
					</div>
				</div>
			</div>
		)
	}

	if (preview.style === 'bamboo') {
		return (
			<div className='relative h-32 w-full overflow-hidden border-b border-slate-200/70 p-3.5' style={{ backgroundColor: preview.bg }}>
				{/* Miniature bamboo grove + top-right drooping ink branch */}
				<svg className='pointer-events-none absolute inset-0 h-full w-full' viewBox='0 0 260 128'>
					<line x1='16' y1='130' x2='34' y2='0' stroke='rgba(33,66,52,0.46)' strokeWidth='5' />
					<path d='M0 80 38 101 54 86 128 125 214 78 229 88 260 56V128H0Z' fill='#436454' opacity='.13'/>
<line x1='30' y1='130' x2='12' y2='0' stroke='rgba(108,168,152,0.18)' strokeWidth='3.5' />
					<line x1='232' y1='130' x2='236' y2='0' stroke='rgba(108,168,152,0.2)' strokeWidth='4' />
					<line x1='246' y1='130' x2='250' y2='0' stroke='rgba(74,146,108,0.3)' strokeWidth='5.5' />
					<path d='M240 0 Q205 34 176 68' fill='none' stroke='rgba(30,42,36,0.35)' strokeWidth='1' />
					<path d='M214 28 Q192 22 178 32 Q196 34 214 28' fill='rgba(26,36,31,0.45)' />
					<path d='M196 48 Q178 44 166 56 Q184 56 196 48' fill='rgba(34,48,41,0.25)' />
				</svg>

				<div className='relative grid h-full grid-cols-12 gap-2.5'>
					<div
						className='relative col-span-5 flex flex-col justify-between rounded-[3px] border p-2.5 backdrop-blur-[2px]'
						style={{ backgroundColor: preview.card, borderColor: 'rgba(31,40,35,0.2)' }}>
						<span className='pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-[#B84A39]/80' />
						<span className='h-1.5 w-8' style={{ backgroundColor: preview.accent }} />
						<div className='space-y-1'>
							<div className='h-1 w-full bg-[#1e2924]/22' />
							<div className='h-1 w-3/4 bg-[#1e2924]/14' />
						</div>
					</div>
					<div
						className='relative col-span-7 flex flex-col justify-center gap-1.5 rounded-[3px] border p-2.5 backdrop-blur-[2px]'
						style={{ backgroundColor: preview.card, borderColor: 'rgba(31,40,35,0.2)' }}>
						<span className='pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-[#B84A39]/80' />
						<span className='pointer-events-none absolute top-2 bottom-2 left-0 w-[1.5px] bg-[#3E7B5E]/45' />
						<div className='h-2 w-16 bg-[#1e2924]/70' />
						<div className='h-1 w-24 bg-[#1e2924]/25' />
					</div>
				</div>
			</div>
		)
	}

	if (preview.style === 'sakura') {
		return (
			<div
				className='relative h-32 w-full overflow-hidden border-b border-pink-200/70 p-3.5'
				style={{ background: 'linear-gradient(180deg, #bfe3ff 0%, #d9ecff 40%, #ffe3f1 100%)' }}>
				{/* Miniature sakura petals + sparkles */}
				<svg className='pointer-events-none absolute inset-0 h-full w-full' viewBox='0 0 260 128'>
					<ellipse cx='36' cy='24' rx='26' ry='10' fill='#ffffff' opacity='.65' />
					<ellipse cx='222' cy='18' rx='30' ry='11' fill='#ffffff' opacity='.55' />
					{[
						[52, 44, 7, '#ff9ec7'],
						[96, 26, 5, '#ffb7d5'],
						[150, 52, 6, '#ff8fb8'],
						[204, 66, 5, '#ffc9de'],
						[238, 96, 7, '#ff9ec7'],
						[24, 92, 5, '#ffb7d5']
					].map(([cx, cy, r, fill], i) => (
						<path
							key={i}
							d={`M${cx} ${Number(cy) - Number(r)} Q${Number(cx) + Number(r)} ${cy} ${cx} ${Number(cy) + Number(r)} Q${Number(cx) - Number(r)} ${cy} ${cx} ${Number(cy) - Number(r)}`}
							fill={fill as string}
							opacity='.85'
							transform={`rotate(${i * 37} ${cx} ${cy})`}
						/>
					))}
					<path d='M178 30 l2.2 5.8 5.8 2.2 -5.8 2.2 -2.2 5.8 -2.2 -5.8 -5.8 -2.2 5.8 -2.2Z' fill='#ffffff' opacity='.9' />
					<path d='M70 104 l1.8 4.6 4.6 1.8 -4.6 1.8 -1.8 4.6 -1.8 -4.6 -4.6 -1.8 4.6 -1.8Z' fill='#ffffff' opacity='.8' />
				</svg>
				<div className='relative grid h-full grid-cols-12 gap-2.5'>
					<div
						className='col-span-5 flex flex-col justify-between rounded-[18px] border p-2.5 backdrop-blur-xs'
						style={{ backgroundColor: preview.card, borderColor: preview.border }}>
						<span className='text-[11px] leading-none'>🌸</span>
						<div className='space-y-1'>
							<div className='h-1.5 w-full rounded-full' style={{ backgroundColor: preview.muted, opacity: 0.35 }} />
							<div className='h-1.5 w-3/4 rounded-full' style={{ backgroundColor: preview.accent, opacity: 0.55 }} />
						</div>
					</div>
					<div
						className='col-span-7 flex flex-col justify-center gap-1.5 rounded-[18px] border p-2.5 backdrop-blur-xs'
						style={{ backgroundColor: preview.card, borderColor: preview.border }}>
						<div className='h-2 w-16 rounded-full' style={{ backgroundColor: preview.text, opacity: 0.8 }} />
						<div className='h-1.5 w-20 rounded-full' style={{ background: `linear-gradient(90deg, ${preview.accent}, ${preview.accent2})` }} />
					</div>
				</div>
			</div>
		)
	}

	if (preview.style === 'penguin') {
		return (
			<div
				className='relative h-32 w-full overflow-hidden border-b border-sky-200/70 p-3.5'
				style={{ background: 'linear-gradient(180deg, #a8d8ff 0%, #d9ecff 55%, #ffffff 100%)' }}>
				<svg className='pointer-events-none absolute inset-0 h-full w-full' viewBox='0 0 260 128'>
					<ellipse cx='44' cy='22' rx='30' ry='10' fill='#ffffff' opacity='.7' />
					<ellipse cx='216' cy='16' rx='34' ry='11' fill='#ffffff' opacity='.6' />
					<path d='M0 128 L0 108 Q70 92 140 106 Q210 118 260 104 L260 128Z' fill='#ffffff' opacity='.85' />
					{[
						[40, 52],
						[90, 34],
						[140, 62],
						[196, 44],
						[232, 78],
						[64, 84]
					].map(([cx, cy], i) => (
						<g key={i} stroke='#ffffff' strokeWidth='1.4' opacity='.9'>
							<line x1={cx - 4} y1={cy} x2={cx + 4} y2={cy} />
							<line x1={cx} y1={cy - 4} x2={cx} y2={cy + 4} />
							<line x1={cx - 3} y1={cy - 3} x2={cx + 3} y2={cy + 3} />
							<line x1={cx - 3} y1={cy + 3} x2={cx + 3} y2={cy - 3} />
						</g>
					))}
				</svg>
				<div className='relative grid h-full grid-cols-12 gap-2.5'>
					<div
						className='col-span-5 flex flex-col justify-between rounded-[18px] border p-2.5 backdrop-blur-xs'
						style={{ backgroundColor: preview.card, borderColor: preview.border }}>
						<span className='text-[11px] leading-none'>🐧</span>
						<div className='space-y-1'>
							<div className='h-1.5 w-full rounded-full' style={{ backgroundColor: preview.muted, opacity: 0.35 }} />
							<div className='h-1.5 w-3/4 rounded-full' style={{ backgroundColor: preview.accent, opacity: 0.55 }} />
						</div>
					</div>
					<div
						className='col-span-7 flex flex-col justify-center gap-1.5 rounded-[18px] border p-2.5 backdrop-blur-xs'
						style={{ backgroundColor: preview.card, borderColor: preview.border }}>
						<div className='h-2 w-16 rounded-full' style={{ backgroundColor: preview.text, opacity: 0.8 }} />
						<div className='h-1.5 w-20 rounded-full' style={{ background: `linear-gradient(90deg, ${preview.accent}, ${preview.accent2})` }} />
					</div>
				</div>
			</div>
		)
	}

	// Classic glass-sky & glass-spring
	return (
		<div
			className='relative h-32 w-full overflow-hidden border-b border-slate-200/70 p-3.5'
			style={{
				backgroundColor: preview.bg,
				backgroundImage: `radial-gradient(circle at 22% 82%, ${preview.accent2}88, transparent 48%), radial-gradient(circle at 78% 76%, ${preview.accent}66, transparent 50%)`
			}}>
			<div className='relative grid h-full grid-cols-12 gap-2.5'>
				<div
					className='col-span-5 flex flex-col justify-between rounded-2xl border p-2.5 backdrop-blur-xs'
					style={{ backgroundColor: preview.card, borderColor: preview.border }}>
					<span className='h-3 w-3 rounded-full' style={{ backgroundColor: preview.accent }} />
					<div className='space-y-1'>
						<div className='h-1.5 w-full rounded-full' style={{ backgroundColor: preview.muted, opacity: 0.35 }} />
						<div className='h-1.5 w-3/4 rounded-full' style={{ backgroundColor: preview.muted, opacity: 0.25 }} />
					</div>
				</div>
				<div
					className='col-span-7 flex flex-col justify-center gap-1.5 rounded-2xl border p-2.5 backdrop-blur-xs'
					style={{ backgroundColor: preview.card, borderColor: preview.border }}>
					<div className='h-2 w-16 rounded-full' style={{ backgroundColor: preview.text, opacity: 0.8 }} />
					<div className='h-1.5 w-20 rounded-full' style={{ backgroundColor: preview.accent }} />
				</div>
			</div>
		</div>
	)
}

export function ThemeGallery({ formData, setFormData }: ThemeGalleryProps) {
	const activeThemeId = getActiveThemeId(formData)

	const handleSelectTheme = (preset: ThemePreset) => {
		setFormData(prev => ({
			...prev,
			themeId: preset.id,
			theme: { ...preset.tokens },
			backgroundColors: [...preset.backgroundColors]
		}))
		applyThemeToDocument(preset.id)
	}

	return (
		<div className='space-y-4'>
			<div className='grid grid-cols-1 gap-3.5 sm:grid-cols-2'>
				{THEME_PRESETS.map(preset => {
					const isSelected = activeThemeId === preset.id

					return (
						<button
							key={preset.id}
							type='button'
							onClick={() => handleSelectTheme(preset)}
							className={cn(
								'group relative flex flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all',
								isSelected
									? 'border-sky-500 ring-2 ring-sky-500/20 shadow-sm'
									: 'border-slate-200/85 hover:border-slate-300 hover:shadow-xs'
							)}>
							<div className='relative'>
								<ThemeMiniature preset={preset} />
								{isSelected && (
									<span className='absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-white shadow-sm'>
										<Check className='h-3 w-3 stroke-[2.5]' />
									</span>
								)}
							</div>

							<div className='flex flex-1 flex-col justify-between p-3.5'>
								<div className='flex items-center justify-between gap-2'>
									<span className='text-sm font-semibold text-slate-900'>{preset.name}</span>
									<span className='rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500'>{preset.tag}</span>
								</div>
								<p className='mt-1.5 text-xs leading-relaxed text-slate-500'>{preset.subtitle}</p>
							</div>
						</button>
					)
				})}
			</div>

			<div className='rounded-xl border border-slate-200/75 bg-white px-4 py-3 text-xs text-slate-500'>
				点击任意主题立即实时预览背景画布与卡片结构，满意后点击「保存更改」写入仓库；点「取消」自动恢复原主题。
			</div>
		</div>
	)
}

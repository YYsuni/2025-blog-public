'use client'

import { Check } from 'lucide-react'
import { THEME_PRESETS, applyThemeToDocument, type ThemePreset } from '@/config/themes'
import { getActiveThemeId, type SiteContent } from '../stores/config-store'
import { cn } from '@/lib/utils'

interface ThemeGalleryProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

function ThemeMiniature({ preset }: { preset: ThemePreset }) {
	const { preview } = preset

	if (preview.style === 'scifi') {
		return (
			<div className='relative h-32 w-full overflow-hidden border-b border-slate-200/70 p-3.5' style={{ backgroundColor: preview.bg }}>
				{/* Mini 3D orbital rings & horizon glow */}
				<svg className='pointer-events-none absolute inset-0 h-full w-full' viewBox='0 0 260 128'>
					<ellipse cx='130' cy='60' rx='74' ry='22' fill='none' stroke='rgba(56,189,248,0.32)' strokeWidth='1' transform='rotate(-14 130 60)' />
					<ellipse cx='130' cy='60' rx='54' ry='16' fill='none' stroke='rgba(129,140,248,0.35)' strokeWidth='1' transform='rotate(18 130 60)' />
					<line x1='0' y1='102' x2='260' y2='102' stroke='rgba(56,189,248,0.18)' strokeWidth='1' />
					<line x1='0' y1='116' x2='260' y2='116' stroke='rgba(56,189,248,0.28)' strokeWidth='1' />
				</svg>

				<div className='relative grid h-full grid-cols-12 gap-2.5'>
					<div
						className='relative col-span-5 flex flex-col justify-between p-2'
						style={{ backgroundColor: preview.card, border: `1px solid ${preview.border}` }}>
						<span className='pointer-events-none absolute top-0 left-0 h-2 w-2 border-t-2 border-l-2 border-sky-400' />
						<span className='pointer-events-none absolute right-0 bottom-0 h-2 w-2 border-r-2 border-b-2 border-indigo-400' />
						<span className='h-1.5 w-10 rounded-xs bg-sky-400/90' />
						<div className='space-y-1'>
							<div className='h-1 w-full bg-sky-200/30' />
							<div className='h-1 w-2/3 bg-sky-200/20' />
						</div>
					</div>
					<div
						className='relative col-span-7 flex flex-col justify-center gap-1.5 p-2.5'
						style={{ backgroundColor: preview.card, border: `1px solid ${preview.border}` }}>
						<span className='pointer-events-none absolute top-0 right-0 h-2 w-2 border-t-2 border-r-2 border-sky-400' />
						<span className='pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b-2 border-l-2 border-indigo-400' />
						<span className='pointer-events-none absolute top-0 left-1/2 h-[2px] w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-sky-400 to-transparent' />
						<div className='h-2 w-16 bg-sky-100/85' />
						<div className='h-1.5 w-24 bg-indigo-300/45' />
					</div>
				</div>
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

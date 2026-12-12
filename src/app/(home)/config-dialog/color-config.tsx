'use client'

import { Plus, Shuffle, XIcon } from 'lucide-react'
import { ColorPicker } from '@/components/color-picker'
import type { SiteContent } from '../stores/config-store'
import siteContent from '@/config/site-content.json'

interface ColorConfigProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

const DEFAULT_THEME_COLORS = siteContent.theme

type ThemeColorKey = keyof typeof DEFAULT_THEME_COLORS

const THEME_COLOR_ITEMS: Array<{ key: ThemeColorKey; label: string }> = [
	{ key: 'colorBrand', label: '品牌主色' },
	{ key: 'colorBrandSecondary', label: '品牌辅色' },
	{ key: 'colorPrimary', label: '正文主色' },
	{ key: 'colorSecondary', label: '辅助文字色' },
	{ key: 'colorBg', label: '页面底色' },
	{ key: 'colorBorder', label: '卡片边框色' },
	{ key: 'colorCard', label: '卡片背景色' },
	{ key: 'colorArticle', label: '文章底色' }
]

type ColorPreset = {
	name: string
	theme: Partial<SiteContent['theme']>
	backgroundColors: string[]
}

const COLOR_PRESETS: ColorPreset[] = [
	{
		name: '春暖',
		theme: {
			colorBrand: '#35bfab',
			colorBrandSecondary: '#1fc9e7',
			colorPrimary: '#334f52',
			colorSecondary: '#7b888e',
			colorBg: '#eeeeee',
			colorBorder: '#ffffff',
			colorCard: '#ffffff66',
			colorArticle: '#ffffffcc'
		},
		backgroundColors: ['#EDDD62', '#9EE7D1', '#84D68A', '#EDDD62', '#88E6E5', '#a7f3d0']
	},
	{
		name: '秋实',
		theme: {
			colorPrimary: '#4E3F42',
			colorBrand: '#de4331',
			colorBrandSecondary: '#FCC841',
			colorBg: '#f6efe7'
		},
		backgroundColors: ['#FCC841', '#DFEFFC', '#DEDE92', '#DE4331', '#FE9750', '#FCC841']
	},
	{
		name: '晴空',
		theme: {
			colorBrand: '#2fcbe7',
			colorPrimary: '#5B423F',
			colorSecondary: '#8b7667',
			colorBrandSecondary: '#eec25e',
			colorBg: '#d4e8f3',
			colorCard: '#ffffff99'
		},
		backgroundColors: ['#f7da3987', '#8fdbe9', '#fffef8']
	},
	{
		name: '深夜',
		theme: {
			colorBrand: '#2a48f3',
			colorPrimary: '#e6e8e8',
			colorSecondary: '#acadae',
			colorBrandSecondary: '#51d0b9',
			colorBg: '#0a051f',
			colorBorder: '#8a8a8a5e',
			colorCard: '#ffffff0e',
			colorArticle: '#6f6f6f33'
		},
		backgroundColors: ['#16007b']
	}
]

const CHECKERBOARD_BG = 'repeating-conic-gradient(#cbd5e1 0% 25%, #f8fafc 0% 50%) 50% / 8px 8px'

export function ColorConfig({ formData, setFormData }: ColorConfigProps) {
	const theme = formData.theme ?? DEFAULT_THEME_COLORS

	const handleThemeColorChange = (key: ThemeColorKey, value: string) => {
		setFormData(prev => ({
			...prev,
			theme: {
				...prev.theme,
				[key]: value
			}
		}))
	}

	const handleColorChange = (index: number, value: string) => {
		const newColors = [...formData.backgroundColors]
		newColors[index] = value
		setFormData({ ...formData, backgroundColors: newColors })
	}

	const generateRandomColor = () => {
		const randomChannel = () => Math.floor(Math.random() * 256)
		return `#${[randomChannel(), randomChannel(), randomChannel()]
			.map(channel => channel.toString(16).padStart(2, '0'))
			.join('')
			.toUpperCase()}`
	}

	const handleRandomizeColors = () => {
		const count = Math.floor(Math.random() * 5) + 4
		const backgroundColors = Array.from({ length: count }, () => generateRandomColor())
		const colorBrand = generateRandomColor()

		setFormData(prev => ({
			...prev,
			backgroundColors,
			theme: {
				...prev.theme,
				colorBrand
			}
		}))
	}

	const handleAddColor = () => {
		setFormData({
			...formData,
			backgroundColors: [...formData.backgroundColors, '#EDDD62']
		})
	}

	const handleRemoveColor = (index: number) => {
		if (formData.backgroundColors.length > 1) {
			const newColors = formData.backgroundColors.filter((_, i) => i !== index)
			setFormData({ ...formData, backgroundColors: newColors })
		}
	}

	const handlePresetChange = (preset: ColorPreset) => {
		setFormData(prev => ({
			...prev,
			backgroundColors: [...preset.backgroundColors],
			theme: {
				...prev.theme,
				...preset.theme
			}
		}))
	}

	return (
		<div className='space-y-4'>
			{/* 1. Theme Tokens */}
			<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<div className='mb-3 flex items-center justify-between'>
					<span className='text-sm font-semibold text-slate-900'>基础主题色</span>
					<span className='text-[11px] text-slate-400'>支持透明通道（棋盘格代表透明）</span>
				</div>
				<div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
					{THEME_COLOR_ITEMS.map(({ key, label }) => {
						const val = theme[key] ?? DEFAULT_THEME_COLORS[key]
						return (
							<div
								key={key}
								className='flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3 py-2 transition-colors hover:border-slate-300/80 hover:bg-slate-50'>
								<ColorPicker value={val} onChange={next => handleThemeColorChange(key, next)} />
								<div className='min-w-0 flex-1'>
									<div className='text-xs font-medium text-slate-800'>{label}</div>
									<div className='mt-0.5 truncate font-mono text-[11px] text-slate-400 uppercase'>{val}</div>
								</div>
							</div>
						)
					})}
				</div>
			</div>

			{/* 2. Ambient Bubble Colors */}
			<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<div className='mb-3 flex items-center justify-between gap-3'>
					<div>
						<div className='text-sm font-semibold text-slate-900'>流光气泡配色</div>
						<div className='mt-0.5 text-[11px] text-slate-400'>用于背景柔和光斑，可增删颜色</div>
					</div>
					<div className='flex gap-2'>
						<button
							type='button'
							onClick={handleRandomizeColors}
							className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50'>
							<Shuffle className='h-3 w-3' />
							随机配色
						</button>
						<button
							type='button'
							onClick={handleAddColor}
							className='inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50'>
							<Plus className='h-3.5 w-3.5' />
							添加
						</button>
					</div>
				</div>

				<div className='flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/75 p-3'>
					{formData.backgroundColors.map((color, index) => (
						<div key={index} className='group relative'>
							<ColorPicker value={color} onChange={value => handleColorChange(index, value)} />
							{formData.backgroundColors.length > 1 && (
								<button
									type='button'
									onClick={() => handleRemoveColor(index)}
									aria-label='移除颜色'
									className='absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 opacity-0 shadow-xs transition-opacity group-hover:opacity-100 hover:bg-red-50 hover:text-red-500'>
									<XIcon className='h-2.5 w-2.5' />
								</button>
							)}
						</div>
					))}
				</div>
			</div>

			{/* 3. Presets */}
			<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<div className='mb-3 text-sm font-semibold text-slate-900'>预设主题</div>
				<div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
					{COLOR_PRESETS.map(preset => {
						const previewBg = preset.theme.colorBg ?? DEFAULT_THEME_COLORS.colorBg
						return (
							<button
								key={preset.name}
								type='button'
								onClick={() => handlePresetChange(preset)}
								className='group flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-left transition-all hover:border-sky-300 hover:bg-white hover:shadow-xs'>
								<div className='flex items-center justify-between'>
									<span className='text-xs font-semibold text-slate-800'>{preset.name}</span>
									<span className='text-[11px] text-slate-400 opacity-0 transition-opacity group-hover:opacity-100'>点击应用</span>
								</div>
								<div
									className='flex items-center gap-1.5 rounded-lg p-2 ring-1 ring-black/8 ring-inset'
									style={{ backgroundColor: previewBg }}>
									<span
										className='relative h-6 w-6 shrink-0 overflow-hidden rounded-md shadow-xs'
										style={{ background: CHECKERBOARD_BG }}>
										<span
											className='absolute inset-0 block rounded-md ring-1 ring-black/15 ring-inset'
											style={{ backgroundColor: preset.theme.colorBrand ?? DEFAULT_THEME_COLORS.colorBrand }}
										/>
									</span>
									{preset.backgroundColors.map((color, index) => (
										<span
											key={index}
											className='relative h-6 w-6 shrink-0 overflow-hidden rounded-md shadow-xs'
											style={{ background: CHECKERBOARD_BG }}>
											<span
												className='absolute inset-0 block rounded-md ring-1 ring-black/15 ring-inset'
												style={{ backgroundColor: color }}
											/>
										</span>
									))}
								</div>
							</button>
						)
					})}
				</div>
			</div>
		</div>
	)
}

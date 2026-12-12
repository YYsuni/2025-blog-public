export type ThemeId = 'glass-sky' | 'glass-spring' | 'cyber-nexus' | 'monochrome-grid' | 'bamboo-ink'

export interface ThemeTokens {
	colorBrand: string
	colorBrandSecondary: string
	colorPrimary: string
	colorSecondary: string
	colorBg: string
	colorBorder: string
	colorCard: string
	colorArticle: string
}

export interface ThemePreset {
	id: ThemeId
	name: string
	subtitle: string
	tag: string
	isDark?: boolean
	useBubbles?: boolean
	backgroundColors: string[]
	tokens: ThemeTokens
	preview: {
		bg: string
		card: string
		border: string
		text: string
		muted: string
		accent: string
		accent2: string
		style: 'scifi' | 'monochrome' | 'bamboo' | 'glass-sky' | 'glass-spring'
	}
}

export const DEFAULT_THEME_ID: ThemeId = 'bamboo-ink'

export const THEME_PRESETS: ThemePreset[] = [
	{
		id: 'glass-sky',
		name: '晴空',
		subtitle: '经典晴空流光气泡与灵动大圆角毛玻璃，轻盈通透的原版氛围',
		tag: '经典 · 毛玻璃',
		useBubbles: true,
		backgroundColors: ['#f7da3987', '#8fdbe9', '#fffef8'],
		tokens: {
			colorBrand: '#2fcbe7',
			colorBrandSecondary: '#eec25e',
			colorPrimary: '#5B423F',
			colorSecondary: '#8b7667',
			colorBg: '#d4e8f3',
			colorBorder: '#ffffff',
			colorCard: '#ffffff99',
			colorArticle: '#ffffffcc'
		},
		preview: {
			bg: '#d4e8f3',
			card: 'rgba(255,255,255,0.72)',
			border: '#ffffff',
			text: '#5B423F',
			muted: '#8b7667',
			accent: '#2fcbe7',
			accent2: '#eec25e',
			style: 'glass-sky'
		}
	},
	{
		id: 'glass-spring',
		name: '春暖',
		subtitle: '经典春暖柔绿流光气泡与大圆角毛玻璃，清新柔和的春日感',
		tag: '经典 · 毛玻璃',
		useBubbles: true,
		backgroundColors: ['#EDDD62', '#9EE7D1', '#84D68A', '#EDDD62', '#88E6E5', '#a7f3d0'],
		tokens: {
			colorBrand: '#35bfab',
			colorBrandSecondary: '#1fc9e7',
			colorPrimary: '#334f52',
			colorSecondary: '#7b888e',
			colorBg: '#eeeeee',
			colorBorder: '#ffffff',
			colorCard: '#ffffff66',
			colorArticle: '#ffffffcc'
		},
		preview: {
			bg: '#eeeeee',
			card: 'rgba(255,255,255,0.68)',
			border: '#ffffff',
			text: '#334f52',
			muted: '#7b888e',
			accent: '#35bfab',
			accent2: '#EDDD62',
			style: 'glass-spring'
		}
	},
	{
		id: 'cyber-nexus',
		name: '星穹',
		subtitle: '3D 实时星环多面体画布 × 深空全息扫描面板，四角机甲能量折角',
		tag: '3D · 科幻终端',
		isDark: true,
		backgroundColors: ['#0F172A', '#1E1B4B', '#082F49'],
		tokens: {
			colorBrand: '#38BDF8',
			colorBrandSecondary: '#818CF8',
			colorPrimary: '#E2EEFF',
			colorSecondary: '#8BA2C4',
			colorBg: '#070B14',
			colorBorder: 'rgba(56, 189, 248, 0.28)',
			colorCard: 'rgba(11, 18, 34, 0.8)',
			colorArticle: 'rgba(10, 16, 30, 0.88)'
		},
		preview: {
			bg: '#070B14',
			card: 'rgba(13, 22, 40, 0.88)',
			border: 'rgba(56, 189, 248, 0.45)',
			text: '#E2EEFF',
			muted: '#7B93B8',
			accent: '#38BDF8',
			accent2: '#818CF8',
			style: 'scifi'
		}
	},
	{
		id: 'monochrome-grid',
		name: '素墨',
		subtitle: '纯粹冷灰阶与双层制图标尺画布 × 精装双框发丝线与四角定位点',
		tag: '灰度 · 精工线条',
		backgroundColors: ['#E8EAEF', '#F6F7F9', '#D6DAE2'],
		tokens: {
			colorBrand: '#181B20',
			colorBrandSecondary: '#525B6B',
			colorPrimary: '#14161A',
			colorSecondary: '#68707D',
			colorBg: '#E8EAEF',
			colorBorder: 'rgba(20, 22, 26, 0.22)',
			colorCard: '#F6F7F9',
			colorArticle: '#F8F9FB'
		},
		preview: {
			bg: '#E8EAEF',
			card: '#F6F7F9',
			border: 'rgba(20, 22, 26, 0.28)',
			text: '#14161A',
			muted: '#68707D',
			accent: '#181B20',
			accent2: '#525B6B',
			style: 'monochrome'
		}
	},
	{
		id: 'bamboo-ink',
		name: '墨竹',
		subtitle: '熟宣纸质感与群竹随风柔弯 × 垂墨五色留白，细墨竹节装帧',
		tag: '群竹 · 宣纸',
		backgroundColors: ['#E6E8E0', '#DCE2D8', '#EFEFE8'],
		tokens: {
			colorBrand: '#376B52',
			colorBrandSecondary: '#6F9E86',
			colorPrimary: '#1E2722',
			colorSecondary: '#5F6D65',
			colorBg: '#E6E8E0',
			colorBorder: 'rgba(30, 39, 34, 0.2)',
			colorCard: 'rgba(241, 242, 235, 0.8)',
			colorArticle: 'rgba(244, 245, 239, 0.92)'
		},
		preview: {
			bg: '#E6E8E0',
			card: 'rgba(241, 242, 235, 0.88)',
			border: 'rgba(30, 39, 34, 0.24)',
			text: '#1E2722',
			muted: '#5F6D65',
			accent: '#376B52',
			accent2: '#6F9E86',
			style: 'bamboo'
		}
	}
]

export function getThemePreset(themeId?: string | null): ThemePreset {
	return THEME_PRESETS.find(t => t.id === themeId) ?? THEME_PRESETS[0]
}

export function applyThemeToDocument(themeId?: string | null) {
	if (typeof document === 'undefined') return
	const preset = getThemePreset(themeId)
	const root = document.documentElement
	root.dataset.theme = preset.id

	const { tokens } = preset
	root.style.setProperty('--color-brand', tokens.colorBrand)
	root.style.setProperty('--color-brand-secondary', tokens.colorBrandSecondary)
	root.style.setProperty('--color-primary', tokens.colorPrimary)
	root.style.setProperty('--color-secondary', tokens.colorSecondary)
	root.style.setProperty('--color-bg', tokens.colorBg)
	root.style.setProperty('--color-border', tokens.colorBorder)
	root.style.setProperty('--color-card', tokens.colorCard)
	root.style.setProperty('--color-article', tokens.colorArticle)
}

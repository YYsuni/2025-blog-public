import { create } from 'zustand'
import siteContent from '@/config/site-content.json'
import cardStyles from '@/config/card-styles.json'
import { DEFAULT_THEME_ID, getThemePreset, type ThemeId } from '@/config/themes'

export type SiteContent = Omit<typeof siteContent, 'themeId'> & {
	themeId?: ThemeId
	avatarVersion?: number
	faviconVersion?: number
}
export type CardStyles = typeof cardStyles

export function getActiveThemeId(content?: Partial<SiteContent>): ThemeId {
	return getThemePreset(content?.themeId ?? DEFAULT_THEME_ID).id
}

export function getAvatarUrl(content?: Partial<SiteContent>): string {
	return content?.avatarVersion ? `/images/avatar.png?v=${content.avatarVersion}` : '/images/avatar.png'
}

export function getFaviconUrl(content?: Partial<SiteContent>): string {
	return content?.faviconVersion ? `/favicon.png?v=${content.faviconVersion}` : '/favicon.png'
}

interface ConfigStore {
	siteContent: SiteContent
	cardStyles: CardStyles
	regenerateKey: number
	configDialogOpen: boolean
	setSiteContent: (content: SiteContent) => void
	setCardStyles: (styles: CardStyles) => void
	resetSiteContent: () => void
	resetCardStyles: () => void
	regenerateBubbles: () => void
	setConfigDialogOpen: (open: boolean) => void
}

const initialSiteContent = siteContent as SiteContent

export const useConfigStore = create<ConfigStore>(set => ({
	siteContent: { ...initialSiteContent },
	cardStyles: { ...cardStyles },
	regenerateKey: 0,
	configDialogOpen: false,
	setSiteContent: (content: SiteContent) => {
		set({ siteContent: content })
	},
	setCardStyles: (styles: CardStyles) => {
		set({ cardStyles: styles })
	},
	resetSiteContent: () => {
		set({ siteContent: { ...initialSiteContent } })
	},
	resetCardStyles: () => {
		set({ cardStyles: { ...cardStyles } })
	},
	regenerateBubbles: () => {
		set(state => ({ regenerateKey: state.regenerateKey + 1 }))
	},
	setConfigDialogOpen: (open: boolean) => {
		set({ configDialogOpen: open })
	}
}))

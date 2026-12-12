import { create } from 'zustand'
import siteContent from '@/config/site-content.json'
import cardStyles from '@/config/card-styles.json'
import { DEFAULT_THEME_ID, type ThemeId } from '@/config/themes'

export type SiteContent = typeof siteContent & {
	themeId?: ThemeId
	avatarVersion?: number
	faviconVersion?: number
}
export type CardStyles = typeof cardStyles

export function getActiveThemeId(content?: Partial<SiteContent>): ThemeId {
	return content?.themeId ?? DEFAULT_THEME_ID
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

export const useConfigStore = create<ConfigStore>(set => ({
	siteContent: { ...siteContent },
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
		set({ siteContent: { ...siteContent } })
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

import { create } from 'zustand'
import siteContent from '@/config/site-content.json'
import { DEFAULT_THEME_ID, getThemePreset, type ThemeId } from '@/config/themes'

export type SiteContent = Omit<typeof siteContent, 'themeId'> & {
	themeId?: ThemeId
	avatarVersion?: number
	faviconVersion?: number
}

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
	regenerateKey: number
	configDialogOpen: boolean
	setSiteContent: (content: SiteContent) => void
	resetSiteContent: () => void
	regenerateBubbles: () => void
	setConfigDialogOpen: (open: boolean) => void
}

const initialSiteContent = siteContent as SiteContent

export const useConfigStore = create<ConfigStore>(set => ({
	siteContent: { ...initialSiteContent },
	regenerateKey: 0,
	configDialogOpen: false,
	setSiteContent: (content: SiteContent) => {
		set({ siteContent: content })
	},
	resetSiteContent: () => {
		set({ siteContent: { ...initialSiteContent } })
	},
	regenerateBubbles: () => {
		set(state => ({ regenerateKey: state.regenerateKey + 1 }))
	},
	setConfigDialogOpen: (open: boolean) => {
		set({ configDialogOpen: open })
	}
}))

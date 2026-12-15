import type React from 'react'
import { Image as ImageIcon, LayoutGrid, Link2, Palette, Sliders, User } from 'lucide-react'
import type { ArtImageUploads, BackgroundImageUploads, FileItem, SocialButtonImageUploads } from './site-settings'

export type SectionId = 'profile' | 'media' | 'social' | 'color' | 'layout' | 'preferences'

export const NAV_SECTIONS: Array<{
	id: SectionId
	label: string
	title: string
	desc: string
	icon: React.ComponentType<{ className?: string }>
}> = [
	{ id: 'profile', label: '基本资料', title: '基本资料', desc: '站点头像、浏览器图标、标题与备案信息', icon: User },
	{ id: 'media', label: '视觉素材', title: '视觉素材', desc: '管理首页首图插画与全站背景图片', icon: ImageIcon },
	{ id: 'social', label: '社交外链', title: '社交外链', desc: '配置首页展示的个人主页与联系方式', icon: Link2 },
	{ id: 'color', label: '主题风格', title: '主题风格', desc: '一键切换全局材质、线条、背景肌理与色彩氛围', icon: Palette },
	{ id: 'layout', label: '首页布局', title: '首页布局', desc: '开关首页卡片、进入拖拽排版或微调尺寸位置', icon: LayoutGrid },
	{ id: 'preferences', label: '功能偏好', title: '功能偏好', desc: '控制时钟、摘要展示、文章分类与编辑交互', icon: Sliders }
]

export const LIGHT_SETTINGS_VARS = {
	'--color-primary': '#0f172a',
	'--color-secondary': '#64748b',
	'--color-border': '#e2e8f0',
	'--color-card': '#ffffff',
	'--color-bg': '#f8fafc',
	'--color-brand': '#0ea5e9',
	'--color-brand-secondary': '#9ce4cd'
} as React.CSSProperties

export const DARK_SETTINGS_VARS = {
	'--color-primary': '#f5f4e7',
	'--color-secondary': '#b1ccca',
	'--color-border': 'rgba(156, 228, 205, 0.22)',
	'--color-card': '#153845',
	'--color-bg': '#102d39',
	'--color-brand': '#9ce4cd',
	'--color-brand-secondary': '#ffb9b6'
} as React.CSSProperties

export const FEATURE_SWITCHES: Array<{
	key: 'clockShowSeconds' | 'summaryInContent' | 'enableCategories' | 'hideEditButton' | 'isCachePem'
	label: string
	desc: string
}> = [
	{ key: 'clockShowSeconds', label: '时钟显示秒数', desc: '在首页时钟卡片中显示实时秒针数字' },
	{ key: 'summaryInContent', label: '正文顶部显示摘要', desc: '开启后在文章正文标题下方展示摘要，而非侧边栏' },
	{ key: 'enableCategories', label: '启用文章分类', desc: '在写作页与文章管理中开启分类字段' },
	{ key: 'hideEditButton', label: '隐藏页面编辑按钮', desc: '保持界面纯净，可通过 Ctrl/⌘ + , 快捷键进入编辑' },
	{ key: 'isCachePem', label: '会话缓存 PEM 密钥', desc: '加密保存在当前浏览器会话中，避免重复选择（存在一定风险）' }
]

export function revokeUploadUrls(
	faviconItem: FileItem | null,
	avatarItem: FileItem | null,
	artImageUploads: ArtImageUploads,
	backgroundImageUploads: BackgroundImageUploads,
	socialButtonImageUploads: SocialButtonImageUploads
) {
	if (faviconItem?.type === 'file') URL.revokeObjectURL(faviconItem.previewUrl)
	if (avatarItem?.type === 'file') URL.revokeObjectURL(avatarItem.previewUrl)
	for (const group of [artImageUploads, backgroundImageUploads, socialButtonImageUploads]) {
		for (const item of Object.values(group)) {
			if (item.type === 'file') URL.revokeObjectURL(item.previewUrl)
		}
	}
}

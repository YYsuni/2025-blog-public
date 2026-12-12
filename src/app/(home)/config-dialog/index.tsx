'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { Image as ImageIcon, LayoutGrid, Link2, Palette, Sliders, User } from 'lucide-react'
import { DialogModal } from '@/components/dialog-modal'
import { useAuthStore } from '@/hooks/use-auth'
import { getActiveThemeId, useConfigStore } from '../stores/config-store'
import { applyThemeToDocument, getThemePreset } from '@/config/themes'
import { pushSiteContent } from '../services/push-site-content'
import type { SiteContent, CardStyles } from '../stores/config-store'
import {
	ArtImagesSection,
	BackgroundImagesSection,
	BeianForm,
	FaviconAvatarUpload,
	SiteMetaForm,
	SocialButtonsSection,
	type ArtImageUploads,
	type BackgroundImageUploads,
	type FileItem,
	type SocialButtonImageUploads
} from './site-settings'
import { ThemeGallery } from './theme-gallery'
import { HomeLayout } from './home-layout'
import { Switch } from '@/components/ui'
import { cn } from '@/lib/utils'

function revokeUploadUrls(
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

interface ConfigDialogProps {
	open: boolean
	onClose: () => void
}

type SectionId = 'profile' | 'media' | 'social' | 'color' | 'layout' | 'preferences'

const NAV_SECTIONS: Array<{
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

const LIGHT_SETTINGS_VARS = {
	'--color-primary': '#0f172a',
	'--color-secondary': '#64748b',
	'--color-border': '#e2e8f0',
	'--color-card': '#ffffff',
	'--color-bg': '#f8fafc',
	'--color-brand': '#0ea5e9',
	'--color-brand-secondary': '#38bdf8'
} as React.CSSProperties

const DARK_SETTINGS_VARS = {
	'--color-primary': '#e2eeff',
	'--color-secondary': '#8ba2c4',
	'--color-border': 'rgba(56, 189, 248, 0.22)',
	'--color-card': '#131d31',
	'--color-bg': '#0b1220',
	'--color-brand': '#38bdf8',
	'--color-brand-secondary': '#818cf8'
} as React.CSSProperties

const FEATURE_SWITCHES: Array<{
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

export default function ConfigDialog({ open, onClose }: ConfigDialogProps) {
	const { isAuth, setPrivateKey } = useAuthStore()
	const { siteContent, setSiteContent, cardStyles, setCardStyles, regenerateBubbles } = useConfigStore()
	const [formData, setFormData] = useState<SiteContent>(siteContent)
	const [cardStylesData, setCardStylesData] = useState<CardStyles>(cardStyles)
	const [originalData, setOriginalData] = useState<SiteContent>(siteContent)
	const [originalCardStyles, setOriginalCardStyles] = useState<CardStyles>(cardStyles)
	const [isSaving, setIsSaving] = useState(false)
	const [activeSection, setActiveSection] = useState<SectionId>('profile')
	const keyInputRef = useRef<HTMLInputElement>(null)
	const [faviconItem, setFaviconItem] = useState<FileItem | null>(null)
	const [avatarItem, setAvatarItem] = useState<FileItem | null>(null)
	const [artImageUploads, setArtImageUploads] = useState<ArtImageUploads>({})
	const [backgroundImageUploads, setBackgroundImageUploads] = useState<BackgroundImageUploads>({})
	const [socialButtonImageUploads, setSocialButtonImageUploads] = useState<SocialButtonImageUploads>({})

	const resetUploadState = () => {
		setFaviconItem(null)
		setAvatarItem(null)
		setArtImageUploads({})
		setBackgroundImageUploads({})
		setSocialButtonImageUploads({})
	}

	useEffect(() => {
		if (open) {
			const current = { ...siteContent }
			const currentCardStyles = { ...cardStyles }
			setFormData(current)
			setCardStylesData(currentCardStyles)
			setOriginalData(current)
			setOriginalCardStyles(currentCardStyles)
			resetUploadState()
			setActiveSection('profile')
		}
	}, [open, siteContent, cardStyles])

	useEffect(() => {
		return () => {
			revokeUploadUrls(faviconItem, avatarItem, artImageUploads, backgroundImageUploads, socialButtonImageUploads)
		}
	}, [faviconItem, avatarItem, artImageUploads, backgroundImageUploads, socialButtonImageUploads])

	const handleChoosePrivateKey = async (file: File) => {
		try {
			const text = await file.text()
			setPrivateKey(text)
			await handleSave()
		} catch (error) {
			console.error('Failed to read private key:', error)
			toast.error('读取密钥文件失败')
		}
	}

	const handleSaveClick = () => {
		if (!isAuth) {
			keyInputRef.current?.click()
		} else {
			handleSave()
		}
	}

	const handleSave = async () => {
		setIsSaving(true)
		try {
			const originalArtImages = originalData.artImages ?? []
			const currentArtImages = formData.artImages ?? []
			const removedArtImages = originalArtImages.filter(orig => !currentArtImages.some(current => current.id === orig.id))

			const originalBackgroundImages = originalData.backgroundImages ?? []
			const currentBackgroundImages = formData.backgroundImages ?? []
			const removedBackgroundImages = originalBackgroundImages.filter(orig => !currentBackgroundImages.some(current => current.id === orig.id))

			const nextFormData: SiteContent = {
				...formData,
				...(avatarItem ? { avatarVersion: Date.now() } : {}),
				...(faviconItem ? { faviconVersion: Date.now() } : {})
			}

			await pushSiteContent(
				nextFormData,
				cardStylesData,
				faviconItem,
				avatarItem,
				artImageUploads,
				removedArtImages,
				backgroundImageUploads,
				removedBackgroundImages,
				socialButtonImageUploads
			)
			setSiteContent(nextFormData)
			setCardStyles(cardStylesData)
			applyThemeToDocument(getActiveThemeId(nextFormData))
			if (typeof document !== 'undefined' && nextFormData.faviconVersion) {
				const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
				if (link) link.href = `/favicon.png?v=${nextFormData.faviconVersion}`
			}
			resetUploadState()
			onClose()
		} catch (error: any) {
			console.error('Failed to save:', error)
			toast.error(`保存失败: ${error?.message || '未知错误'}`)
		} finally {
			setIsSaving(false)
		}
	}

	const handleCancel = () => {
		revokeUploadUrls(faviconItem, avatarItem, artImageUploads, backgroundImageUploads, socialButtonImageUploads)
		setSiteContent(originalData)
		setCardStyles(originalCardStyles)
		regenerateBubbles()
		if (typeof document !== 'undefined') {
			document.title = originalData.meta.title
			const metaDescription = document.querySelector('meta[name="description"]')
			if (metaDescription) {
				metaDescription.setAttribute('content', originalData.meta.description)
			}
		}
		applyThemeToDocument(getActiveThemeId(originalData))
		resetUploadState()
		onClose()
	}

	const handlePreview = () => {
		setSiteContent(formData)
		setCardStyles(cardStylesData)
		regenerateBubbles()

		if (typeof document !== 'undefined') {
			document.title = formData.meta.title
			const metaDescription = document.querySelector('meta[name="description"]')
			if (metaDescription) {
				metaDescription.setAttribute('content', formData.meta.description)
			}
		}
		applyThemeToDocument(getActiveThemeId(formData))
		onClose()
	}

	const currentMeta = NAV_SECTIONS.find(s => s.id === activeSection) || NAV_SECTIONS[0]
	const isDarkSettings = Boolean(getThemePreset(getActiveThemeId(formData)).isDark)
	const buttonText = isAuth ? '保存更改' : '导入密钥并保存'

	return (
		<>
			<input
				ref={keyInputRef}
				type='file'
				accept='.pem'
				className='hidden'
				onChange={async e => {
					const f = e.target.files?.[0]
					if (f) await handleChoosePrivateKey(f)
					if (e.currentTarget) e.currentTarget.value = ''
				}}
			/>

			<DialogModal
				open={open}
				onClose={handleCancel}
				style={isDarkSettings ? DARK_SETTINGS_VARS : LIGHT_SETTINGS_VARS}
				className={cn(
					'static! flex h-[82vh] max-h-[760px] w-[840px] max-w-[94vw] flex-col overflow-hidden rounded-[24px] border font-sans antialiased shadow-2xl md:flex-row',
					isDarkSettings
						? 'settings-dark border-sky-400/25 bg-[#0b1220] text-[#e2eeff]'
						: 'border-slate-200/90 bg-[#f8fafc] text-[#0f172a]'
				)}>
				{/* Left sidebar rail */}
				<aside className='flex shrink-0 flex-row gap-1 overflow-x-auto border-b border-slate-200/80 bg-[#eff3f7] p-3 md:w-[196px] md:flex-col md:border-r md:border-b-0 md:p-4'>
					<div className='mb-3 hidden px-2.5 pt-1 md:block'>
						<div className='text-primary text-sm font-semibold'>站点配置</div>
						<div className='mt-0.5 text-[11px] text-slate-500'>外观与偏好设置</div>
					</div>

					<nav className='flex flex-row gap-1 md:flex-col'>
						{NAV_SECTIONS.map(sec => {
							const Icon = sec.icon
							const isActive = activeSection === sec.id
							return (
								<button
									key={sec.id}
									type='button'
									onClick={() => setActiveSection(sec.id)}
									className={cn(
										'relative flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors md:text-[13px]',
										isActive ? 'text-primary' : 'text-slate-600 hover:bg-slate-200/55 hover:text-slate-900'
									)}>
									{isActive && (
										<motion.div
											layoutId='config-sidebar-active'
											transition={{ type: 'spring', stiffness: 460, damping: 34 }}
											className='absolute inset-0 rounded-xl bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
										/>
									)}
									<Icon className={cn('relative z-10 h-4 w-4 shrink-0', isActive ? 'text-brand' : 'text-slate-400')} />
									<span className='relative z-10 whitespace-nowrap'>{sec.label}</span>
								</button>
							)
						})}
					</nav>
				</aside>

				{/* Right content area */}
				<div className='flex min-h-0 flex-1 flex-col bg-[#f8fafc]'>
					{/* Section header */}
					<div className='shrink-0 border-b border-slate-200/75 bg-white/70 px-6 py-4 backdrop-blur-sm'>
						<h2 className='text-primary text-base font-semibold'>{currentMeta.title}</h2>
						<p className='mt-0.5 text-xs text-slate-500'>{currentMeta.desc}</p>
					</div>

					{/* Scrollable canvas */}
					<div className='scrollbar-none min-h-0 flex-1 overflow-y-auto px-6 py-5'>
						{activeSection === 'profile' && (
							<div className='space-y-4'>
								<FaviconAvatarUpload
									faviconItem={faviconItem}
									setFaviconItem={setFaviconItem}
									avatarItem={avatarItem}
									setAvatarItem={setAvatarItem}
								/>

								<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
									<div className='mb-3 text-sm font-semibold text-slate-900'>站点信息</div>
									<SiteMetaForm formData={formData} setFormData={setFormData} />
								</div>

								<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
									<div className='mb-3 text-sm font-semibold text-slate-900'>备案信息（可选）</div>
									<BeianForm formData={formData} setFormData={setFormData} />
								</div>
							</div>
						)}

						{activeSection === 'media' && (
							<div className='space-y-4'>
								<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
									<ArtImagesSection
										formData={formData}
										setFormData={setFormData}
										artImageUploads={artImageUploads}
										setArtImageUploads={setArtImageUploads}
									/>
								</div>
								<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
									<BackgroundImagesSection
										formData={formData}
										setFormData={setFormData}
										backgroundImageUploads={backgroundImageUploads}
										setBackgroundImageUploads={setBackgroundImageUploads}
									/>
								</div>
							</div>
						)}

						{activeSection === 'social' && (
							<div className='rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
								<SocialButtonsSection
									formData={formData}
									setFormData={setFormData}
									socialButtonImageUploads={socialButtonImageUploads}
									setSocialButtonImageUploads={setSocialButtonImageUploads}
								/>
							</div>
						)}

						{activeSection === 'color' && <ThemeGallery formData={formData} setFormData={setFormData} />}

						{activeSection === 'layout' && (
							<HomeLayout cardStylesData={cardStylesData} setCardStylesData={setCardStylesData} onClose={onClose} />
						)}

						{activeSection === 'preferences' && (
							<div className='divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
								{FEATURE_SWITCHES.map(item => (
									<div key={item.key} className='flex items-center justify-between gap-4 px-4 py-3.5'>
										<div className='min-w-0'>
											<div className='text-primary text-sm font-medium'>{item.label}</div>
											<div className='mt-0.5 text-xs text-slate-500'>{item.desc}</div>
										</div>
										<Switch
											checked={Boolean(formData[item.key])}
											onChange={checked => setFormData({ ...formData, [item.key]: checked })}
											size='sm'
											ariaLabel={item.label}
										/>
									</div>
								))}
							</div>
						)}
					</div>

					{/* Sticky footer action bar */}
					<div className='flex shrink-0 items-center justify-between gap-3 border-t border-slate-200/75 bg-white/85 px-6 py-3.5 backdrop-blur-sm'>
						<button
							type='button'
							onClick={handlePreview}
							className='rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50'>
							实时预览
						</button>

						<div className='flex items-center gap-2'>
							<button
								type='button'
								onClick={handleCancel}
								disabled={isSaving}
								className='rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50'>
								取消
							</button>
							<button
								type='button'
								onClick={handleSaveClick}
								disabled={isSaving}
								className='brand-btn px-5 py-1.5 text-xs font-medium disabled:opacity-50'>
								{isSaving ? '保存中...' : buttonText}
							</button>
						</div>
					</div>
				</div>
			</DialogModal>
		</>
	)
}

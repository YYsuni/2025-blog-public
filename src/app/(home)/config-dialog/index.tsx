'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { DialogModal } from '@/components/dialog-modal'
import { useAuthStore } from '@/hooks/use-auth'
import { getActiveThemeId, useConfigStore } from '@/stores/config-store'
import { applyThemeToDocument, getThemePreset } from '@/config/themes'
import { pushSiteContent } from '../services/push-site-content'
import type { SiteContent, CardStyles } from '@/stores/config-store'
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
import { PreferencesSection } from './preferences-section'
import { DARK_SETTINGS_VARS, LIGHT_SETTINGS_VARS, NAV_SECTIONS, revokeUploadUrls, type SectionId } from './constants'
import { cn } from '@/lib/utils'

interface ConfigDialogProps {
	open: boolean
	onClose: () => void
}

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

						{activeSection === 'preferences' && <PreferencesSection formData={formData} setFormData={setFormData} />}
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

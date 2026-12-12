'use client'

import { useRef, useState } from 'react'
import { Check, ImagePlus, Link2, Sparkles, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { hashFileSHA256 } from '@/lib/file-utils'
import { Input } from '@/components/ui/input'
import type { SiteContent } from '../../stores/config-store'
import type { BackgroundImageUploads } from './types'

interface BackgroundImagesSectionProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
	backgroundImageUploads: BackgroundImageUploads
	setBackgroundImageUploads: React.Dispatch<React.SetStateAction<BackgroundImageUploads>>
}

export function BackgroundImagesSection({ formData, setFormData, backgroundImageUploads, setBackgroundImageUploads }: BackgroundImagesSectionProps) {
	const backgroundInputRef = useRef<HTMLInputElement>(null)
	const [backgroundUrlInput, setBackgroundUrlInput] = useState('')

	const handleBackgroundFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (!file.type.startsWith('image/')) {
			toast.error('请选择图片文件')
			return
		}

		const hash = await hashFileSHA256(file)
		const ext = file.name.split('.').pop() || 'png'
		const id = hash
		const targetPath = `/images/background/${id}.${ext}`
		const previewUrl = URL.createObjectURL(file)

		setBackgroundImageUploads(prev => ({
			...prev,
			[id]: { type: 'file', file, previewUrl, hash }
		}))

		setFormData(prev => {
			const existing = (prev.backgroundImages ?? []) as Array<{ id: string; url: string }>
			const filtered = existing.filter(item => item.id !== id)
			const backgroundImages = [...filtered, { id, url: targetPath }]
			return {
				...prev,
				backgroundImages: backgroundImages as any,
				currentBackgroundImageId: prev.currentBackgroundImageId || id
			}
		})

		setBackgroundUrlInput('')
		if (e.currentTarget) e.currentTarget.value = ''
	}

	const handleBackgroundUrlSubmit = () => {
		if (!backgroundUrlInput.trim()) {
			toast.error('请输入图片 URL')
			return
		}

		const id = `url-${Date.now()}`
		setFormData(prev => {
			const existing = (prev.backgroundImages ?? []) as Array<{ id: string; url: string }>
			const backgroundImages = [...existing, { id, url: backgroundUrlInput.trim() }]
			return {
				...prev,
				backgroundImages: backgroundImages as any,
				currentBackgroundImageId: prev.currentBackgroundImageId || id
			}
		})

		setBackgroundUrlInput('')
	}

	const handleSetCurrentBackgroundImage = (id: string) => {
		setFormData(prev => ({
			...prev,
			currentBackgroundImageId: id
		}))
	}

	const handleClearBackgroundImage = () => {
		setFormData(prev => ({
			...prev,
			currentBackgroundImageId: ''
		}))
	}

	const handleRemoveBackgroundImage = (id: string) => {
		const uploadItem = backgroundImageUploads[id]
		if (uploadItem?.type === 'file') {
			URL.revokeObjectURL(uploadItem.previewUrl)
		}

		setBackgroundImageUploads(prev => {
			const next = { ...prev }
			delete next[id]
			return next
		})

		setFormData(prev => {
			const existing = (prev.backgroundImages ?? []) as Array<{ id: string; url: string }>
			const backgroundImages = existing.filter(item => item.id !== id)
			const isCurrent = prev.currentBackgroundImageId === id
			return {
				...prev,
				backgroundImages: backgroundImages as any,
				currentBackgroundImageId: isCurrent ? backgroundImages[0]?.id || '' : prev.currentBackgroundImageId
			}
		})
	}

	const validImages = ((formData.backgroundImages ?? []) as Array<{ id: string; url: string }>).filter(item => item.url && item.url.trim() !== '')
	const hasActiveBg = Boolean(formData.currentBackgroundImageId && formData.currentBackgroundImageId.trim())

	return (
		<div className='space-y-3.5'>
			<div className='flex items-center justify-between gap-3'>
				<div>
					<div className='text-sm font-semibold text-slate-900'>全站背景图</div>
					<div className='mt-0.5 text-[11px] text-slate-400'>
						{hasActiveBg ? '已启用自定义背景图' : '当前使用默认流光气泡背景'}
					</div>
				</div>
				<div className='flex items-center gap-2'>
					{hasActiveBg && (
						<button
							type='button'
							onClick={handleClearBackgroundImage}
							className='inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50'>
							<Sparkles className='h-3 w-3' />
							切回流光背景
						</button>
					)}
					<button
						type='button'
						onClick={() => backgroundInputRef.current?.click()}
						className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50'>
						<ImagePlus className='h-3.5 w-3.5' />
						上传图片
					</button>
				</div>
			</div>

			<input ref={backgroundInputRef} type='file' accept='image/*' className='hidden' onChange={handleBackgroundFileSelect} />

			<div className='grid grid-cols-3 gap-3 sm:grid-cols-4'>
				{validImages.map(item => {
					const isActive = formData.currentBackgroundImageId === item.id
					const uploadItem = backgroundImageUploads[item.id]
					const src = uploadItem?.type === 'file' ? uploadItem.previewUrl : item.url

					return (
						<div
							key={item.id}
							className={`group relative h-24 w-full overflow-hidden rounded-xl bg-slate-100 transition-all ${
								isActive ? 'ring-2 ring-sky-500 ring-offset-2' : 'ring-1 ring-slate-200/90 hover:ring-slate-300'
							}`}>
							<button type='button' onClick={() => handleSetCurrentBackgroundImage(item.id)} className='block h-full w-full'>
								<img src={src} alt='background preview' className='h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]' />
							</button>

							{isActive && (
								<span className='pointer-events-none absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-white shadow-sm'>
									<Check className='h-3 w-3 stroke-[2.5]' />
								</span>
							)}

							<button
								type='button'
								onClick={e => {
									e.stopPropagation()
									handleRemoveBackgroundImage(item.id)
								}}
								title='删除背景图'
								aria-label='删除背景图'
								className='absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-xs transition-all group-hover:opacity-100 hover:bg-red-500'>
								<Trash2 className='h-3 w-3' />
							</button>
						</div>
					)
				})}

				<button
					type='button'
					onClick={() => backgroundInputRef.current?.click()}
					className='flex h-24 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-slate-400 transition-colors hover:border-sky-400 hover:bg-sky-50/40 hover:text-sky-600'>
					<ImagePlus className='h-5 w-5' />
					<span className='text-[11px] font-medium'>添加背景</span>
				</button>
			</div>

			<div className='flex items-center gap-2'>
				<Input
					type='url'
					value={backgroundUrlInput}
					onChange={e => setBackgroundUrlInput(e.target.value)}
					onKeyDown={e => {
						if (e.key === 'Enter') {
							e.preventDefault()
							handleBackgroundUrlSubmit()
						}
					}}
					placeholder='或粘贴背景图片 URL...'
					className='flex-1 py-1.5 text-xs'
				/>
				<button
					type='button'
					onClick={handleBackgroundUrlSubmit}
					className='inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50'>
					<Link2 className='h-3.5 w-3.5' />
					添加
				</button>
			</div>
		</div>
	)
}

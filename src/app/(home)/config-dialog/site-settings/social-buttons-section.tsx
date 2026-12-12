'use client'

import { useRef } from 'react'
import { Reorder, useDragControls } from 'motion/react'
import { GripVertical, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import type { SiteContent } from '../../stores/config-store'
import { Select } from '@/components/select'
import { Input } from '@/components/ui/input'
import type { SocialButtonImageUploads } from './types'
import { hashFileSHA256 } from '@/lib/file-utils'

type SocialButtonType =
	| 'github'
	| 'juejin'
	| 'email'
	| 'link'
	| 'x'
	| 'tg'
	| 'wechat'
	| 'facebook'
	| 'tiktok'
	| 'instagram'
	| 'weibo'
	| 'xiaohongshu'
	| 'zhihu'
	| 'bilibili'
	| 'qq'

interface SocialButtonConfig {
	id: string
	type: SocialButtonType
	value: string
	label?: string
	order: number
}

interface SocialButtonsSectionProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
	socialButtonImageUploads: SocialButtonImageUploads
	setSocialButtonImageUploads: React.Dispatch<React.SetStateAction<SocialButtonImageUploads>>
}

const SOCIAL_TYPE_OPTIONS = [
	{ value: 'github', label: 'Github' },
	{ value: 'juejin', label: '掘金' },
	{ value: 'email', label: '邮箱' },
	{ value: 'x', label: 'X' },
	{ value: 'tg', label: 'Telegram' },
	{ value: 'wechat', label: '微信' },
	{ value: 'facebook', label: 'Facebook' },
	{ value: 'tiktok', label: 'TikTok' },
	{ value: 'instagram', label: 'Instagram' },
	{ value: 'weibo', label: '微博' },
	{ value: 'xiaohongshu', label: '小红书' },
	{ value: 'zhihu', label: '知乎' },
	{ value: 'bilibili', label: '哔哩哔哩' },
	{ value: 'qq', label: 'QQ' },
	{ value: 'link', label: '链接' }
]

interface SocialButtonRowProps {
	button: SocialButtonConfig
	uploadItem?: SocialButtonImageUploads[string]
	onUpdate: (id: string, updates: Partial<SocialButtonConfig>) => void
	onRemove: (id: string) => void
	onImageSelect: (buttonId: string, e: React.ChangeEvent<HTMLInputElement>) => void
	onRemoveImage: (buttonId: string) => void
}

function SocialButtonRow({ button, uploadItem, onUpdate, onRemove, onImageSelect, onRemoveImage }: SocialButtonRowProps) {
	const dragControls = useDragControls()
	const fileInputRef = useRef<HTMLInputElement>(null)
	const isQrType = button.type === 'wechat' || button.type === 'qq'
	const hasUploadedFile = uploadItem?.type === 'file'
	const hasSavedImage = Boolean(button.value && button.value.startsWith('/images/social-buttons/'))
	const previewSrc = hasUploadedFile ? uploadItem.previewUrl : hasSavedImage ? button.value : null

	return (
		<Reorder.Item
			value={button}
			dragListener={false}
			dragControls={dragControls}
			whileDrag={{ scale: 1.01, boxShadow: '0 10px 28px rgba(15, 23, 42, 0.12)', zIndex: 20 }}
			transition={{ type: 'spring', stiffness: 460, damping: 34 }}
			className='relative flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/75 px-2.5 py-2 transition-colors hover:border-slate-300/80 hover:bg-slate-50'>
			{/* Drag handle */}
			<button
				type='button'
				onPointerDown={e => dragControls.start(e)}
				title='按住拖拽排序'
				aria-label='拖拽排序'
				className='flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-600 active:cursor-grabbing'>
				<GripVertical className='h-4 w-4' />
			</button>

			<Select
				value={button.type}
				onChange={value => onUpdate(button.id, { type: value as SocialButtonType })}
				className='w-[96px] shrink-0'
				options={SOCIAL_TYPE_OPTIONS}
			/>

			{isQrType ? (
				<div className='flex min-w-0 flex-1 items-center gap-2'>
					<input ref={fileInputRef} type='file' accept='image/*' className='hidden' onChange={e => onImageSelect(button.id, e)} />

					{previewSrc && (
						<div className='group/img relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white'>
							<img src={previewSrc} alt='preview' className='h-full w-full object-cover' />
							<button
								type='button'
								onClick={() => onRemoveImage(button.id)}
								title='移除图片'
								className='absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity group-hover/img:opacity-100'>
								<X className='h-3.5 w-3.5' />
							</button>
						</div>
					)}

					<Input
						type='text'
						value={button.value}
						onChange={e => onUpdate(button.id, { value: e.target.value })}
						placeholder={button.type === 'wechat' ? '微信号或二维码链接' : 'QQ号或二维码链接'}
						className='min-w-0 flex-1 py-1.5 text-xs'
					/>

					<button
						type='button'
						onClick={() => fileInputRef.current?.click()}
						title='上传二维码图片'
						className='inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50'>
						<ImagePlus className='h-3.5 w-3.5' />
						<span className='max-sm:hidden'>{previewSrc ? '更换' : '传图'}</span>
					</button>
				</div>
			) : (
				<div className='flex min-w-0 flex-1 items-center gap-2'>
					<Input
						type={button.type === 'email' ? 'email' : 'url'}
						value={button.value}
						onChange={e => onUpdate(button.id, { value: e.target.value })}
						placeholder={button.type === 'email' ? 'example@email.com' : 'https://example.com'}
						className='min-w-0 flex-1 py-1.5 text-xs'
					/>

					{button.type !== 'email' && (
						<Input
							type='text'
							value={button.label || ''}
							onChange={e => onUpdate(button.id, { label: e.target.value })}
							placeholder='显示名称（可选）'
							className='w-28 shrink-0 py-1.5 text-xs sm:w-32'
						/>
					)}
				</div>
			)}

			<button
				type='button'
				onClick={() => onRemove(button.id)}
				title='删除'
				aria-label='删除社交按钮'
				className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500'>
				<Trash2 className='h-3.5 w-3.5' />
			</button>
		</Reorder.Item>
	)
}

export function SocialButtonsSection({ formData, setFormData, socialButtonImageUploads, setSocialButtonImageUploads }: SocialButtonsSectionProps) {
	const buttons = (formData.socialButtons || []) as SocialButtonConfig[]
	const sortedButtons = [...buttons].sort((a, b) => a.order - b.order)

	const handleAddButton = () => {
		const newId = `button-${Date.now()}`
		const maxOrder = sortedButtons.length > 0 ? sortedButtons[sortedButtons.length - 1].order : 0
		const newButton = {
			id: newId,
			type: 'link' as const,
			value: '',
			label: '',
			order: maxOrder + 1
		}
		setFormData(prev => ({
			...prev,
			socialButtons: [...(prev.socialButtons || []), newButton]
		}))
	}

	const handleUpdateButton = (id: string, updates: Partial<SocialButtonConfig>) => {
		setFormData(prev => ({
			...prev,
			socialButtons: (prev.socialButtons || []).map(btn => (btn.id === id ? { ...btn, ...updates, label: updates.label ?? btn.label ?? '' } : btn))
		}))
	}

	const handleRemoveButton = (id: string) => {
		setFormData(prev => ({
			...prev,
			socialButtons: (prev.socialButtons || [])
				.filter(btn => btn.id !== id)
				.map((btn, idx) => ({ ...btn, order: idx + 1, label: btn.label ?? '' }))
		}))
	}

	const handleReorder = (reordered: SocialButtonConfig[]) => {
		const updated = reordered.map((btn, idx) => ({
			...btn,
			order: idx + 1,
			label: btn.label ?? ''
		}))
		setFormData(prev => ({
			...prev,
			socialButtons: updated
		}))
	}

	const handleImageSelect = async (buttonId: string, e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (!file.type.startsWith('image/')) {
			toast.error('请选择图片文件')
			return
		}

		const hash = await hashFileSHA256(file)
		const ext = file.name.split('.').pop() || 'png'
		const targetPath = `/images/social-buttons/${hash}.${ext}`
		const previewUrl = URL.createObjectURL(file)

		setSocialButtonImageUploads(prev => ({
			...prev,
			[buttonId]: { type: 'file', file, previewUrl, hash }
		}))

		setFormData(prev => ({
			...prev,
			socialButtons: (prev.socialButtons || []).map(btn => (btn.id === buttonId ? { ...btn, value: targetPath } : btn))
		}))

		if (e.currentTarget) e.currentTarget.value = ''
	}

	const handleRemoveImage = (buttonId: string) => {
		const uploadItem = socialButtonImageUploads[buttonId]
		if (uploadItem?.type === 'file') {
			URL.revokeObjectURL(uploadItem.previewUrl)
		}

		setSocialButtonImageUploads(prev => {
			const next = { ...prev }
			delete next[buttonId]
			return next
		})

		setFormData(prev => ({
			...prev,
			socialButtons: (prev.socialButtons || []).map(btn => (btn.id === buttonId ? { ...btn, value: '' } : btn))
		}))
	}

	return (
		<div className='space-y-3'>
			<div className='flex items-center justify-between gap-3'>
				<div>
					<div className='text-sm font-semibold text-slate-900'>社交按钮列表</div>
					<div className='mt-0.5 text-[11px] text-slate-400'>按住每行左侧手柄可上下拖拽调整顺序</div>
				</div>
				<button
					type='button'
					onClick={handleAddButton}
					className='inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50'>
					<Plus className='h-3.5 w-3.5' />
					添加外链
				</button>
			</div>

			{sortedButtons.length === 0 ? (
				<div className='flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-8 text-center'>
					<p className='text-xs text-slate-400'>暂未配置社交按钮</p>
					<button
						type='button'
						onClick={handleAddButton}
						className='inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50'>
						<Plus className='h-3.5 w-3.5' />
						添加第一个外链
					</button>
				</div>
			) : (
				<Reorder.Group axis='y' values={sortedButtons} onReorder={handleReorder} className='space-y-2'>
					{sortedButtons.map(button => (
						<SocialButtonRow
							key={button.id}
							button={button}
							uploadItem={socialButtonImageUploads[button.id]}
							onUpdate={handleUpdateButton}
							onRemove={handleRemoveButton}
							onImageSelect={handleImageSelect}
							onRemoveImage={handleRemoveImage}
						/>
					))}
				</Reorder.Group>
			)}
		</div>
	)
}

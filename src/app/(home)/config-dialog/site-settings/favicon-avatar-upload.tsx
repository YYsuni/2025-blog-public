'use client'

import { useRef } from 'react'
import { RotateCcw, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { hashFileSHA256 } from '@/lib/file-utils'
import { getAvatarUrl, getFaviconUrl, useConfigStore } from '../../stores/config-store'
import type { FileItem } from './types'

interface FaviconAvatarUploadProps {
	faviconItem: FileItem | null
	setFaviconItem: React.Dispatch<React.SetStateAction<FileItem | null>>
	avatarItem: FileItem | null
	setAvatarItem: React.Dispatch<React.SetStateAction<FileItem | null>>
}

export function FaviconAvatarUpload({ faviconItem, setFaviconItem, avatarItem, setAvatarItem }: FaviconAvatarUploadProps) {
	const { siteContent } = useConfigStore()
	const faviconInputRef = useRef<HTMLInputElement>(null)
	const avatarInputRef = useRef<HTMLInputElement>(null)

	const handleFaviconFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (!file.type.startsWith('image/')) {
			toast.error('请选择图片文件')
			return
		}

		if (faviconItem?.type === 'file') URL.revokeObjectURL(faviconItem.previewUrl)
		const hash = await hashFileSHA256(file)
		const previewUrl = URL.createObjectURL(file)
		setFaviconItem({ type: 'file', file, previewUrl, hash })
		if (e.currentTarget) e.currentTarget.value = ''
	}

	const handleAvatarFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (!file.type.startsWith('image/')) {
			toast.error('请选择图片文件')
			return
		}

		if (avatarItem?.type === 'file') URL.revokeObjectURL(avatarItem.previewUrl)
		const hash = await hashFileSHA256(file)
		const previewUrl = URL.createObjectURL(file)
		setAvatarItem({ type: 'file', file, previewUrl, hash })
		if (e.currentTarget) e.currentTarget.value = ''
	}

	const clearAvatar = () => {
		if (avatarItem?.type === 'file') URL.revokeObjectURL(avatarItem.previewUrl)
		setAvatarItem(null)
	}

	const clearFavicon = () => {
		if (faviconItem?.type === 'file') URL.revokeObjectURL(faviconItem.previewUrl)
		setFaviconItem(null)
	}

	return (
		<div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
			{/* Card 1: Avatar */}
			<div className='flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<input ref={avatarInputRef} type='file' accept='image/*' className='hidden' onChange={handleAvatarFileSelect} />
				<button
					type='button'
					onClick={() => avatarInputRef.current?.click()}
					className='group relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200 transition-transform hover:scale-[1.03]'>
					<img
						src={avatarItem?.type === 'file' ? avatarItem.previewUrl : getAvatarUrl(siteContent)}
						alt='avatar'
						className='h-full w-full object-cover'
					/>
					<div className='absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100'>
						<Upload className='h-4 w-4 text-white' />
					</div>
				</button>

				<div className='min-w-0 flex-1'>
					<div className='flex items-center gap-2'>
						<span className='text-sm font-semibold text-slate-900'>站点头像</span>
						{avatarItem && (
							<span className='rounded-full bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-600'>待保存</span>
						)}
					</div>
					<p className='mt-0.5 text-[11px] text-slate-400'>首页中心与导航栏展示</p>
					<div className='mt-2.5 flex items-center gap-1.5'>
						<button
							type='button'
							onClick={() => avatarInputRef.current?.click()}
							className='inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100'>
							<Upload className='h-3 w-3' />
							更换
						</button>
						{avatarItem && (
							<button
								type='button'
								onClick={clearAvatar}
								title='撤销更换'
								className='inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600'>
								<RotateCcw className='h-3 w-3' />
								撤销
							</button>
						)}
					</div>
				</div>
			</div>

			{/* Card 2: Favicon */}
			<div className='flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<input ref={faviconInputRef} type='file' accept='image/*' className='hidden' onChange={handleFaviconFileSelect} />
				<button
					type='button'
					onClick={() => faviconInputRef.current?.click()}
					className='group relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-100 p-1.5 ring-1 ring-slate-200 transition-transform hover:scale-[1.03]'>
					<img
						src={faviconItem?.type === 'file' ? faviconItem.previewUrl : getFaviconUrl(siteContent)}
						alt='favicon'
						className='h-full w-full rounded-xl object-cover'
					/>
					<div className='absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100'>
						<Upload className='h-4 w-4 text-white' />
					</div>
				</button>

				<div className='min-w-0 flex-1'>
					<div className='flex items-center gap-2'>
						<span className='text-sm font-semibold text-slate-900'>浏览器图标</span>
						{faviconItem && (
							<span className='rounded-full bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-600'>待保存</span>
						)}
					</div>
					<p className='mt-0.5 text-[11px] text-slate-400'>标签页 Favicon 图标</p>
					<div className='mt-2.5 flex items-center gap-1.5'>
						<button
							type='button'
							onClick={() => faviconInputRef.current?.click()}
							className='inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100'>
							<Upload className='h-3 w-3' />
							更换
						</button>
						{faviconItem && (
							<button
								type='button'
								onClick={clearFavicon}
								title='撤销更换'
								className='inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600'>
								<RotateCcw className='h-3 w-3' />
								撤销
							</button>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}

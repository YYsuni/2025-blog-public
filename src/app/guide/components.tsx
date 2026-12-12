'use client'

import { useState } from 'react'
import { Check, ChevronDown, Copy, ZoomIn } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { DialogModal } from '@/components/dialog-modal'
import { cn } from '@/lib/utils'

export function CopySnippet({ code, label }: { code: string; label?: string }) {
	const [copied, setCopied] = useState(false)

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(code)
			setCopied(true)
			setTimeout(() => setCopied(false), 1800)
		} catch (error) {
			console.error('Copy failed:', error)
		}
	}

	return (
		<div className='overflow-hidden rounded-2xl border border-black/8 bg-white/75 backdrop-blur-sm'>
			{label && (
				<div className='text-secondary flex items-center justify-between border-b border-black/6 px-4 py-2 text-xs'>
					<span className='font-mono'>{label}</span>
					<button
						type='button'
						onClick={handleCopy}
						className='text-secondary hover:text-primary flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors hover:bg-black/5'>
						{copied ? <Check className='text-brand h-3.5 w-3.5' /> : <Copy className='h-3.5 w-3.5' />}
						<span>{copied ? '已复制' : '复制'}</span>
					</button>
				</div>
			)}
			<div className='relative'>
				{!label && (
					<button
						type='button'
						onClick={handleCopy}
						aria-label='复制代码'
						className='text-secondary hover:text-primary absolute top-2.5 right-2.5 flex items-center gap-1 rounded-lg border border-black/8 bg-white/85 px-2 py-1 text-xs transition-colors hover:bg-white'>
						{copied ? <Check className='text-brand h-3.5 w-3.5' /> : <Copy className='h-3.5 w-3.5' />}
						<span>{copied ? '已复制' : '复制'}</span>
					</button>
				)}
				<pre className='text-primary overflow-x-auto p-4 font-mono text-[13px] leading-relaxed'>
					<code>{code}</code>
				</pre>
			</div>
		</div>
	)
}

export function CopyInline({ value }: { value: string }) {
	const [copied, setCopied] = useState(false)

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(value)
			setCopied(true)
			setTimeout(() => setCopied(false), 1500)
		} catch (error) {
			console.error('Copy failed:', error)
		}
	}

	return (
		<button
			type='button'
			onClick={handleCopy}
			title='点击复制'
			className='group hover:border-brand/40 inline-flex items-center gap-1.5 rounded-lg border border-black/8 bg-white/80 px-2.5 py-1 font-mono text-xs transition-colors'>
			<span className='text-primary'>{value}</span>
			{copied ? (
				<Check className='text-brand h-3 w-3 shrink-0' />
			) : (
				<Copy className='text-secondary group-hover:text-brand h-3 w-3 shrink-0 transition-colors' />
			)}
		</button>
	)
}

export function GuideImage({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
	const [open, setOpen] = useState(false)

	return (
		<>
			<figure className='my-3 overflow-hidden rounded-2xl border border-black/8 bg-white/60'>
				<button
					type='button'
					onClick={() => setOpen(true)}
					className='group relative block w-full overflow-hidden text-left'>
					<img
						src={src}
						alt={alt}
						loading='lazy'
						className='w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]'
					/>
					<span className='pointer-events-none absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100'>
						<ZoomIn className='h-3.5 w-3.5' />
						点击放大
					</span>
				</button>
				{caption && <figcaption className='text-secondary border-t border-black/5 px-4 py-2 text-xs'>{caption}</figcaption>}
			</figure>

			<DialogModal open={open} onClose={() => setOpen(false)} className='max-w-none bg-transparent p-0'>
				<img src={src} alt={alt} className='max-h-[90vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl' />
			</DialogModal>
		</>
	)
}

export function AccordionItem({
	title,
	subtitle,
	defaultOpen = false,
	children
}: {
	title: string
	subtitle?: string
	defaultOpen?: boolean
	children: React.ReactNode
}) {
	const [open, setOpen] = useState(defaultOpen)

	return (
		<div className='overflow-hidden rounded-2xl border border-black/8 bg-white/60 transition-colors hover:bg-white/75'>
			<button
				type='button'
				onClick={() => setOpen(prev => !prev)}
				className='flex w-full items-center justify-between gap-4 px-5 py-4 text-left'>
				<div className='min-w-0'>
					<div className='text-primary text-sm font-semibold'>{title}</div>
					{subtitle && <div className='text-secondary mt-0.5 text-xs'>{subtitle}</div>}
				</div>
				<ChevronDown className={cn('text-secondary h-4 w-4 shrink-0 transition-transform duration-200', open && 'rotate-180')} />
			</button>

			<AnimatePresence initial={false}>
				{open && (
					<motion.div
						initial={{ height: 0, opacity: 0 }}
						animate={{ height: 'auto', opacity: 1 }}
						exit={{ height: 0, opacity: 0 }}
						transition={{ duration: 0.2, ease: 'easeOut' }}
						className='overflow-hidden'>
						<div className='border-t border-black/6 px-5 py-4 text-sm leading-relaxed'>{children}</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	)
}

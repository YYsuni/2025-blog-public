'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import dayjs from 'dayjs'
import {
	BookOpen,
	Compass,
	FileText,
	FolderGit2,
	Home,
	Image as ImageIcon,
	PenLine,
	Search,
	Share2,
	Sparkles,
	User,
	Wrench
} from 'lucide-react'
import { useBlogIndex } from '@/hooks/use-blog-index'
import { prefetchBlog } from '@/lib/load-blog'
import { cn } from '@/lib/utils'

type CommandItem =
	| {
			id: string
			type: 'nav'
			label: string
			subtitle?: string
			href: string
			keywords: string
			icon: React.ComponentType<{ className?: string }>
	  }
	| {
			id: string
			type: 'blog'
			slug: string
			label: string
			date: string
			tags: string[]
			summary?: string
			href: string
			keywords: string
	  }

const NAV_COMMANDS: Extract<CommandItem, { type: 'nav' }>[] = [
	{ id: 'nav-write', type: 'nav', label: '写新文章', subtitle: '打开写作编辑器', href: '/write', keywords: 'write new post blog 写作 新建', icon: PenLine },
	{ id: 'nav-home', type: 'nav', label: '首页', subtitle: '返回桌面卡片首页', href: '/', keywords: 'home index 首页 桌面', icon: Home },
	{ id: 'nav-blog', type: 'nav', label: '近期文章', subtitle: '浏览全部博客归档', href: '/blog', keywords: 'blog articles posts 博客 文章 归档', icon: BookOpen },
	{ id: 'nav-projects', type: 'nav', label: '我的项目', subtitle: '开源作品与项目展示', href: '/projects', keywords: 'projects github 项目', icon: FolderGit2 },
	{ id: 'nav-share', type: 'nav', label: '推荐分享', subtitle: '好物、工具与资源收集', href: '/share', keywords: 'share tools 分享 推荐', icon: Share2 },
	{ id: 'nav-bloggers', type: 'nav', label: '优秀博客', subtitle: '友链与喜欢的博主', href: '/bloggers', keywords: 'bloggers friends 友链 博客', icon: Compass },
	{ id: 'nav-snippets', type: 'nav', label: '碎碎念', subtitle: '日常灵感与片段', href: '/snippets', keywords: 'snippets notes 碎碎念 片段', icon: Sparkles },
	{ id: 'nav-pictures', type: 'nav', label: '相册', subtitle: '日常图片记录', href: '/pictures', keywords: 'pictures gallery 相册 图片', icon: ImageIcon },
	{ id: 'nav-toolbox', type: 'nav', label: '图片工具箱', subtitle: '本地图片处理工具', href: '/image-toolbox', keywords: 'image toolbox 工具 图片 压缩', icon: Wrench },
	{ id: 'nav-guide', type: 'nav', label: '部署与配置指南', subtitle: 'Vercel 部署、GitHub App 与站点配置教程', href: '/guide', keywords: 'guide docs readme setup deploy config 配置 部署 教程 指南', icon: BookOpen },
	{ id: 'nav-about', type: 'nav', label: '关于网站', subtitle: '关于我与站点信息', href: '/about', keywords: 'about me 关于', icon: User }
]

export function CommandPalette() {
	const router = useRouter()
	const [open, setOpen] = useState(false)
	const [query, setQuery] = useState('')
	const [activeIndex, setActiveIndex] = useState(0)
	const inputRef = useRef<HTMLInputElement>(null)
	const listRef = useRef<HTMLDivElement>(null)
	const { items: blogs } = useBlogIndex()

	// Global Cmd+K / Ctrl+K listener
	useEffect(() => {
		const onKeyDown = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault()
				if (!document.body.inert) setOpen(prev => !prev)
			} else if (e.key === 'Escape' && open) {
				e.preventDefault()
				setOpen(false)
			}
		}
		window.addEventListener('keydown', onKeyDown)
		return () => window.removeEventListener('keydown', onKeyDown)
	}, [open])

	useEffect(() => {
		if (open) {
			setQuery('')
			setActiveIndex(0)
			const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
			return () => window.clearTimeout(timer)
		}
	}, [open])

	const blogCommands = useMemo<Extract<CommandItem, { type: 'blog' }>[]>(() => {
		return [...blogs]
			.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
			.map(item => ({
				id: `blog-${item.slug}`,
				type: 'blog',
				slug: item.slug,
				label: item.title || item.slug,
				date: dayjs(item.date).format('YYYY-MM-DD'),
				tags: item.tags || [],
				summary: item.summary,
				href: `/blog/${item.slug}`,
				keywords: `${item.title || ''} ${item.slug} ${(item.tags || []).join(' ')} ${item.summary || ''}`.toLowerCase()
			}))
	}, [blogs])

	const results = useMemo<CommandItem[]>(() => {
		const q = query.trim().toLowerCase()
		if (!q) {
			return [...NAV_COMMANDS.slice(0, 5), ...blogCommands.slice(0, 8)]
		}

		const terms = q.split(/\s+/).filter(Boolean)
		const matches = (text: string) => terms.every(term => text.includes(term))

		const matchedBlogs = blogCommands.filter(b => matches(b.keywords)).slice(0, 12)
		const matchedNav = NAV_COMMANDS.filter(n => matches(`${n.label} ${n.subtitle || ''} ${n.keywords}`.toLowerCase()))

		return [...matchedBlogs, ...matchedNav]
	}, [query, blogCommands])

	useEffect(() => {
		setActiveIndex(0)
	}, [query])

	// Prefetch currently highlighted blog post for instant open
	useEffect(() => {
		if (!open) return
		const active = results[activeIndex]
		if (active?.type === 'blog') {
			prefetchBlog(active.slug)
		}
	}, [open, activeIndex, results])

	const handleSelect = (item: CommandItem) => {
		setOpen(false)
		router.push(item.href)
	}

	const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (results.length === 0) return

		if (e.key === 'ArrowDown') {
			e.preventDefault()
			setActiveIndex(prev => (prev + 1) % results.length)
		} else if (e.key === 'ArrowUp') {
			e.preventDefault()
			setActiveIndex(prev => (prev - 1 + results.length) % results.length)
		} else if (e.key === 'Enter') {
			e.preventDefault()
			const target = results[activeIndex]
			if (target) handleSelect(target)
		}
	}

	// Keep active item scrolled into view
	useEffect(() => {
		const el = listRef.current?.querySelector(`[data-cmd-index="${activeIndex}"]`)
		if (el) {
			el.scrollIntoView({ block: 'nearest' })
		}
	}, [activeIndex])

	return (
		<AnimatePresence>
			{open && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.14 }}
					className='fixed inset-0 z-[100] flex items-start justify-center bg-black/20 px-4 pt-[14vh] backdrop-blur-[2px]'
					onMouseDown={e => {
						if (e.target === e.currentTarget) setOpen(false)
					}}>
					<motion.div
						initial={{ opacity: 0, scale: 0.96, y: -8 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.97, y: -6 }}
						transition={{ duration: 0.16, ease: 'easeOut' }}
						className='w-full max-w-[560px] overflow-hidden rounded-2xl border border-white/80 bg-white/88 shadow-2xl backdrop-blur-xl'>
						<div className='flex items-center gap-3 border-b border-black/5 px-4 py-3.5'>
							<Search className='text-secondary h-4 w-4 shrink-0' />
							<input
								ref={inputRef}
								type='text'
								value={query}
								onChange={e => setQuery(e.target.value)}
								onKeyDown={handleInputKeyDown}
								placeholder='搜索文章标题、标签、摘要，或跳转页面...'
								className='text-primary placeholder:text-secondary/70 w-full bg-transparent text-sm outline-none'
							/>
							<kbd className='text-secondary hidden shrink-0 rounded-md border border-black/10 bg-black/[0.03] px-1.5 py-0.5 font-mono text-[11px] sm:inline-block'>
								ESC
							</kbd>
						</div>

						<div ref={listRef} className='max-h-[380px] overflow-y-auto p-2'>
							{results.length === 0 ? (
								<div className='text-secondary py-10 text-center text-sm'>没有找到匹配的文章或页面</div>
							) : (
								results.map((item, idx) => {
									const isActive = idx === activeIndex
									if (item.type === 'nav') {
										const Icon = item.icon
										return (
											<button
												key={item.id}
												type='button'
												data-cmd-index={idx}
												onMouseEnter={() => setActiveIndex(idx)}
												onClick={() => handleSelect(item)}
												className={cn(
													'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
													isActive ? 'bg-brand/12 text-primary' : 'text-primary/90 hover:bg-black/[0.04]'
												)}>
												<Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-brand' : 'text-secondary')} />
												<div className='min-w-0 flex-1'>
													<div className='truncate text-sm font-medium'>{item.label}</div>
													{item.subtitle && <div className='text-secondary truncate text-xs'>{item.subtitle}</div>}
												</div>
												<span className='text-secondary shrink-0 text-[11px]'>页面</span>
											</button>
										)
									}

									return (
										<button
											key={item.id}
											type='button'
											data-cmd-index={idx}
											onMouseEnter={() => {
												setActiveIndex(idx)
												prefetchBlog(item.slug)
											}}
											onClick={() => handleSelect(item)}
											className={cn(
												'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
												isActive ? 'bg-brand/12 text-primary' : 'text-primary/90 hover:bg-black/[0.04]'
											)}>
											<FileText className={cn('h-4 w-4 shrink-0', isActive ? 'text-brand' : 'text-secondary')} />
											<div className='min-w-0 flex-1'>
												<div className='truncate text-sm font-medium'>{item.label}</div>
												{item.tags.length > 0 && (
													<div className='text-secondary mt-0.5 flex flex-wrap gap-1.5 truncate text-xs'>
														{item.tags.slice(0, 4).map(tag => (
															<span key={tag}>#{tag}</span>
														))}
													</div>
												)}
											</div>
											<span className='text-secondary shrink-0 text-xs'>{item.date}</span>
										</button>
									)
								})
							)}
						</div>

						<div className='text-secondary flex items-center justify-between border-t border-black/5 px-4 py-2 text-[11px]'>
							<div className='flex items-center gap-3'>
								<span>↑↓ 选择</span>
								<span>↵ 打开</span>
							</div>
							<span>Ctrl / ⌘ + K 快速呼出</span>
						</div>
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>
	)
}

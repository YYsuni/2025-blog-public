'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowLeft, BookOpen, Bot, Check, ChevronsDownUp, ChevronsUpDown, ExternalLink, MessageCircle, Rocket, ShieldAlert } from 'lucide-react'
import GithubSVG from '@/svgs/github.svg'
import { cn } from '@/lib/utils'
import { ALL_SECTION_IDS, SECTIONS, STORAGE_KEY, TRACKABLE_IDS } from './data'
import { DeploySteps } from './deploy-steps'
import { UsageSteps } from './usage-steps'

export default function GuidePage() {
	const [completed, setCompleted] = useState<string[]>([])
	const [expandedIds, setExpandedIds] = useState<string[]>(['fork'])

	useEffect(() => {
		try {
			const raw = localStorage.getItem(STORAGE_KEY)
			if (raw) {
				const parsed = JSON.parse(raw)
				if (Array.isArray(parsed)) setCompleted(parsed)
			}
		} catch {
			// ignore storage errors
		}
	}, [])

	const toggleComplete = (id: string) => {
		setCompleted(prev => {
			const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
			} catch {
				// ignore storage errors
			}
			return next
		})
	}

	const toggleExpanded = (id: string) => {
		setExpandedIds(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]))
	}

	const jumpToSection = (id: string) => {
		setExpandedIds(prev => (prev.includes(id) ? prev : [...prev, id]))
		requestAnimationFrame(() => {
			document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
		})
	}

	const allExpanded = expandedIds.length === ALL_SECTION_IDS.length
	const toggleExpandAll = () => {
		setExpandedIds(allExpanded ? [] : [...ALL_SECTION_IDS])
	}

	const doneCount = TRACKABLE_IDS.filter(id => completed.includes(id)).length

	return (
		<div className='flex flex-col items-center px-6 pt-32 pb-20 max-sm:px-3'>
			<div className='w-full max-w-[860px] space-y-8'>
				{/* Back link */}
				<div className='flex items-center justify-between'>
					<Link
						href='/about'
						className='text-secondary hover:text-primary inline-flex items-center gap-1.5 rounded-full border bg-white/60 px-3.5 py-1.5 text-xs backdrop-blur-sm transition-colors hover:bg-white/85'>
						<ArrowLeft className='h-3.5 w-3.5' />
						返回关于本站
					</Link>
					<span className='text-secondary text-xs'>
						部署进度：{doneCount} / {TRACKABLE_IDS.length}
					</span>
				</div>

				{/* Hero */}
				<motion.header
					initial={{ opacity: 0, y: 16 }}
					animate={{ opacity: 1, y: 0 }}
					className='card relative overflow-hidden p-8 max-sm:p-6'>
					<div className='flex flex-wrap items-center gap-2'>
						<span className='bg-brand/15 text-brand inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium'>
							<BookOpen className='h-3.5 w-3.5' />
							2025 Blog 配置指南
						</span>
						<span className='text-secondary rounded-full border bg-white/60 px-3 py-1 text-xs'>零后端 · 纯静态 · GitHub 驱动</span>
					</div>

					<h1 className='text-primary mt-4 text-3xl font-bold tracking-tight max-sm:text-2xl'>5 分钟拥有属于你自己的 2025 Blog</h1>
					<p className='text-secondary mt-3 text-sm leading-relaxed sm:text-base'>
						无需服务器、无需数据库，甚至可以先不做本地开发。只需要 Fork 仓库、部署到 Vercel（或 Cloudflare Workers）、创建一个 GitHub App，即可在网页端直接写作、上传图片和可视化定制站点。
					</p>

					<div className='mt-6 flex flex-wrap items-center gap-3'>
						<button
							type='button'
							onClick={() => jumpToSection('fork')}
							className='brand-btn transition-transform hover:scale-[1.02]'>
							<Rocket className='h-4 w-4' />
							开始部署
						</button>
						<a
							href='https://github.com/YYsuni/2025-blog-public'
							target='_blank'
							rel='noreferrer'
							className='text-primary inline-flex items-center gap-2 rounded-xl border bg-white/75 px-4 py-2 text-sm font-medium transition-colors hover:bg-white'>
							<GithubSVG className='h-4 w-4' />
							GitHub 仓库
							<ExternalLink className='text-secondary h-3.5 w-3.5' />
						</a>
						<a
							href='https://qm.qq.com/q/spdpenr4k2'
							target='_blank'
							rel='noreferrer'
							className='text-primary inline-flex items-center gap-2 rounded-xl border bg-white/75 px-4 py-2 text-sm font-medium transition-colors hover:bg-white'>
							<MessageCircle className='text-brand h-4 w-4' />
							加入互助 QQ 群
						</a>
					</div>

					{/* AI + Security Callouts */}
					<div className='mt-6 space-y-3'>
						<div className='border-brand/25 bg-brand/8 text-primary flex items-start gap-3 rounded-2xl border px-4 py-3 text-xs leading-relaxed sm:text-sm'>
							<Bot className='text-brand mt-0.5 h-4 w-4 shrink-0' />
							<div>
								<span className='font-semibold'>推荐配合 AI 辅助：</span>
								仓库一直在持续迭代，部分早期截图与最新界面可能略有差异。遇到配置疑问、同步冲突或想魔改页面时，强烈建议直接用 AI 编程工具（如 Cursor、Antigravity、Claude Code、Codex 等）打开仓库，用自然语言让 AI 对照最新代码帮你修改。
							</div>
						</div>

						<div className='flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-50/75 px-4 py-3 text-xs leading-relaxed text-amber-900 sm:text-sm'>
							<ShieldAlert className='mt-0.5 h-4 w-4 shrink-0 text-amber-600' />
							<div>
								<span className='font-semibold'>安全提示：</span>
								本项目使用 GitHub App 管理仓库内容，请妥善保管后续生成的{' '}
								<code className='rounded bg-amber-900/10 px-1.5 py-0.5 font-mono text-xs'>Private Key (.pem)</code>
								，切勿上传到公开仓库或网络。
							</div>
						</div>
					</div>
				</motion.header>

				{/* Quick Navigation Bar */}
				<nav
					aria-label='配置步骤导航'
					className='sticky top-4 z-20 flex items-center justify-between gap-2 rounded-2xl border bg-white/80 p-2 shadow-sm backdrop-blur-md'>
					<div className='flex min-w-0 items-center gap-1.5 overflow-x-auto scrollbar-none'>
						{SECTIONS.map(section => {
							const isDone = completed.includes(section.id)
							const isOpen = expandedIds.includes(section.id)
							return (
								<button
									key={section.id}
									type='button'
									onClick={() => jumpToSection(section.id)}
									className={cn(
										'flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors',
										isDone
											? 'bg-brand/15 text-brand'
											: isOpen
												? 'bg-black/6 text-primary'
												: 'text-secondary hover:text-primary hover:bg-black/5'
									)}>
									{isDone ? (
										<Check className='h-3.5 w-3.5' />
									) : (
										<span className='font-mono opacity-70'>{section.step}</span>
									)}
									<span>{section.label}</span>
								</button>
							)
						})}
					</div>

					<button
						type='button'
						onClick={toggleExpandAll}
						className='text-secondary hover:text-primary flex shrink-0 items-center gap-1 rounded-xl border border-black/8 bg-white/75 px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white'>
						{allExpanded ? <ChevronsDownUp className='h-3.5 w-3.5' /> : <ChevronsUpDown className='h-3.5 w-3.5' />}
						<span className='max-sm:hidden'>{allExpanded ? '全部折叠' : '全部展开'}</span>
					</button>
				</nav>

				<DeploySteps
					expandedIds={expandedIds}
					completed={completed}
					onToggleExpand={toggleExpanded}
					onToggleComplete={toggleComplete}
				/>

				<UsageSteps expandedIds={expandedIds} onToggleExpand={toggleExpanded} />
			</div>
		</div>
	)
}

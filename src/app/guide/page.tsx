'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import {
	ArrowLeft,
	BookOpen,
	Bot,
	Check,
	CheckCircle2,
	ChevronDown,
	ChevronsDownUp,
	ChevronsUpDown,
	Circle,
	Code2,
	ExternalLink,
	GitFork,
	HeartHandshake,
	KeyRound,
	MessageCircle,
	PenLine,
	Rocket,
	Settings2,
	ShieldAlert,
	Sparkles,
	Trash2,
	Wrench
} from 'lucide-react'
import GithubSVG from '@/svgs/github.svg'
import { cn } from '@/lib/utils'
import { AccordionItem, CopyInline, CopySnippet, GuideImage } from './components'

const STORAGE_KEY = '2025-blog-guide-progress-v1'

const SECTIONS = [
	{ id: 'fork', step: '01', label: 'Fork 仓库', trackable: true },
	{ id: 'deploy', step: '02', label: '部署上线', trackable: true },
	{ id: 'github-app', step: '03', label: 'GitHub App', trackable: true },
	{ id: 'env', step: '04', label: '环境变量', trackable: true },
	{ id: 'usage', step: '05', label: '日常使用', trackable: false },
	{ id: 'ai-customize', step: '06', label: 'AI 辅助与定制', trackable: false },
	{ id: 'community', step: '07', label: '互助与友链', trackable: false }
] as const

const ALL_SECTION_IDS = SECTIONS.map(s => s.id)
const TRACKABLE_IDS = SECTIONS.filter(s => s.trackable).map(s => s.id)

const ENV_VARS = [
	{
		name: 'NEXT_PUBLIC_GITHUB_OWNER',
		required: true,
		defaultVal: 'yysuni',
		desc: '你的 GitHub 用户名（Fork 后仓库的所有者）'
	},
	{
		name: 'NEXT_PUBLIC_GITHUB_APP_ID',
		required: true,
		defaultVal: '-',
		desc: '上一步创建 GitHub App 后生成的 App ID'
	},
	{
		name: 'NEXT_PUBLIC_GITHUB_REPO',
		required: false,
		defaultVal: '2025-blog-public',
		desc: '仓库名，若未重命名仓库则无需修改'
	},
	{
		name: 'NEXT_PUBLIC_GITHUB_BRANCH',
		required: false,
		defaultVal: 'main',
		desc: '默认分支名，一般保持 main 即可'
	},
	{
		name: 'NEXT_PUBLIC_GITHUB_ENCRYPT_KEY',
		required: false,
		defaultVal: 'wudishiduomejimo',
		desc: '浏览器会话缓存 PEM 密钥时的加密盐值，建议自定义'
	},
	{
		name: 'NEXT_PUBLIC_SITE_URL',
		required: false,
		defaultVal: 'https://www.yysuni.com',
		desc: '你的正式站点域名，用于生成 RSS 订阅地址（sitemap 可另配 SITE_URL）'
	}
]

const CONSTS_SNIPPET = `export const GITHUB_CONFIG = {
\tOWNER: process.env.NEXT_PUBLIC_GITHUB_OWNER || 'yysuni',
\tREPO: process.env.NEXT_PUBLIC_GITHUB_REPO || '2025-blog-public',
\tBRANCH: process.env.NEXT_PUBLIC_GITHUB_BRANCH || 'main',
\tAPP_ID: process.env.NEXT_PUBLIC_GITHUB_APP_ID || '-',
\tENCRYPT_KEY: process.env.NEXT_PUBLIC_GITHUB_ENCRYPT_KEY || 'wudishiduomejimo',
} as const`

const AI_PROMPTS = [
	'帮我把 src/consts.ts 和 src/app/rss.xml/route.ts 里的默认仓库与域名改成我自己的信息',
	'帮我删掉 src/app/blog/page.tsx 底部指向原作者掘金的「更多」按钮',
	'帮我修改首页 src/app/(home)/hi-card.tsx 的问候文案和样式',
	'帮我同步上游仓库的最新提交，并处理可能的代码冲突'
]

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

				{/* Step 01: Fork */}
				<StepSection
					id='fork'
					step='01'
					title='Fork 项目到你的 GitHub'
					subtitle='将仓库复刻到自己名下，后续上游更新可直接同步最新功能'
					icon={<GitFork className='h-5 w-5' />}
					expanded={expandedIds.includes('fork')}
					onToggleExpand={() => toggleExpanded('fork')}
					completed={completed.includes('fork')}
					onToggleComplete={() => toggleComplete('fork')}>
					<p className='text-secondary text-sm leading-relaxed'>
						前往{' '}
						<a
							href='https://github.com/YYsuni/2025-blog-public'
							target='_blank'
							rel='noreferrer'
							className='text-brand font-medium underline-offset-4 hover:underline'>
							YYsuni/2025-blog-public
						</a>
						，点击右上角的 <strong className='text-primary'>Fork</strong> 按钮，将项目复刻到你自己的 GitHub 仓库中。
					</p>
					<GuideImage src='/blogs/readme/f8fb1af7c34a8cf8.webp' alt='Fork 仓库示意图' caption='点击右上角 Fork 按钮复刻项目' />
				</StepSection>

				{/* Step 02: Deploy */}
				<StepSection
					id='deploy'
					step='02'
					title='一键部署上线（以 Vercel 为例）'
					subtitle='先直接部署上线，环境变量等创建完 GitHub App 再填'
					icon={<Rocket className='h-5 w-5' />}
					expanded={expandedIds.includes('deploy')}
					onToggleExpand={() => toggleExpanded('deploy')}
					completed={completed.includes('deploy')}
					onToggleComplete={() => toggleComplete('deploy')}>
					<ol className='text-secondary list-decimal space-y-2 pl-5 text-sm leading-relaxed'>
						<li>
							登录{' '}
							<a
								href='https://vercel.com/new'
								target='_blank'
								rel='noreferrer'
								className='text-brand font-medium underline-offset-4 hover:underline'>
								Vercel
							</a>
							，点击 <strong className='text-primary'>Add New → Project</strong>，然后 <strong className='text-primary'>Import</strong> 你刚刚 Fork 的仓库。
						</li>
						<li>
							此时<strong className='text-primary'>无需修改任何配置</strong>，直接点击 <strong className='text-primary'>Deploy</strong>。
						</li>
						<li>
							等待约 60 秒部署完成，你会得到一个可访问的 Vercel 域名（例如{' '}
							<code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>https://2025-blog-public.vercel.app/</code>）。
						</li>
					</ol>

					<div className='grid gap-4 sm:grid-cols-2'>
						<GuideImage src='/blogs/readme/730266f17fab9717.png' alt='Vercel 导入项目' caption='1. 在 Vercel 中 Import 你的仓库' />
						<GuideImage src='/blogs/readme/95dee9a69154d0d0.png' alt='Vercel 直接点击部署' caption='2. 无需额外配置，直接点击 Deploy' />
					</div>

					<AccordionItem title='本地开发 & Cloudflare Workers 部署（可选）' subtitle='非开发者可以跳过，直接看下一步'>
						<p className='text-secondary mb-3'>项目使用 pnpm 管理依赖，本地开发默认运行在 2025 端口：</p>
						<CopySnippet code={`pnpm i\npnpm dev`} label='本地运行' />
						<p className='text-secondary mt-4 mb-3'>仓库也内置了 OpenNext / Wrangler 配置，如需部署到 Cloudflare Workers 可运行：</p>
						<CopySnippet code={`pnpm run build:cf\npnpm run deploy`} label='Cloudflare Workers' />
					</AccordionItem>
				</StepSection>

				{/* Step 03: GitHub App */}
				<StepSection
					id='github-app'
					step='03'
					title='创建 GitHub App 并授权仓库'
					subtitle='让网页端拥有安全提交文章与配置到你仓库的权限'
					icon={<KeyRound className='h-5 w-5' />}
					expanded={expandedIds.includes('github-app')}
					onToggleExpand={() => toggleExpanded('github-app')}
					completed={completed.includes('github-app')}
					onToggleComplete={() => toggleComplete('github-app')}>
					<div className='space-y-6'>
						{/* 3.1 */}
						<div className='space-y-2'>
							<h3 className='text-primary flex items-center gap-2 text-sm font-semibold'>
								<span className='bg-brand/15 text-brand flex h-5 w-5 items-center justify-center rounded-full font-mono text-xs'>1</span>
								进入 Developer Settings 新建 GitHub App
							</h3>
							<p className='text-secondary text-sm leading-relaxed'>
								打开 GitHub 个人设置（Settings），拉到左侧最底部点击 <strong className='text-primary'>Developer settings</strong> →{' '}
								<strong className='text-primary'>GitHub Apps</strong> → <strong className='text-primary'>New GitHub App</strong>。
							</p>
							<p className='text-secondary text-sm leading-relaxed'>
								<strong className='text-primary'>GitHub App name</strong> 和 <strong className='text-primary'>Homepage URL</strong> 随便填写即可；下方的{' '}
								<strong className='text-primary'>Webhook</strong> 请取消勾选关闭。
							</p>
							<div className='grid gap-4 sm:grid-cols-2'>
								<GuideImage src='/blogs/readme/0abb3b592cbedad6.png' alt='进入 Developer Settings' caption='Settings 最底部找到 Developer settings' />
								<GuideImage src='/blogs/readme/71dcd9cf8ec967c0.png' alt='填写基本信息并关闭 Webhook' caption='填写名称和主页地址，取消勾选 Webhook' />
							</div>
						</div>

						{/* 3.2 */}
						<div className='space-y-2'>
							<h3 className='text-primary flex items-center gap-2 text-sm font-semibold'>
								<span className='bg-brand/15 text-brand flex h-5 w-5 items-center justify-center rounded-full font-mono text-xs'>2</span>
								配置仓库读写权限并创建
							</h3>
							<p className='text-secondary text-sm leading-relaxed'>
								在 <strong className='text-primary'>Permissions → Repository permissions</strong> 中，只需要将 <strong className='text-primary'>Contents</strong> 设为{' '}
								<code className='bg-brand/10 text-brand rounded px-1.5 py-0.5 font-mono text-xs font-medium'>Read and write</code>
								，其它权限全部保持默认不用动。然后直接点击底部 <strong className='text-primary'>Create GitHub App</strong>。
							</p>
							<div className='grid gap-4 sm:grid-cols-2'>
								<GuideImage src='/blogs/readme/2be290016e56cd34.png' alt='设置 Contents 读写权限' caption='仅开启 Repository Contents 读写权限' />
								<GuideImage src='/blogs/readme/aa002e6805ab2d65.png' alt='点击创建 GitHub App' caption='点击 Create GitHub App 完成创建' />
							</div>
						</div>

						{/* 3.3 */}
						<div className='space-y-2'>
							<h3 className='text-primary flex items-center gap-2 text-sm font-semibold'>
								<span className='bg-brand/15 text-brand flex h-5 w-5 items-center justify-center rounded-full font-mono text-xs'>3</span>
								生成私钥（Private Key）并记下 App ID
							</h3>
							<p className='text-secondary text-sm leading-relaxed'>
								创建成功后，页面顶部会显示一个 <strong className='text-primary'>App ID</strong>，请先复制保存好。接着在页面下方生成并下载{' '}
								<strong className='text-primary'>Private Key</strong>（后缀为 <code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>.pem</code>
								的文件，以后在网页端保存文章和配置时都会用到它；如果弄丢了也可以随时回来重新生成）。
							</p>
						</div>

						{/* 3.4 */}
						<div className='space-y-2'>
							<h3 className='text-primary flex items-center gap-2 text-sm font-semibold'>
								<span className='bg-brand/15 text-brand flex h-5 w-5 items-center justify-center rounded-full font-mono text-xs'>4</span>
								将 App 安装并仅授权给当前博客仓库
							</h3>
							<p className='text-secondary text-sm leading-relaxed'>
								切换到左侧菜单的 <strong className='text-primary'>Install App</strong>，点击安装。为了安全，这里请务必选择{' '}
								<strong className='text-primary'>Only select repositories</strong>，并<strong className='text-primary'>只勾选你的博客仓库</strong>，然后点击 Install 完成授权。
							</p>
							<div className='grid gap-4 sm:grid-cols-2'>
								<GuideImage src='/blogs/readme/c122b1585bb7a46a.png' alt='切换到 Install App' caption='切换到 Install App 页面' />
								<GuideImage src='/blogs/readme/2cf1cee3b04326f1.png' alt='仅授权当前博客仓库' caption='务必只选择你的博客仓库进行授权' />
							</div>
						</div>
					</div>
				</StepSection>

				{/* Step 04: Env vars & Redeploy */}
				<StepSection
					id='env'
					step='04'
					title='配置环境变量并重新部署'
					subtitle='告诉前端把内容推送到哪个仓库，配置后需重新部署生效'
					icon={<Settings2 className='h-5 w-5' />}
					expanded={expandedIds.includes('env')}
					onToggleExpand={() => toggleExpanded('env')}
					completed={completed.includes('env')}
					onToggleComplete={() => toggleComplete('env')}>
					<p className='text-secondary text-sm leading-relaxed'>
						回到 Vercel 项目面板，进入 <strong className='text-primary'>Settings → Environment Variables</strong>。通常只需要添加{' '}
						<strong className='text-primary'>OWNER</strong> 和 <strong className='text-primary'>APP_ID</strong> 两个必填变量即可（点击变量名可直接复制）：
					</p>

					<div className='overflow-hidden rounded-2xl border border-black/8 bg-white/70'>
						<div className='divide-y divide-black/6'>
							{ENV_VARS.map(item => (
								<div key={item.name} className='flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
									<div className='flex flex-wrap items-center gap-2'>
										<CopyInline value={item.name} />
										{item.required ? (
											<span className='bg-brand/15 text-brand rounded-full px-2 py-0.5 text-[11px] font-medium'>必填</span>
										) : (
											<span className='text-secondary rounded-full bg-black/5 px-2 py-0.5 text-[11px]'>可选</span>
										)}
									</div>
									<div className='text-secondary text-xs sm:text-right'>
										<span>{item.desc}</span>
										{!item.required && <span className='ml-1.5 font-mono opacity-75'>(默认: {item.defaultVal})</span>}
									</div>
								</div>
							))}
						</div>
					</div>

					<AccordionItem title='不想配环境变量？也可以直接改 src/consts.ts' subtitle='由于这些值都是公开的，直接修改代码文件同样有效'>
						<p className='text-secondary mb-3'>
							打开仓库中的 <code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>src/consts.ts</code>，将默认值替换为你的信息：
						</p>
						<CopySnippet code={CONSTS_SNIPPET} label='src/consts.ts' />
					</AccordionItem>

					<p className='text-secondary text-sm leading-relaxed'>
						添加完环境变量后，需要<strong className='text-primary'>手动重新部署一次</strong>（在 Vercel 的 Deployments 页面点击 Redeploy，或向仓库 push 一次提交）让新配置生效。
					</p>

					<div className='grid gap-4 sm:grid-cols-2'>
						<GuideImage src='/blogs/readme/c5a049d737848abf.png' alt='在 Vercel 添加环境变量' caption='在 Vercel 项目设置中填入环境变量' />
						<GuideImage src='/blogs/readme/59a802ed8d1c3a13.png' alt='手动触发重新部署' caption='完成后手动触发一次 Redeploy 使配置生效' />
					</div>

					<div className='bg-brand/10 border-brand/20 text-primary flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm leading-relaxed'>
						<Sparkles className='text-brand mt-0.5 h-4 w-4 shrink-0' />
						<div>
							<strong>部署完成！</strong>现在你可以直接在网页端编辑内容了。注意：前端提示提交成功后，需要等待 Vercel 后台自动构建完成，再刷新页面才能看到线上更新。
						</div>
					</div>
				</StepSection>

				{/* Step 05: Daily Usage */}
				<StepSection
					id='usage'
					step='05'
					title='日常使用：清理、可视化配置与写作'
					subtitle='大部分页面右上角都有编辑按钮（或按 Ctrl/⌘ + , 快捷进入），导入 .pem 私钥即可提交'
					icon={<PenLine className='h-5 w-5' />}
					expanded={expandedIds.includes('usage')}
					onToggleExpand={() => toggleExpanded('usage')}>
					<div className='grid gap-4 sm:grid-cols-3'>
						<div className='rounded-2xl border border-black/8 bg-white/65 p-4'>
							<div className='bg-brand/12 text-brand mb-3 flex h-9 w-9 items-center justify-center rounded-xl'>
								<Trash2 className='h-4 w-4' />
							</div>
							<h3 className='text-primary text-sm font-semibold'>1. 清理示例文章</h3>
							<p className='text-secondary mt-1.5 text-xs leading-relaxed'>
								建好站点后建议先清理原作者的演示文章。前往{' '}
								<Link href='/blog' className='text-brand hover:underline'>
									文章列表
								</Link>
								，点击右上角编辑即可按年全选或批量删除。
							</p>
						</div>

						<div className='rounded-2xl border border-black/8 bg-white/65 p-4'>
							<div className='bg-brand/12 text-brand mb-3 flex h-9 w-9 items-center justify-center rounded-xl'>
								<Settings2 className='h-4 w-4' />
							</div>
							<h3 className='text-primary text-sm font-semibold'>2. 六大可视化配置</h3>
							<p className='text-secondary mt-1.5 text-xs leading-relaxed'>
								首页按 <code className='rounded bg-black/5 px-1 font-mono'>Ctrl/⌘ + ,</code> 或点击配置按钮，即可在线修改基本资料、视觉素材、社交外链、5 套主题风格、首页卡片开关与拖拽排版、功能偏好。
							</p>
						</div>

						<div className='rounded-2xl border border-black/8 bg-white/65 p-4'>
							<div className='bg-brand/12 text-brand mb-3 flex h-9 w-9 items-center justify-center rounded-xl'>
								<PenLine className='h-4 w-4' />
							</div>
							<h3 className='text-primary text-sm font-semibold'>3. Tiptap 写作与传图</h3>
							<p className='text-secondary mt-1.5 text-xs leading-relaxed'>
								写作页（<Link href='/write' className='text-brand hover:underline'>/write</Link>）支持所见即所得与 Markdown 粘贴，可直接在侧边栏上传图片/附件或拖入编辑区；传图前建议先用{' '}
								<Link href='/image-toolbox' className='text-brand hover:underline'>
									图片工具箱
								</Link>{' '}
								压缩（宽 ≤ 1200px）。
							</p>
						</div>
					</div>

					<div className='text-secondary rounded-2xl border border-black/8 bg-white/60 px-4 py-3 text-xs leading-relaxed'>
						<strong className='text-primary'>效率小贴士：</strong>任意页面按{' '}
						<code className='rounded bg-black/5 px-1.5 py-0.5 font-mono'>Ctrl / ⌘ + K</code> 可呼出全局命令面板，快速搜索文章或跳转到碎碎念（
						<Link href='/snippets' className='text-brand hover:underline'>/snippets</Link>）、相册（
						<Link href='/pictures' className='text-brand hover:underline'>/pictures</Link>）、项目、分享、图片工具箱等页面。
					</div>

					<GuideImage src='/blogs/readme/cddb4710e08a5069.png' alt='首页配置按钮位置' caption='首页配置入口参考（也可在首页直接按 Ctrl/⌘ + , 打开最新配置面板）' />
				</StepSection>

				{/* Step 06: AI-assisted Customization */}
				<StepSection
					id='ai-customize'
					step='06'
					title='进阶定制与 AI 辅助（强烈推荐）'
					subtitle='仓库结构已历经多次升级，比起手动对照旧截图改代码，直接让 AI 帮你改更快也更准确'
					icon={<Code2 className='h-5 w-5' />}
					expanded={expandedIds.includes('ai-customize')}
					onToggleExpand={() => toggleExpanded('ai-customize')}>
					<div className='border-brand/20 bg-brand/8 space-y-3 rounded-2xl border p-5'>
						<div className='text-primary flex items-center gap-2 text-sm font-semibold'>
							<Bot className='text-brand h-4 w-4' />
							不会写代码也没关系，直接把需求告诉 AI
						</div>
						<p className='text-secondary text-xs leading-relaxed sm:text-sm'>
							现在用 <strong className='text-primary'>Cursor、Antigravity、Claude Code、Codex、Windsurf</strong> 等 AI 编程工具打开你 Fork 下来的仓库，AI 会直接读取最新文件结构帮你完成修改、排查报错甚至合并上游更新。你可以直接复制下面这些话发给 AI：
						</p>
						<div className='grid gap-2 sm:grid-cols-2'>
							{AI_PROMPTS.map(prompt => (
								<div key={prompt} className='flex items-start justify-between gap-2 rounded-xl border border-black/8 bg-white/80 p-3 text-xs leading-relaxed'>
									<span className='text-primary'>{prompt}</span>
								</div>
							))}
						</div>
					</div>

					<div className='space-y-3'>
						<AccordionItem title='首页卡片与布局文件位置' subtitle='src/app/(home)/ 目录（大部分卡片已支持网页端开关与拖拽）'>
							<p className='text-secondary mb-2'>
								现在首页的大部分卡片开关、位置拖拽、主题配色和头像资料都可以直接在网页端配置面板完成。如果你想改某张卡片的文案或结构，代码都在{' '}
								<code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>src/app/(home)</code> 目录（入口为{' '}
								<code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>src/app/(home)/page.tsx</code>），例如中间的问候卡片是{' '}
								<code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>hi-card.tsx</code>。
							</p>
							<div className='grid gap-4 sm:grid-cols-2'>
								<GuideImage src='/blogs/readme/011679cd9bf73602.png' alt='首页目录结构' caption='src/app/(home) 目录示意图（早期截图，新版已新增备案卡等组件）' />
								<GuideImage src='/blogs/readme/20b0791d012163ee.png' alt='修改 HiCard 内容' caption='以 hi-card.tsx 为例修改首页卡片内容' />
							</div>
						</AccordionItem>

						<AccordionItem title='修改全局导航栏 Card' subtitle='src/components/nav-card.tsx'>
							<p className='text-secondary mb-3'>
								导航栏在全站所有页面共享，位于 <code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>src/components/nav-card.tsx</code>，可在这里增删导航项或修改名称。
							</p>
							<GuideImage src='/blogs/readme/9780c38f886322fd.png' alt='全局导航栏组件位置' caption='全局导航卡片位于 src/components 目录' />
						</AccordionItem>

						<AccordionItem title='移除文章列表页底部的「更多」外链按钮' subtitle='src/app/blog/page.tsx'>
							<p className='text-secondary mb-3'>
								文章列表页底部默认带有一个指向原作者掘金主页的「更多」按钮，位于{' '}
								<code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>src/app/blog/page.tsx</code> 底部，直接删除对应代码块或让 AI 帮你移除即可。
							</p>
							<GuideImage src='/blogs/readme/a190410a273b2bea.png' alt='移除文章列表更多按钮' caption='删除 src/app/blog/page.tsx 中对应按钮代码' />
						</AccordionItem>

						<AccordionItem title='主题配色与站点默认配置' subtitle='src/config/site-content.json & src/config/themes.ts'>
							<p className='text-secondary'>
								站点的文字资料、社交按钮、当前主题 ID 与背景图保存在 <code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>src/config/site-content.json</code>；5 套内置主题预设（晴空、春意、赛博、极简网格、水墨竹韵）定义在{' '}
								<code className='rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs'>src/config/themes.ts</code>。旧版的全局 Liquid Grass 特效已迁移至文章内展示，无需手动移除。
							</p>
						</AccordionItem>
					</div>
				</StepSection>

				{/* Step 07: Community & Links */}
				<StepSection
					id='community'
					step='07'
					title='互助交流群 & 交换友链'
					subtitle='遇到同步更新、合并代码或配置问题，欢迎来群里一起交流'
					icon={<HeartHandshake className='h-5 w-5' />}
					expanded={expandedIds.includes('community')}
					onToggleExpand={() => toggleExpanded('community')}>
					<div className='grid gap-4 sm:grid-cols-2'>
						<div className='flex flex-col justify-between rounded-2xl border border-black/8 bg-white/65 p-5'>
							<div>
								<div className='text-primary flex items-center gap-2 text-sm font-semibold'>
									<MessageCircle className='text-brand h-4 w-4' />
									非程序员互助 QQ 群
								</div>
								<p className='text-secondary mt-2 text-xs leading-relaxed'>
									对于非程序员朋友，同步上游代码、解决合并冲突可能会让人手足无措。除了借助 AI 帮忙，也欢迎先加入 QQ 群交流（微信群二维码容易过期，进 QQ 群后联系群主即可拉你进微信群）。
								</p>
							</div>
							<a
								href='https://qm.qq.com/q/spdpenr4k2'
								target='_blank'
								rel='noreferrer'
								className='brand-btn mt-4 w-fit'>
								加入 QQ 互助群
								<ExternalLink className='h-3.5 w-3.5' />
							</a>
						</div>

						<div className='flex flex-col justify-between rounded-2xl border border-black/8 bg-white/65 p-5'>
							<div>
								<div className='text-primary flex items-center gap-2 text-sm font-semibold'>
									<Wrench className='text-brand h-4 w-4' />
									欢迎提交友链 PR
								</div>
								<p className='text-secondary mt-2 text-xs leading-relaxed'>
									既然已经看到这里，相信你也搭建好或拥有了自己的博客！欢迎提一个友链 PR 把你的站点展示在这里，我还会主观给你的博客打分评价 😁
								</p>
							</div>
							<div className='mt-4 flex flex-wrap gap-2'>
								<Link
									href='/bloggers'
									className='text-primary inline-flex items-center gap-1.5 rounded-xl border bg-white/85 px-3.5 py-2 text-xs font-medium transition-colors hover:bg-white'>
									逛逛优秀博客
								</Link>
								<a
									href='https://github.com/YYsuni/2025-blog-public/pulls'
									target='_blank'
									rel='noreferrer'
									className='text-primary inline-flex items-center gap-1.5 rounded-xl border bg-white/85 px-3.5 py-2 text-xs font-medium transition-colors hover:bg-white'>
									提交友链 PR
									<ExternalLink className='text-secondary h-3 w-3' />
								</a>
							</div>
						</div>
					</div>

					<blockquote className='border-brand/50 text-secondary rounded-r-2xl border-l-4 bg-white/55 px-5 py-4 text-sm leading-relaxed'>
						希望越来越多的非程序员朋友加入 Blogger 行列，Web Blog 还是很好玩的，属于你自己的小世界。
						<br />
						<strong className='text-primary'>游戏资产不一定属于你，你只有使用权；但这个 Blog 的网站、内容、仓库一定是属于你的。</strong>
					</blockquote>
				</StepSection>
			</div>
		</div>
	)
}

function StepSection({
	id,
	step,
	title,
	subtitle,
	icon,
	expanded,
	onToggleExpand,
	completed,
	onToggleComplete,
	children
}: {
	id: string
	step: string
	title: string
	subtitle: string
	icon: React.ReactNode
	expanded: boolean
	onToggleExpand: () => void
	completed?: boolean
	onToggleComplete?: () => void
	children: React.ReactNode
}) {
	return (
		<motion.section
			id={id}
			initial={{ opacity: 0, y: 12 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: '-40px' }}
			transition={{ duration: 0.25 }}
			className='card relative scroll-mt-24 overflow-hidden p-0'>
			<div
				role='button'
				tabIndex={0}
				aria-expanded={expanded}
				onClick={onToggleExpand}
				onKeyDown={e => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault()
						onToggleExpand()
					}
				}}
				className='flex cursor-pointer items-center justify-between gap-4 p-6 transition-colors hover:bg-white/30 max-sm:p-5'>
				<div className='flex min-w-0 items-start gap-3.5'>
					<div className='bg-brand/15 text-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl'>
						{icon}
					</div>
					<div className='min-w-0'>
						<div className='text-brand font-mono text-xs font-semibold tracking-wider'>STEP {step}</div>
						<h2 className='text-primary mt-0.5 text-xl font-bold max-sm:text-lg'>{title}</h2>
						<p className='text-secondary mt-1 text-xs sm:text-sm'>{subtitle}</p>
					</div>
				</div>

				<div className='flex shrink-0 items-center gap-2'>
					{onToggleComplete && (
						<button
							type='button'
							onClick={e => {
								e.stopPropagation()
								onToggleComplete()
							}}
							className={cn(
								'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
								completed
									? 'border-brand/30 bg-brand/15 text-brand'
									: 'text-secondary hover:text-primary border-black/10 bg-white/70 hover:bg-white'
							)}>
							{completed ? <CheckCircle2 className='h-3.5 w-3.5' /> : <Circle className='h-3.5 w-3.5' />}
							<span className='max-sm:hidden'>{completed ? '已完成' : '标记完成'}</span>
						</button>
					)}

					<span
						className={cn(
							'text-secondary flex h-8 w-8 items-center justify-center rounded-full border border-black/8 bg-white/60 transition-transform duration-200',
							expanded && 'rotate-180'
						)}>
						<ChevronDown className='h-4 w-4' />
					</span>
				</div>
			</div>

			<AnimatePresence initial={false}>
				{expanded && (
					<motion.div
						initial={{ height: 0, opacity: 0 }}
						animate={{ height: 'auto', opacity: 1 }}
						exit={{ height: 0, opacity: 0 }}
						transition={{ duration: 0.22, ease: 'easeOut' }}
						className='overflow-hidden'>
						<div className='space-y-4 border-t border-black/6 px-7 pt-5 pb-7 max-sm:px-5 max-sm:pb-5'>{children}</div>
					</motion.div>
				)}
			</AnimatePresence>
		</motion.section>
	)
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useMarkdownRender } from '@/hooks/use-markdown-render'
import { pushAbout, type AboutData } from './services/push-about'
import LikeButton from '@/components/like-button'
import GithubSVG from '@/svgs/github.svg'
import initialData from './list.json'
import { useEditPage } from '@/hooks/use-edit-page'
import { EditToolbar, EditToolbarActionButton } from '@/components/edit-toolbar'
import { getAvatarUrl, useConfigStore } from '@/stores/config-store'
import { useBlogIndex } from '@/hooks/use-blog-index'

const COLOPHON = [
	{ label: '内容存储', value: 'GitHub 仓库' },
	{ label: '站点形态', value: '纯静态 · 零后端' },
	{ label: '在线写作', value: '网页端 + Private Key' },
	{ label: '开源协议', value: 'MIT License' }
]

/* 照抄 GitHub 个人主页 KoBariDev/kobaridev README 的排版素材 */
const README_BANNER =
	'https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=10,18,24,30&height=180&section=header&text=KoBariDev&fontSize=50&fontColor=fff&animation=fadeIn&fontY=35'
const README_FOOTER =
	'https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=10,18,24,30&height=100&section=footer'
const README_BADGES = [
	{
		src: 'https://img.shields.io/badge/GitHub-KoBariDev-181717?style=flat-square&logo=github',
		alt: 'GitHub KoBariDev',
		href: 'https://github.com/kobaridev'
	},
	{ src: 'https://img.shields.io/badge/Status-Active-success?style=flat-square', alt: 'Status Active' }
]
const README_TOOLS = [
	{ src: 'https://media.giphy.com/media/3rCcV6sC1o2GY/giphy.gif', alt: 'C++', width: 50 },
	{ src: 'https://media3.giphy.com/media/ln7z2eWriiQAllfVcn/200w.webp', alt: 'Python', width: 50 },
	{ src: 'https://i.giphy.com/media/LMt9638dO8dftAjtco/200.webp', alt: 'JavaScript', width: 50 },
	{ src: 'https://i.giphy.com/media/eNAsjO55tPbgaor7ma/200w.webp', alt: 'React', width: 50 },
	{ src: 'https://i.giphy.com/media/IdyAQJVN2kVPNUrojM/200.webp', alt: 'Node.js', width: 50 },
	{ src: 'https://media3.giphy.com/media/kdFc8fubgS31b8DsVu/giphy.webp', alt: 'Git', width: 50 },
	{ src: 'https://media.giphy.com/media/SU2ic3wTfuC6JhD1lA/giphy.gif', alt: 'Linux', width: 50 },
	{ src: 'https://media.giphy.com/media/kH1DBkPNyZPOk0BxrM/giphy.gif', alt: 'Docker', width: 100 },
	{ src: 'https://media.giphy.com/media/SsCYf6DRFJrOpP0IoM/giphy.gif', alt: 'VSCode', width: 70 }
]
const README_SNAKE = 'https://raw.githubusercontent.com/kobaridev/kobaridev/output/github-contribution-grid-snake.svg'

export default function Page() {
	const [data, setData] = useState<AboutData>(initialData as AboutData)
	const [originalData, setOriginalData] = useState<AboutData>(initialData as AboutData)
	const [isPreviewMode, setIsPreviewMode] = useState(false)

	const { siteContent } = useConfigStore()
	const { items: blogs } = useBlogIndex()
	const { content, loading } = useMarkdownRender(data.content)

	const { isEditMode, setIsEditMode, enterEditMode, isSaving, hideEditButton, keyInputRef, buttonText, handleSaveClick, handlePemChange } =
		useEditPage({
			onEnterEdit: () => setIsPreviewMode(false)
		})

	const persist = async () => {
		await pushAbout(data)
		setOriginalData(data)
		setIsPreviewMode(false)
	}

	const handleCancel = () => {
		setData(originalData)
		setIsEditMode(false)
		setIsPreviewMode(false)
	}

	const avatarUrl = getAvatarUrl(siteContent)
	const siteTitle = siteContent.meta.title || 'Xiaozhang'

	return (
		<>
			<input ref={keyInputRef} type='file' accept='.pem' className='hidden' onChange={handlePemChange} />

			<div className='flex flex-col items-center px-6 pt-28 pb-16 max-sm:px-3'>
				<div className='w-full max-w-[920px]'>
					{isEditMode ? (
						isPreviewMode ? (
							<div className='space-y-6'>
								<div className='card relative p-8'>
									<div className='font-averia text-secondary text-xs tracking-widest uppercase'>ABOUT · PREVIEW</div>
									<h1 className='text-primary mt-2 text-3xl font-bold'>{data.title || '标题预览'}</h1>
									<p className='text-secondary mt-2 text-base'>{data.description || '描述预览'}</p>
								</div>

								{loading ? (
									<div className='text-secondary text-center text-sm'>预览渲染中...</div>
								) : (
									<div className='card relative p-8'>
										<div className='prose prose-sm max-w-none'>{content}</div>
									</div>
								)}
							</div>
						) : (
							<div className='space-y-5'>
								<div className='card relative space-y-4 p-6'>
									<input
										type='text'
										placeholder='标题'
										className='text-primary w-full rounded-xl border border-border bg-card px-4 py-3 text-xl font-bold'
										value={data.title}
										onChange={e => setData({ ...data, title: e.target.value })}
									/>
									<input
										type='text'
										placeholder='一句话描述'
										className='text-secondary w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm'
										value={data.description}
										onChange={e => setData({ ...data, description: e.target.value })}
									/>
								</div>

								<div className='card relative p-6'>
									<textarea
										placeholder='Markdown 内容'
										className='text-primary min-h-[420px] w-full resize-none bg-transparent text-sm leading-relaxed'
										value={data.content}
										onChange={e => setData({ ...data, content: e.target.value })}
									/>
								</div>
							</div>
						)
					) : (
						<div className='space-y-5'>
							{/* Editorial Header Card */}
							<motion.section
								initial={{ opacity: 0, y: 14 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.3 }}
								className='card relative p-8 max-sm:p-6'>
								<div className='flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between'>
									<div className='flex items-start gap-5 max-sm:flex-col max-sm:gap-4'>
										<Link href='/avatar' className='shrink-0'>
											<img
												src={avatarUrl}
												alt={siteTitle}
												className='h-18 w-18 rounded-full object-cover ring-2 ring-white/80 transition-transform duration-300 hover:scale-105'
												style={{ boxShadow: '0 14px 28px -8px rgba(0, 0, 0, 0.14)' }}
											/>
										</Link>

										<div className='min-w-0'>
											<div className='text-secondary flex items-center gap-2 text-xs'>
												<span className='font-averia tracking-wider uppercase'>{siteTitle}</span>
												<span className='opacity-40'>/</span>
												<span>已写 {blogs.length} 篇文章</span>
											</div>
											<h1 className='text-primary mt-1.5 text-3xl font-bold tracking-tight max-sm:text-2xl'>{data.title}</h1>
											<p className='text-secondary mt-2 max-w-[540px] text-sm leading-relaxed sm:text-[15px]'>{data.description}</p>
										</div>
									</div>

									<div className='flex shrink-0 items-center gap-3 self-start sm:self-center'>
										<a
											href='https://github.com/kobaridev/2025-blog-public'
											target='_blank'
											rel='noreferrer'
											aria-label='GitHub 仓库'
											title='GitHub 仓库'
											className='text-primary bg-card hover:border-brand/40 flex h-[50px] w-[50px] items-center justify-center rounded-full border border-border transition-transform hover:scale-105'>
											<GithubSVG className='h-6 w-6' />
										</a>
										<LikeButton slug='open-source' delay={0} />
									</div>
								</div>
							</motion.section>

							{/* Two-column Bento Body */}
							<div className='grid grid-cols-1 items-start gap-5 md:grid-cols-12'>
								{/* Left: Markdown Story */}
								<motion.article
									initial={{ opacity: 0, y: 16 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.32, delay: 0.05 }}
									className='card relative overflow-hidden p-0 md:col-span-8'>
									{/* 左下主卡照抄 README：横幅+标语+徽章 */}
									<img src={README_BANNER} alt='KoBariDev' className='block w-full' />
									<div className='px-8 pt-2 text-center max-sm:px-6'>
										<p className='text-primary text-[15px] italic'>🚀 Open Source Enthusiast ♥ | DevOps | Full Stack Learner 🚀</p>
										<p className='mt-3 flex items-center justify-center gap-1.5'>
											{README_BADGES.map(badge =>
												badge.href ? (
													<a key={badge.alt} href={badge.href} target='_blank' rel='noreferrer'>
														<img src={badge.src} alt={badge.alt} className='h-5' />
													</a>
												) : (
													<img key={badge.alt} src={badge.src} alt={badge.alt} className='h-5' />
												)
											)}
										</p>
									</div>
									{loading ? (
										<div className='text-secondary px-8 py-12 text-center text-sm'>加载中...</div>
									) : (
										<div className='p-8 pt-5 max-sm:p-6'>
											<div className='prose prose-sm about-readme max-w-none leading-7'>{content}</div>
											<p className='mt-2 flex flex-wrap items-end gap-2'>
												{README_TOOLS.map(tool => (
													<img key={tool.alt} src={tool.src} alt={tool.alt} width={tool.width} loading='lazy' />
												))}
											</p>
											<hr className='my-6 border-black/8' />
											<h3 className='text-primary text-xl font-bold'>🎉贡献</h3>
											<img src={README_SNAKE} alt='github-snake' loading='lazy' className='mt-3 w-full' />
											<img src={README_FOOTER} alt='' loading='lazy' className='mt-6 block w-full' />
										</div>
									)}
								</motion.article>

								{/* Right: Companion Sidebar Cards */}
								<div className='space-y-5 md:col-span-4'>
									{/* Guide / Self-hosting Card */}
									<motion.div
										initial={{ opacity: 0, y: 16 }}
										animate={{ opacity: 1, y: 0 }}
										transition={{ duration: 0.32, delay: 0.1 }}
										className='card relative flex flex-col justify-between p-6'>
										<div>
											<div className='font-averia text-brand text-xs tracking-widest uppercase'>Self-Hosting</div>
											<h2 className='text-primary mt-1.5 text-lg font-bold'>想搭一个同款博客？</h2>
											<p className='text-secondary mt-2 text-[13px] leading-relaxed'>
												Fork 仓库、接上 Vercel 和 GitHub App，大约五分钟就能跑起来。非前端也可以跟着图文一步步配好。
											</p>
										</div>

										<div className='mt-5 flex flex-col gap-2'>
											<Link
												href='/guide'
												className='brand-btn justify-between px-4 py-2.5 text-[13px] transition-opacity hover:opacity-90'>
												<span>打开配置指南</span>
												<ArrowUpRight className='h-4 w-4' />
											</Link>
											<a
												href='https://github.com/kobaridev/2025-blog-public'
												target='_blank'
												rel='noreferrer'
												className='text-secondary hover:text-primary flex items-center justify-between rounded-xl border border-border bg-card px-4 py-2 text-xs transition hover:brightness-105'>
												<span>查看开源仓库</span>
												<ArrowUpRight className='h-3.5 w-3.5' />
											</a>
										</div>
									</motion.div>

									{/* Colophon Spec Card */}
									<motion.div
										initial={{ opacity: 0, y: 16 }}
										animate={{ opacity: 1, y: 0 }}
										transition={{ duration: 0.32, delay: 0.15 }}
										className='card relative p-6'>
										<div className='font-averia text-secondary text-xs tracking-widest uppercase'>Colophon</div>
										<dl className='mt-3 divide-y divide-black/6 text-xs'>
											{COLOPHON.map(item => (
												<div key={item.label} className='flex items-center justify-between py-2.5 first:pt-1 last:pb-0'>
													<dt className='text-secondary'>{item.label}</dt>
													<dd className='text-primary font-medium'>{item.value}</dd>
												</div>
											))}
										</dl>
									</motion.div>

									{/* Links / Community */}
									<motion.div
										initial={{ opacity: 0, y: 16 }}
										animate={{ opacity: 1, y: 0 }}
										transition={{ duration: 0.32, delay: 0.2 }}
										className='card relative p-6'>
										<div className='font-averia text-secondary text-xs tracking-widest uppercase'>Elsewhere</div>
										<div className='mt-3 flex flex-col gap-1.5 text-[13px]'>
											<a
												href='https://github.com/kobaridev'
												target='_blank'
												rel='noreferrer'
												className='text-primary hover:text-brand flex items-center justify-between rounded-xl px-2.5 py-2 transition-colors hover:bg-card'>
												<span>KoBariDev 的 GitHub</span>
												<ArrowUpRight className='text-secondary h-3.5 w-3.5' />
											</a>
											<Link
												href='/bloggers'
												className='text-primary hover:text-brand flex items-center justify-between rounded-xl px-2.5 py-2 transition-colors hover:bg-card'>
												<span>逛逛优秀博客 / 友链</span>
												<ArrowUpRight className='text-secondary h-3.5 w-3.5' />
											</Link>
											<Link
												href='/blog'
												className='text-primary hover:text-brand flex items-center justify-between rounded-xl px-2.5 py-2 transition-colors hover:bg-card'>
												<span>全部文章归档</span>
												<ArrowUpRight className='text-secondary h-3.5 w-3.5' />
											</Link>
										</div>
									</motion.div>
								</div>
							</div>
						</div>
					)}
				</div>
			</div>

			<EditToolbar
				isEditMode={isEditMode}
				isSaving={isSaving}
				hideEditButton={hideEditButton}
				buttonText={buttonText}
				onEdit={enterEditMode}
				onCancel={handleCancel}
				onSave={() => handleSaveClick(persist)}
				className='fixed top-4 right-6 z-10'
				editButtonClassName='bg-card'
				extraEditActions={
					<EditToolbarActionButton
						onClick={() => setIsPreviewMode(prev => !prev)}
						label={isPreviewMode ? '继续编辑' : '预览'}
						disabled={isSaving}
					/>
				}
			/>
		</>
	)
}

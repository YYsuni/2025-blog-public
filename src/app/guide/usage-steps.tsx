'use client'

import Link from 'next/link'
import { Bot, Code2, ExternalLink, HeartHandshake, MessageCircle, PenLine, Settings2, Trash2, Wrench } from 'lucide-react'
import { AccordionItem, GuideImage } from './components'
import { AI_PROMPTS } from './data'
import { StepSection } from './step-section'

interface UsageStepsProps {
	expandedIds: string[]
	onToggleExpand: (id: string) => void
}

export function UsageSteps({ expandedIds, onToggleExpand }: UsageStepsProps) {
	return (
		<>
			{/* Step 05: Daily Usage */}
			<StepSection
				id='usage'
				step='05'
				title='日常使用：清理、可视化配置与写作'
				subtitle='大部分页面右上角都有编辑按钮（或按 Ctrl/⌘ + , 快捷进入），导入 .pem 私钥即可提交'
				icon={<PenLine className='h-5 w-5' />}
				expanded={expandedIds.includes('usage')}
				onToggleExpand={() => onToggleExpand('usage')}>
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
				onToggleExpand={() => onToggleExpand('ai-customize')}>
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
				onToggleExpand={() => onToggleExpand('community')}>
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
		</>
	)
}

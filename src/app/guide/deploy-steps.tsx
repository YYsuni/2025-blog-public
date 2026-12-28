'use client'

import { GitFork, KeyRound, Rocket, Settings2, Sparkles } from 'lucide-react'
import { AccordionItem, CopyInline, CopySnippet, GuideImage } from './components'
import { CONSTS_SNIPPET, ENV_VARS } from './data'
import { StepSection } from './step-section'

interface DeployStepsProps {
	expandedIds: string[]
	completed: string[]
	onToggleExpand: (id: string) => void
	onToggleComplete: (id: string) => void
}

export function DeploySteps({ expandedIds, completed, onToggleExpand, onToggleComplete }: DeployStepsProps) {
	return (
		<>
			{/* Step 01: Fork */}
			<StepSection
				id='fork'
				step='01'
				title='Fork 项目到你的 GitHub'
				subtitle='将仓库复刻到自己名下，后续上游更新可直接同步最新功能'
				icon={<GitFork className='h-5 w-5' />}
				expanded={expandedIds.includes('fork')}
				onToggleExpand={() => onToggleExpand('fork')}
				completed={completed.includes('fork')}
				onToggleComplete={() => onToggleComplete('fork')}>
				<p className='text-secondary text-sm leading-relaxed'>
					前往{' '}
					<a
						href='https://github.com/kobaridev/2025-blog-public'
						target='_blank'
						rel='noreferrer'
						className='text-brand font-medium underline-offset-4 hover:underline'>
						KoBariDev/2025-blog-public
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
				onToggleExpand={() => onToggleExpand('deploy')}
				completed={completed.includes('deploy')}
				onToggleComplete={() => onToggleComplete('deploy')}>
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
				onToggleExpand={() => onToggleExpand('github-app')}
				completed={completed.includes('github-app')}
				onToggleComplete={() => onToggleComplete('github-app')}>
				<div className='space-y-6'>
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
				onToggleExpand={() => onToggleExpand('env')}
				completed={completed.includes('env')}
				onToggleComplete={() => onToggleComplete('env')}>
				<p className='text-secondary text-sm leading-relaxed'>
					回到 Vercel 项目面板，进入 <strong className='text-primary'>Settings → Environment Variables</strong>。通常只需要添加{' '}
					<strong className='text-primary'>OWNER</strong> 和 <strong className='text-primary'>APP_ID</strong> 两个必填变量即可（点击变量名可直接复制）：
				</p>

				<div className='overflow-hidden rounded-2xl border border-border bg-card'>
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
		</>
	)
}

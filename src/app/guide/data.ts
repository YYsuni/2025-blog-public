export const STORAGE_KEY = '2025-blog-guide-progress-v1'

export const SECTIONS = [
	{ id: 'fork', step: '01', label: 'Fork 仓库', trackable: true },
	{ id: 'deploy', step: '02', label: '部署上线', trackable: true },
	{ id: 'github-app', step: '03', label: 'GitHub App', trackable: true },
	{ id: 'env', step: '04', label: '环境变量', trackable: true },
	{ id: 'usage', step: '05', label: '日常使用', trackable: false },
	{ id: 'ai-customize', step: '06', label: 'AI 辅助与定制', trackable: false },
	{ id: 'community', step: '07', label: '互助与友链', trackable: false }
] as const

export const ALL_SECTION_IDS = SECTIONS.map(s => s.id)
export const TRACKABLE_IDS = SECTIONS.filter(s => s.trackable).map(s => s.id)

export const ENV_VARS = [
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
		defaultVal: 'https://blog.131714.xyz',
		desc: '你的正式站点域名，用于生成 RSS 订阅地址（sitemap 可另配 SITE_URL）'
	}
]

export const CONSTS_SNIPPET = `export const GITHUB_CONFIG = {
\tOWNER: process.env.NEXT_PUBLIC_GITHUB_OWNER || 'yysuni',
\tREPO: process.env.NEXT_PUBLIC_GITHUB_REPO || '2025-blog-public',
\tBRANCH: process.env.NEXT_PUBLIC_GITHUB_BRANCH || 'main',
\tAPP_ID: process.env.NEXT_PUBLIC_GITHUB_APP_ID || '-',
\tENCRYPT_KEY: process.env.NEXT_PUBLIC_GITHUB_ENCRYPT_KEY || 'wudishiduomejimo',
} as const`

export const AI_PROMPTS = [
	'帮我把 src/consts.ts 和 src/app/rss.xml/route.ts 里的默认仓库与域名改成我自己的信息',
	'帮我删掉 src/app/blog/page.tsx 底部指向原作者掘金的「更多」按钮',
	'帮我修改首页 src/app/(home)/hi-card.tsx 的问候文案和样式',
	'帮我同步上游仓库的最新提交，并处理可能的代码冲突'
]

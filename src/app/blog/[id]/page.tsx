'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import dayjs from 'dayjs'
import { motion } from 'motion/react'
import { BlogPreview } from '@/components/blog-preview'
import { getCachedBlog, loadBlog, type BlogConfig } from '@/lib/load-blog'
import { useReadArticles } from '@/hooks/use-read-articles'
import { useBlogIndex } from '@/hooks/use-blog-index'

const LiquidGrass = dynamic(() => import('@/components/liquid-grass'), { ssr: false })

export default function Page() {
	const params = useParams() as { id?: string | string[] }
	const slug = Array.isArray(params?.id) ? params.id[0] : params?.id || ''
	const router = useRouter()
	const { markAsRead } = useReadArticles()
	const { items: allBlogs } = useBlogIndex()

	const cached = slug ? getCachedBlog(slug) : undefined
	const [blog, setBlog] = useState<{ config: BlogConfig; markdown: string; cover?: string } | null>(cached ?? null)
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState<boolean>(!cached)

	useEffect(() => {
		let cancelled = false
		async function run() {
			if (!slug) return
			const hit = getCachedBlog(slug)
			if (hit) {
				setBlog(hit)
				setError(null)
				setLoading(false)
				markAsRead(slug)
				return
			}
			try {
				setLoading(true)
				const blogData = await loadBlog(slug)

				if (!cancelled) {
					setBlog(blogData)
					setError(null)
					markAsRead(slug)
				}
			} catch (e: any) {
				if (!cancelled) setError(e?.message || '加载失败')
			} finally {
				if (!cancelled) setLoading(false)
			}
		}
		run()
		return () => {
			cancelled = true
		}
	}, [slug, markAsRead])

	// Quick edit shortcut: press "e" when not typing in an input
	useEffect(() => {
		if (!slug) return
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.metaKey || e.ctrlKey || e.altKey) return
			const target = e.target as HTMLElement | null
			if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
			if (e.key === 'e' || e.key === 'E') {
				e.preventDefault()
				router.push(`/write/${slug}`)
			}
		}
		window.addEventListener('keydown', onKeyDown)
		return () => window.removeEventListener('keydown', onKeyDown)
	}, [slug, router])

	const { prevPost, nextPost } = useMemo(() => {
		if (!slug || allBlogs.length === 0) return { prevPost: null, nextPost: null }
		const sorted = [...allBlogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
		const idx = sorted.findIndex(item => item.slug === slug)
		if (idx === -1) return { prevPost: null, nextPost: null }
		const newer = idx > 0 ? sorted[idx - 1] : null
		const older = idx < sorted.length - 1 ? sorted[idx + 1] : null
		return {
			prevPost: newer ? { slug: newer.slug, title: newer.title || newer.slug } : null,
			nextPost: older ? { slug: older.slug, title: older.title || older.slug } : null
		}
	}, [allBlogs, slug])

	const title = useMemo(() => (blog?.config.title ? blog.config.title : slug), [blog?.config.title, slug])
	const date = useMemo(() => dayjs(blog?.config.date).format('YYYY年 M月 D日'), [blog?.config.date])
	const tags = blog?.config.tags || []

	const handleEdit = () => {
		router.push(`/write/${slug}`)
	}

	if (!slug) {
		return <div className='text-secondary flex h-full items-center justify-center text-sm'>无效的链接</div>
	}

	if (loading) {
		return null
	}

	if (error) {
		return <div className='flex h-full items-center justify-center text-sm text-red-500'>{error}</div>
	}

	if (!blog) {
		return <div className='text-secondary flex h-full items-center justify-center text-sm'>文章不存在</div>
	}

	const siteOrigin = typeof window !== 'undefined' ? window.location.origin : ''

	return (
		<>
			<BlogPreview
				markdown={blog.markdown}
				title={title}
				tags={tags}
				date={date}
				summary={blog.config.summary}
				cover={blog.cover ? (blog.cover.startsWith('http') ? blog.cover : `${siteOrigin}${blog.cover}`) : undefined}
				slug={slug}
				attachments={blog.config.attachments}
				prevPost={prevPost}
				nextPost={nextPost}
			/>

			<motion.button
				initial={{ opacity: 0, scale: 0.6 }}
				animate={{ opacity: 1, scale: 1 }}
				whileHover={{ scale: 1.05 }}
				whileTap={{ scale: 0.95 }}
				onClick={handleEdit}
				title='快捷键 E 快速编辑'
				className='absolute top-4 right-6 rounded-xl border bg-white/60 px-6 py-2 text-sm backdrop-blur-sm transition-colors hover:bg-white/80 max-sm:hidden'>
				编辑
			</motion.button>

			{slug === 'liquid-grass' && <LiquidGrass />}
		</>
	)
}

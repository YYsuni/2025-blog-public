import type { BlogConfig } from '@/app/blog/types'

export type { BlogConfig } from '@/app/blog/types'

export type LoadedBlog = {
	slug: string
	config: BlogConfig
	markdown: string
	cover?: string
}

const MAX_CACHE_SIZE = 30
const blogCache = new Map<string, LoadedBlog>()
const inflightRequests = new Map<string, Promise<LoadedBlog>>()

function setCachedBlog(slug: string, data: LoadedBlog) {
	if (blogCache.has(slug)) {
		blogCache.delete(slug)
	} else if (blogCache.size >= MAX_CACHE_SIZE) {
		const oldestKey = blogCache.keys().next().value
		if (oldestKey !== undefined) {
			blogCache.delete(oldestKey)
		}
	}
	blogCache.set(slug, data)
}

export function getCachedBlog(slug: string): LoadedBlog | undefined {
	return blogCache.get(slug)
}

export function invalidateBlogCache(slug?: string) {
	if (slug) {
		blogCache.delete(slug)
	} else {
		blogCache.clear()
	}
}

/**
 * Load blog data from public/blogs/{slug}
 * Uses parallel fetching, inflight deduplication, and in-memory LRU caching.
 */
export async function loadBlog(slug: string, options?: { force?: boolean }): Promise<LoadedBlog> {
	if (!slug) {
		throw new Error('Slug is required')
	}

	if (!options?.force) {
		const cached = blogCache.get(slug)
		if (cached) {
			// Refresh LRU order
			setCachedBlog(slug, cached)
			return cached
		}

		const pending = inflightRequests.get(slug)
		if (pending) {
			return pending
		}
	}

	const encodedSlug = encodeURIComponent(slug)
	const request = (async (): Promise<LoadedBlog> => {
		const [configRes, mdRes] = await Promise.all([
			fetch(`/blogs/${encodedSlug}/config.json`),
			fetch(`/blogs/${encodedSlug}/index.md`)
		])

		if (!mdRes.ok) {
			throw new Error('Blog not found')
		}

		let config: BlogConfig = {}
		if (configRes.ok) {
			try {
				config = await configRes.json()
			} catch {
				config = {}
			}
		}

		const markdown = await mdRes.text()
		const loaded: LoadedBlog = {
			slug,
			config,
			markdown,
			cover: config.cover
		}

		setCachedBlog(slug, loaded)
		return loaded
	})()

	inflightRequests.set(slug, request)
	try {
		return await request
	} finally {
		if (inflightRequests.get(slug) === request) {
			inflightRequests.delete(slug)
		}
	}
}

/**
 * Silently prefetch a blog post into memory cache (e.g. on link hover)
 */
export function prefetchBlog(slug: string): void {
	if (!slug || blogCache.has(slug) || inflightRequests.has(slug)) return
	void loadBlog(slug).catch(() => {
		// Ignore prefetch errors silently
	})
}

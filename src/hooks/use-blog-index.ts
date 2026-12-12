import { useMemo } from 'react'
import useSWR from 'swr'
import { useAuthStore } from '@/hooks/use-auth'
import type { BlogIndexItem } from '@/app/blog/types'

export type { BlogIndexItem } from '@/app/blog/types'

// 改进 fetcher，抛出状态码以便处理 404
const fetcher = async (url: string) => {
	const res = await fetch(url, { cache: 'no-store' })
	if (!res.ok) {
		const error: any = new Error('Fetch failed')
		error.status = res.status
		throw error
	}
	const data = await res.json()
	return Array.isArray(data) ? data : []
}

export function useBlogIndex() {
	const { isAuth } = useAuthStore()
	const { data, error, isLoading } = useSWR<BlogIndexItem[]>('/blogs/index.json', fetcher, {
		revalidateOnFocus: false,
		revalidateOnReconnect: true,
		dedupingInterval: 10000
	})

	const items = useMemo(() => {
		const list = data || []
		return isAuth ? list : list.filter(item => !item.hidden)
	}, [data, isAuth])

	return {
		items,
		loading: isLoading,
		error
	}
}

export function useLatestBlog() {
	const { items, loading, error } = useBlogIndex()

	const latestBlog = useMemo(() => {
		if (items.length === 0) return null
		let latest = items[0]
		let latestTime = new Date(latest.date).getTime()
		for (let i = 1; i < items.length; i++) {
			const t = new Date(items[i].date).getTime()
			if (t > latestTime) {
				latest = items[i]
				latestTime = t
			}
		}
		return latest
	}, [items])

	return {
		blog: latestBlog,
		loading,
		error
	}
}

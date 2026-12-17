import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
	const baseUrl = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.131714.xyz').replace(/\/$/, '')
	return {
		rules: { userAgent: '*', allow: '/' },
		sitemap: `${baseUrl}/sitemap.xml`
	}
}

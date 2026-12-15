// blog-liker: 自建点赞计数 Worker，替代上游作者的 blog-liker.yysuni1001.workers.dev
//
// 接口（与前端 src/components/like-button.tsx 约定一致）：
//   GET  /api/like?slug=<slug>  -> { count }
//   POST /api/like?slug=<slug>  -> { count } 或 { count, reason: 'rate_limited' }
//
// 存储：Workers KV（binding 名 LIKES）
//   count:<slug>                    累计点赞数
//   rl:<YYYY-MM-DD>:<ip>:<slug>    当日该 IP 对该 slug 的点赞次数（TTL 2 天）

const DAILY_LIMIT = 10
const SLUG_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9-_]{0,79}$/

const CORS_HEADERS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type',
	'Access-Control-Max-Age': '86400'
}

function json(data, status = 200) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS }
	})
}

async function getCount(env, slug) {
	const raw = await env.LIKES.get(`count:${slug}`)
	const count = Number.parseInt(raw ?? '0', 10)
	return Number.isFinite(count) && count > 0 ? count : 0
}

export default {
	async fetch(request, env) {
		const url = new URL(request.url)

		if (request.method === 'OPTIONS') {
			return new Response(null, { status: 204, headers: CORS_HEADERS })
		}
		if (url.pathname !== '/api/like') {
			return json({ error: 'not_found' }, 404)
		}

		const slug = url.searchParams.get('slug') ?? ''
		if (!SLUG_PATTERN.test(slug)) {
			return json({ error: 'invalid_slug' }, 400)
		}

		if (request.method === 'GET') {
			return json({ count: await getCount(env, slug) })
		}

		if (request.method === 'POST') {
			const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
			const today = new Date().toISOString().slice(0, 10)
			const rateKey = `rl:${today}:${ip}:${slug}`

			const used = Number.parseInt((await env.LIKES.get(rateKey)) ?? '0', 10) || 0
			const count = await getCount(env, slug)
			if (used >= DAILY_LIMIT) {
				return json({ count, reason: 'rate_limited' })
			}

			const next = count + 1
			await Promise.all([
				env.LIKES.put(`count:${slug}`, String(next)),
				env.LIKES.put(rateKey, String(used + 1), { expirationTtl: 2 * 24 * 60 * 60 })
			])
			return json({ count: next })
		}

		return json({ error: 'method_not_allowed' }, 405)
	}
}

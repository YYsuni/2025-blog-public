# blog-liker

自建点赞计数 Worker，替代上游作者的 `blog-liker.yysuni1001.workers.dev`，数据存在自己的 Cloudflare KV 里。

## 接口

- `GET /api/like?slug=<slug>` → `{ "count": number }`
- `POST /api/like?slug=<slug>` → `{ "count": number }`，同一 IP 对同一 slug 每天最多 10 次，超限返回 `{ "count": number, "reason": "rate_limited" }`

## 部署

```bash
cd workers/blog-liker
wrangler kv namespace create LIKES   # 把返回的 id 填进 wrangler.toml
wrangler deploy
```

部署后把前端 `src/components/like-button.tsx` 里的 `ENDPOINT` 改成
`https://like.kobari.de5.net/api/like`（自定义域名；workers.dev 地址为 blog-liker.xzzya03-7f9.workers.dev）。

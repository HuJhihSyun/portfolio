import { PAGES, SITE } from '#shared/site'
import { POSTS } from '#shared/posts'
import { ARTICLE_CHAPTERS } from '#shared/articles'

/**
 * GET /rss.xml：文章的 RSS 2.0 訂閱（Feedly、Inoreader 等閱讀器，或 DEV.to 的 RSS 匯入）。
 * - 只列已發佈的文章，依發佈日期由新到舊；草稿改為 published 後自動出現
 * - 內容為封面＋摘要＋「閱讀全文」連結，不放全文：文章中的互動 Demo、CodePen 在閱讀器裡無法執行
 * - 閱讀器依 pubDate（publishedAt）排序：草稿改成發佈時要一併更新 publishedAt，否則新文章會被排在舊文章之間
 * 網頁 <head> 的 <link rel="alternate" type="application/rss+xml">（nuxt.config.ts）讓閱讀器輸入網站網址即可找到本訂閱。
 */

// XML 文字跳脫
const xml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// RSS 規定的日期格式（RFC 822），例如 Wed, 02 Dec 2026 04:00:00 GMT
const rfc822 = (iso: string) => new Date(iso).toUTCString()

const categoryLabel = (key: string) => ARTICLE_CHAPTERS.find((chapter) => chapter.key === key)?.label ?? key

export default defineEventHandler((event) => {
  const base = siteBase(event)
  const posts = POSTS.filter((post) => post.status === 'published').sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)
  )

  const items = posts.map((post) => {
    const url = `${base}/articles/${post.slug}`
    const cover = post.cover
      ? `<p><img src="${xml(post.cover.src.startsWith('/') ? base + post.cover.src : post.cover.src)}" alt="${xml(post.cover.alt)}" /></p>`
      : ''
    // description 以 CDATA 包住 HTML（閱讀器會渲染成圖文）；內容先做 HTML 跳脫，避免摘要中的 < & 破壞版面
    const description = `${cover}<p>${xml(post.excerpt)}</p><p><a href="${url}">閱讀全文 →</a></p>`
    const categories = [categoryLabel(post.category), ...post.tags].map(
      (name) => `      <category>${xml(name)}</category>`
    )
    return [
      '    <item>',
      `      <title>${xml(post.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${rfc822(post.publishedAt)}</pubDate>`,
      `      <dc:creator>${xml(post.author.name)}</dc:creator>`,
      ...categories,
      `      <description><![CDATA[${description.replace(/]]>/g, ']]]]><![CDATA[>')}]]></description>`,
      '    </item>'
    ].join('\n')
  })

  const lastBuild = posts[0] ? rfc822(posts[0].updatedAt ?? posts[0].publishedAt) : new Date().toUTCString()

  setHeader(event, 'content-type', 'application/rss+xml; charset=utf-8')
  // 內容只在重新部署時改變：瀏覽器快取 10 分鐘、Vercel CDN 快取 1 小時（重新部署時 CDN 快取會自動清除）
  setHeader(event, 'cache-control', 'public, max-age=600, s-maxage=3600')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xml(`${SITE.name}｜Articles`)}</title>
    <link>${base}${PAGES.articles.path}</link>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${xml(PAGES.articles.description())}</description>
    <language>zh-TW</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${items.join('\n')}
  </channel>
</rss>
`
})

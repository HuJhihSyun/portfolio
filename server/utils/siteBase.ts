import type { H3Event } from 'h3'

/**
 * 網站的完整網址（不含結尾斜線），給 sitemap.xml / robots.txt / rss.xml 這類需要絕對網址的路由使用。
 * 以 NUXT_PUBLIC_SITE_URL 為準，未設定時以目前請求的網址推算。
 */
export const siteBase = (event: H3Event) =>
  (String(useRuntimeConfig(event).public.siteUrl || '') || getRequestURL(event).origin).replace(/\/$/, '')

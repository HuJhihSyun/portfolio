import type { Block, Post } from './types'
import { textScrambleBasicPost } from './text-scramble-basic'
import { textScrambleAdvancedPost } from './text-scramble-advanced'
import { customCursorBasicPost } from './custom-cursor-basic'
import { customCursorStatesPost } from './custom-cursor-states'
import { customCursorAdvancedPost } from './custom-cursor-advanced'
import { gasFormBasicPost } from './gas-form-basic'
import { gasFormAdvancedPost } from './gas-form-advanced'
import { cssFilterBasicPost } from './css-filter-basic'
import { cssFilterShadowBlurPost } from './css-filter-shadow-blur'
import { cssFilterCreativePost } from './css-filter-creative'
import { bulletJournalPreparationPost } from './bullet-journal-preparation'
import { seoBasicsPost } from './seo-basics'
import { seoOpenGraphPost } from './seo-open-graph'
import { seoCanonicalPost } from './seo-canonical'
import { seoRobotsSitemapPost } from './seo-robots-sitemap'
import { seoJsonLdPost } from './seo-json-ld'
import { seoSemanticHtmlPost } from './seo-semantic-html'
import { seoRenderingPost } from './seo-rendering'
import { seoCoreWebVitalsPost } from './seo-core-web-vitals'
import { seoLcpFcpPost } from './seo-lcp-fcp'
import { seoClsInpPost } from './seo-cls-inp'

export type * from './types'

/**
 * 文章清單（目前沒有後台，先以程式檔維護：每篇一個檔案，於此註冊）。
 * 新增文章：在 shared/posts/ 新增一個檔案（格式見 types.ts），再加進 POSTS。
 */
export const POSTS: Post[] = [
  textScrambleBasicPost,
  textScrambleAdvancedPost,
  customCursorBasicPost,
  customCursorStatesPost,
  customCursorAdvancedPost,
  gasFormBasicPost,
  gasFormAdvancedPost,
  cssFilterBasicPost,
  cssFilterShadowBlurPost,
  cssFilterCreativePost,
  bulletJournalPreparationPost,
  seoBasicsPost,
  seoOpenGraphPost,
  seoCanonicalPost,
  seoRobotsSitemapPost,
  seoJsonLdPost,
  seoSemanticHtmlPost,
  seoRenderingPost,
  seoCoreWebVitalsPost,
  seoLcpFcpPost,
  seoClsInpPost
]

const published = () => POSTS.filter((post) => post.status === 'published')

const isPublished = (slug: string) => published().some((post) => post.slug === slug)

/**
 * 內文中連到「尚未發佈文章」的站內連結改成純文字（避免讀者點到 404）；文章發佈後連結自動恢復。
 * 只處理會以 HTML 渲染的文字欄位，程式碼區塊（code / codepen）與 demo 不動。
 */
const DRAFT_LINK = /<a href="\/articles\/([^"#?]+)[^"]*">([\s\S]*?)<\/a>/g
const unlinkDrafts = <T>(value: T): T => {
  if (typeof value === 'string')
    return value.replace(DRAFT_LINK, (link, slug: string, text: string) => (isPublished(slug) ? link : text)) as T
  if (Array.isArray(value)) return value.map(unlinkDrafts) as T
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, unlinkDrafts(item)])) as T
  return value
}
const RAW_BLOCKS = new Set<Block['type']>(['code', 'codepen', 'demo'])

export const getPost = (slug: string): Post | undefined => {
  const post = published().find((item) => item.slug === slug)
  if (!post) return undefined
  return {
    ...post,
    content: {
      ...post.content,
      blocks: post.content.blocks.map((block) => (RAW_BLOCKS.has(block.type) ? block : unlinkDrafts(block)))
    }
  }
}

// 純文字（去掉行內 HTML）
const plain = (html: string) => html.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, ' ')

const blockText = (block: Block): string => {
  switch (block.type) {
    case 'header':
    case 'paragraph':
      return plain(block.data.text)
    case 'list':
      return block.data.items.map(plain).join(' ')
    case 'quote':
      return plain(block.data.text)
    case 'warning':
      return `${plain(block.data.title)} ${plain(block.data.message)}`
    case 'table':
      return block.data.content.flat().map(plain).join(' ')
    default:
      return ''
  }
}

/**
 * 閱讀時間（分鐘）：中文約每分鐘 400 字、英文約 200 字；程式碼以每分鐘 25 行計，完整範例各加 1 分鐘、成果區塊各加 0.5 分鐘
 */
export const readingMinutes = (post: Post) => {
  let minutes = 0
  for (const block of post.content.blocks) {
    if (block.type === 'code') minutes += block.data.code.split('\n').length / 25
    else if (block.type === 'codepen') minutes += 1
    else if (block.type === 'demo') minutes += 0.5
    else {
      const text = blockText(block)
      // 中日韓漢字（Unicode U+3400～U+9FFF）
      const cjk = (text.match(/[㐀-鿿]/g) ?? []).length
      const words = text
        .replace(/[㐀-鿿]/g, ' ')
        .split(/\s+/)
        .filter(Boolean).length
      minutes += cjk / 400 + words / 200
    }
  }
  return Math.max(1, Math.round(minutes))
}

/** 文章的二級標題（目錄用）：id 即錨點 */
export const postOutline = (post: Post) =>
  post.content.blocks
    .filter((block) => block.type === 'header' && block.data.level === 2)
    .map((block) => ({ id: block.id, text: plain((block as Extract<Block, { type: 'header' }>).data.text) }))

/** 同系列的文章（依 part 排序）與上一篇 / 下一篇；已發佈的不到兩篇時不算系列（不顯示系列導覽） */
export const postSeries = (post: Post) => {
  if (!post.series) return null
  const items = published()
    .filter((item) => item.series?.key === post.series!.key)
    .sort((a, b) => a.series!.part - b.series!.part)
  if (items.length < 2) return null
  const index = items.findIndex((item) => item.slug === post.slug)
  return {
    title: post.series.title,
    part: post.series.part,
    total: items.length,
    items: items.map((item) => ({ slug: item.slug, title: item.title, part: item.series!.part })),
    prev: items[index - 1] ?? null,
    next: items[index + 1] ?? null
  }
}

/** 難度標籤（文章頁以 5 格進度條＋標籤呈現） */
export const LEVEL_MAX = 5
export const LEVEL_LABEL = { 1: '入門', 2: '初階', 3: '中階', 4: '進階', 5: '專精' } as const

/** 列表用的摘要資料 */
export const postSummaries = () =>
  published().map((post) => ({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    publishedAt: post.publishedAt,
    readTime: `${readingMinutes(post)} min read`,
    link: `/articles/${post.slug}`,
    tags: post.tags,
    level: post.level,
    series: post.series
  }))

/** 日期格式：2026.11.27 */
export const formatDate = (iso: string) => iso.slice(0, 10).replace(/-/g, '.')

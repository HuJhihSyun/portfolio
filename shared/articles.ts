// Articles 頁的分類與文章清單：已發佈的文章來自 shared/posts/（自動依分類排在各章最前面），
// 其餘為規劃中的假內容（之後寫好文章就移到 shared/posts/）
import { postSummaries, formatDate } from './posts'

export type ArticleStatus = 'published' | 'draft' | 'planned'

export interface ArticleItem {
  title: string
  excerpt: string
  date: string // YYYY.MM
  readTime?: string // 例如 6 min read
  status: ArticleStatus
  link?: string // 有文章頁之後填入
}

export interface ArticleChapter {
  key: string // 頂部選單與錨點用
  index: string // 章節編號，例如 01
  label: string // 頂部選單的名稱
  title: string // 章節大標
  intro: string // 章節簡介（標題下方的段落）
  icon: 'code' | 'wave' | 'frame' | 'path' // 右側的線條圖示
  note: { heading: string; text: string } // 章節底部的補充說明格
  tags: string[] // 章節底部的標籤
  articles: ArticleItem[]
}

const CHAPTERS: ArticleChapter[] = [
  {
    key: 'frontend',
    index: '01',
    label: 'Front-end',
    title: 'Front-end',
    intro:
      'Notes from building large Vue / Nuxt products — architecture, performance budgets and the small decisions that keep a codebase calm as it grows.',
    icon: 'code',
    note: {
      heading: 'Why write it down',
      text: 'Most lessons are learned in the middle of a deadline. Writing them down is how they survive the next project.'
    },
    tags: ['Vue', 'Nuxt', 'TypeScript', 'Performance'],
    articles: [] // 已發佈的文章由 shared/posts 自動帶入（見下方 ARTICLE_CHAPTERS）
  },
  {
    key: 'motion',
    index: '02',
    label: 'Motion',
    title: 'Motion',
    intro:
      'Scroll storytelling with GSAP — timelines, scrubbing and the math behind interactions that feel smooth instead of busy.',
    icon: 'wave',
    note: {
      heading: 'Motion with a purpose',
      text: 'Every animation on this site answers one question: what should the eye look at next?'
    },
    tags: ['GSAP', 'ScrollTrigger', 'Three.js', 'Canvas'],
    articles: [] // 已發佈的文章由 shared/posts 自動帶入（見下方 ARTICLE_CHAPTERS）
  },
  {
    key: 'design',
    index: '03',
    label: 'Design',
    title: 'Design',
    intro:
      'Layout systems, typography and the TechFrame language — designing in the browser when the designer and the developer are the same person.',
    icon: 'frame',
    note: {
      heading: 'Design in code',
      text: 'Corners, lines and grids that are cheap to change are the ones that get iterated on.'
    },
    tags: ['UI', 'Typography', 'Layout', 'SVG'],
    articles: [] // 已發佈的文章由 shared/posts 自動帶入（見下方 ARTICLE_CHAPTERS）
  },
  {
    key: 'notes',
    index: '04',
    label: 'Notes',
    title: 'Field Notes',
    intro:
      'Breaking, mountain trails and the moments between the beats — what happens away from the keyboard, and what it teaches back.',
    icon: 'path',
    note: {
      heading: 'Off the screen',
      text: 'Dance taught me rhythm and patience long before code did. These notes are where the two meet.'
    },
    tags: ['Breaking', 'Travel', 'Life'],
    articles: [] // 已發佈的文章由 shared/posts 自動帶入（見下方 ARTICLE_CHAPTERS）
  }
]

export const STATUS_LABEL: Record<ArticleStatus, string> = {
  published: 'Published',
  draft: 'In progress',
  planned: 'Planned'
}

// 新的在前（同一天發佈時維持 POSTS 的順序）
const newestFirst = () =>
  postSummaries()
    .map((post, order) => ({ post, order }))
    .sort((a, b) => b.post.publishedAt.localeCompare(a.post.publishedAt) || a.order - b.order)
    .map(({ post }) => post)

// 合併已發佈的文章（shared/posts/）到對應的分類最前面（新的在前）
export const ARTICLE_CHAPTERS: ArticleChapter[] = CHAPTERS.map((chapter) => ({
  ...chapter,
  articles: [
    ...newestFirst()
      .filter((post) => post.category === chapter.key)
      .map(
        (post): ArticleItem => ({
          title: post.title,
          excerpt: post.excerpt,
          date: formatDate(post.publishedAt).slice(0, 7),
          readTime: post.readTime,
          status: 'published',
          link: post.link
        })
      ),
    ...chapter.articles
  ]
}))

// 各分類在 Articles 頁只列出最新幾篇，其餘到頁尾的文章總覽（Archive）搜尋或篩選
export const CHAPTER_PREVIEW = 3

export interface ArchiveItem {
  slug: string
  title: string
  excerpt: string
  link: string
  date: string // YYYY.MM.DD
  readTime: string
  category: { key: string; label: string }
  series?: { key: string; title: string; part: number }
  tags: string[]
  search: string // 搜尋用：標題、摘要、標籤、分類與系列名稱（小寫）
}

// 文章總覽：所有已發佈的文章，新的在前
export const ARTICLE_ARCHIVE: ArchiveItem[] = newestFirst().map((post) => {
  const label = CHAPTERS.find((chapter) => chapter.key === post.category)?.label ?? post.category
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    link: post.link,
    date: formatDate(post.publishedAt),
    readTime: post.readTime,
    category: { key: post.category, label },
    series: post.series,
    tags: post.tags,
    search: [post.title, post.excerpt, label, post.series?.title ?? '', ...post.tags].join(' ').toLowerCase()
  }
})

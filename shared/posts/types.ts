/**
 * 文章資料格式。
 * 內文採用 Editor.js 的輸出格式（OutputData：{ time, version, blocks: [{ id, type, data }] }），
 * 這是目前區塊式編輯器 / Headless CMS 常見的 JSON 結構：每個段落是一個區塊，前台依 type 渲染對應元件。
 * 之後接上後台（Editor.js、Notion、Strapi、Sanity 等）時，只要轉成同樣的結構即可，前台不用改。
 *
 * 區塊類型對應 Editor.js 官方 / 常用外掛的 data 欄位；demo 為本站自訂的「成果呈現」區塊。
 */

export interface HeaderBlock {
  type: 'header'
  data: { text: string; level: 2 | 3 | 4 }
}

export interface ParagraphBlock {
  type: 'paragraph'
  data: { text: string } // 可含行內 HTML：<b>、<i>、<code>、<a>、<mark>
}

export interface ListBlock {
  type: 'list'
  data: { style: 'ordered' | 'unordered'; items: string[] } // 項目可含行內 HTML
}

export interface CodeBlock {
  type: 'code'
  data: {
    code: string
    language: 'ts' | 'js' | 'vue' | 'html' | 'css' | 'bash' | 'json' | 'text'
    filename?: string // 顯示在程式碼區塊上方的檔名
  }
}

export interface QuoteBlock {
  type: 'quote'
  data: { text: string; caption?: string }
}

export interface WarningBlock {
  type: 'warning' // Editor.js 的 Warning 外掛：提示框
  data: { title: string; message: string; tone?: 'note' | 'tip' | 'warning' }
}

export interface TableBlock {
  type: 'table'
  data: { withHeadings: boolean; content: string[][] }
}

export interface ImageBlock {
  type: 'image'
  data: { file: { url: string; width?: number; height?: number }; caption?: string; alt?: string }
}

export interface DelimiterBlock {
  type: 'delimiter'
  data: Record<string, never>
}

export interface DemoBlock {
  type: 'demo' // 自訂：嵌入可操作的成果（component 對應 app/components/article/demo/ 裡的元件）
  data: {
    component:
      | 'text-scramble-basic'
      | 'text-scramble-hover'
      | 'text-scramble-playground'
      | 'css-filter-playground'
      | 'css-filter-shadow'
    caption?: string
  }
}

export interface CodePenBlock {
  type: 'codepen' // 自訂：完整範例（成果 / HTML / CSS / JS 分頁＋「在 CodePen 開啟」），成果分頁直接執行同一份程式碼
  data: { title: string; html: string; css: string; js: string; height?: number }
}

export type Block = { id: string } & (
  | HeaderBlock
  | ParagraphBlock
  | ListBlock
  | CodeBlock
  | QuoteBlock
  | WarningBlock
  | TableBlock
  | ImageBlock
  | DelimiterBlock
  | DemoBlock
  | CodePenBlock
)

/** Editor.js 的輸出格式 */
export interface OutputData {
  time: number // 最後編輯時間（Unix 毫秒）
  version: string // Editor.js 版本
  blocks: Block[]
}

/** 難度：1 入門、2 初階、3 中階、4 進階、5 專精 */
export type PostLevel = 1 | 2 | 3 | 4 | 5

export interface Post {
  id: string // 文章編號（固定不變，之後接資料庫時當主鍵）
  slug: string // 網址：/articles/{slug}
  title: string
  excerpt: string // 摘要：列表、SEO 描述、分享卡片
  category: 'frontend' | 'motion' | 'design' | 'notes' // 對應 Articles 頁的分類（shared/articles.ts）
  tags: string[]
  author: { name: string; url?: string }
  publishedAt: string // ISO 8601；草稿改為發佈時要更新成實際發佈日，RSS 閱讀器依此排序（見 server/routes/rss.xml.ts）
  updatedAt?: string
  cover?: { src: string; alt: string }
  status: 'published' | 'draft'
  // 系列文章（例如「基礎 / 進階」）：同一個 key 的文章依 part 排序，文章頁會顯示系列導覽與上一篇 / 下一篇
  series?: { key: string; title: string; part: number }
  level?: PostLevel // 難度 1～5（標籤見 LEVEL_LABEL）
  content: OutputData
}

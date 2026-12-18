<script setup lang="ts">
  import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
  import gsap from 'gsap'
  import { ARTICLE_ARCHIVE, ARTICLE_CHAPTERS } from '#shared/articles'

  /**
   * ArticlesArchive：Articles 頁尾的文章總覽（版面參考 Gallery 的 Works 區）。
   *   左欄：標題、搜尋框、分類 / 系列篩選、頁尾連結（行動版改為上方一列，篩選可橫向捲動）
   *   右側：符合條件的篇數與目前條件（可點擊清除）＋文章清單
   * 區塊高度固定為 Panel 的可視高度：頁面捲到底、整個區塊停在畫面上時（docked），文章清單才可在區塊內捲動；
   * 還沒捲到底時清單不攔截滾輪，頁面照常往下捲。
   * 搜尋比對標題、摘要、標籤、分類與系列名稱，空白分隔的多個關鍵字須全部符合。
   */

  const props = defineProps<{ docked: boolean }>()
  const emit = defineEmits<{ focus: []; top: [] }>()

  const META = {
    index: '05',
    title: 'Archive',
    desc: 'Every article in one place. Search by title, topic or tag, or narrow it down by chapter and series.'
  }

  const items = ARTICLE_ARCHIVE

  // ── 篩選：全部 / 分類（c:）/ 系列（s:） ──
  type FilterKey = 'all' | `c:${string}` | `s:${string}`
  const chapters = ARTICLE_CHAPTERS.map((chapter) => ({
    key: chapter.key,
    label: chapter.label,
    count: items.filter((item) => item.category.key === chapter.key).length
  })).filter((chapter) => chapter.count > 0)

  // 系列：已發佈兩篇以上才列出（同文章頁的系列導覽）
  const seriesList = (() => {
    const map = new Map<string, { key: string; title: string; count: number }>()
    for (const item of items) {
      if (!item.series) continue
      const entry = map.get(item.series.key) ?? { key: item.series.key, title: item.series.title, count: 0 }
      entry.count++
      map.set(item.series.key, entry)
    }
    return [...map.values()].filter((series) => series.count >= 2)
  })()
  const isSeries = (key?: string) => !!key && seriesList.some((series) => series.key === key)

  const filter = ref<FilterKey>('all')
  const query = ref('')

  const tokens = computed(() => query.value.trim().toLowerCase().split(/\s+/).filter(Boolean))
  const matchesFilter = (item: (typeof items)[number], key: FilterKey) => {
    if (key === 'all') return true
    if (key.startsWith('c:')) return item.category.key === key.slice(2)
    return item.series?.key === key.slice(2)
  }
  const visible = computed(() =>
    items.filter((item) => matchesFilter(item, filter.value) && tokens.value.every((t) => item.search.includes(t)))
  )

  const filterLabel = (key: FilterKey) => {
    if (key === 'all') return 'All articles'
    if (key.startsWith('c:')) return chapters.find((chapter) => chapter.key === key.slice(2))?.label ?? key.slice(2)
    return seriesList.find((series) => series.key === key.slice(2))?.title ?? key.slice(2)
  }

  const pad = (n: number) => String(n).padStart(2, '0')
  const countText = (n: number) => `${pad(n)} ${n === 1 ? 'article' : 'articles'}`

  const { output: titleOut, setText: setTitle } = useTextScramble({ duration: 24 })

  const root = ref<HTMLElement | null>(null)
  const titleEl = ref<HTMLElement | null>(null)
  const viewport = ref<HTMLElement | null>(null)
  const list = ref<HTMLElement | null>(null)

  let reduceMotion = false
  const rowEls = () => [...(list.value?.querySelectorAll<HTMLElement>('.archive-row') ?? [])]

  // 換條件後：清單捲回頂端，文章依序浮現
  const revealRows = async () => {
    await nextTick()
    if (viewport.value) viewport.value.scrollTop = 0
    const rows = rowEls()
    gsap.killTweensOf(rows)
    if (reduceMotion) return
    gsap.fromTo(
      rows.slice(0, 12),
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.04, clearProps: 'all' }
    )
  }

  /** 切換篩選（也給頁面呼叫：各分類的「View all」）；區塊還沒停在畫面上時請頁面捲過來 */
  const select = (key: FilterKey) => {
    if (!props.docked) emit('focus')
    if (key === filter.value) return
    filter.value = key
    revealRows()
  }

  const clearAll = () => {
    query.value = ''
    select('all')
  }

  // 搜尋框取得焦點時，區塊還沒停在畫面上就請頁面捲過來
  const onSearchFocus = () => {
    if (!props.docked) emit('focus')
  }
  const onSearchInput = () => {
    if (viewport.value) viewport.value.scrollTop = 0
  }

  // 標題捲入畫面時解碼一次
  let observer: IntersectionObserver | null = null
  onMounted(() => {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setTitle(META.title)
        observer?.disconnect()
      },
      { threshold: 0.4 }
    )
    if (titleEl.value) observer.observe(titleEl.value)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    gsap.killTweensOf(rowEls())
  })

  defineExpose({ select, root })
</script>

<template>
  <section
    id="articles-archive"
    ref="root"
    class="archive flex flex-col md:flex-row"
    :class="{ 'is-docked': props.docked }"
    aria-labelledby="archive-title"
  >
    <!-- 左欄：標題、搜尋、篩選（行動版改為上方一列） -->
    <aside class="archive-aside p-line shrink-0 border-b-[0.5px] md:border-r-[0.5px] md:border-b-0">
      <p class="dot-caption"><i></i>{{ META.index }} · All articles</p>
      <h2 id="archive-title" ref="titleEl" class="archive-title">
        <span class="sr-only">{{ META.title }}</span>
        <span aria-hidden="true" v-html="titleOut || '&nbsp;'"></span>
      </h2>
      <p class="archive-desc">{{ META.desc }}</p>

      <div class="search p-line" role="search">
        <svg class="search-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="7" cy="7" r="5" />
          <path d="m11 11 3.5 3.5" />
        </svg>
        <input
          v-model="query"
          type="search"
          class="search-input"
          placeholder="Search title, topic or tag"
          aria-label="搜尋文章"
          autocomplete="off"
          enterkeyhint="search"
          @focus="onSearchFocus"
          @input="onSearchInput"
          @keydown.esc="query = ''"
        />
        <button v-if="query" type="button" class="search-clear" aria-label="清除搜尋" @click="query = ''">✕</button>
      </div>

      <ul class="filter-list" aria-label="文章分類與系列">
        <li class="filter-all">
          <button type="button" class="filter-btn filter-head" :aria-pressed="filter === 'all'" @click="select('all')">
            <span class="filter-box" aria-hidden="true"></span>
            <span class="filter-name">All articles</span>
            <span class="filter-count tabular-nums">{{ pad(items.length) }}</span>
          </button>
        </li>
        <li class="filter-group">
          <p class="filter-label">Chapters</p>
          <ul class="filter-subs">
            <li v-for="chapter in chapters" :key="chapter.key">
              <button
                type="button"
                class="filter-btn filter-sub"
                :aria-pressed="filter === `c:${chapter.key}`"
                @click="select(`c:${chapter.key}`)"
              >
                <span class="filter-box" aria-hidden="true"></span>
                <span class="filter-name">{{ chapter.label }}</span>
                <span class="filter-count tabular-nums">({{ chapter.count }})</span>
              </button>
            </li>
          </ul>
        </li>
        <li v-if="seriesList.length" class="filter-group">
          <p class="filter-label">Series</p>
          <ul class="filter-subs">
            <li v-for="series in seriesList" :key="series.key">
              <button
                type="button"
                class="filter-btn filter-sub"
                :aria-pressed="filter === `s:${series.key}`"
                @click="select(`s:${series.key}`)"
              >
                <span class="filter-box" aria-hidden="true"></span>
                <span class="filter-name">{{ series.title }}</span>
                <span class="filter-count tabular-nums">({{ series.count }})</span>
              </button>
            </li>
          </ul>
        </li>
      </ul>

      <div class="archive-links hidden md:flex">
        <NuxtLink to="/gallery" class="link-hover"><span>Gallery →</span></NuxtLink>
        <a href="/rss.xml" target="_blank" rel="noopener" class="link-hover"><span>RSS ↗</span></a>
        <button type="button" class="link-hover" @click="emit('top')"><span>Back to top ↑</span></button>
      </div>
    </aside>

    <!-- 右側：篇數與目前條件＋文章清單 -->
    <div class="archive-main flex min-h-0 min-w-0 flex-1 flex-col">
      <div class="archive-head p-line flex shrink-0 flex-wrap items-center gap-2 border-b-[0.5px]">
        <span class="archive-count tabular-nums" aria-live="polite">{{ countText(visible.length) }}</span>
        <button
          type="button"
          class="archive-chip"
          :class="{ 'is-clearable': filter !== 'all' }"
          :disabled="filter === 'all'"
          :aria-label="filter === 'all' ? undefined : `清除篩選：${filterLabel(filter)}`"
          @click="select('all')"
        >
          {{ filterLabel(filter) }}<span v-if="filter !== 'all'" class="archive-chip-x" aria-hidden="true">✕</span>
        </button>
        <button
          v-if="query.trim()"
          type="button"
          class="archive-chip is-clearable"
          :aria-label="`清除搜尋：${query.trim()}`"
          @click="query = ''"
        >
          “{{ query.trim() }}”<span class="archive-chip-x" aria-hidden="true">✕</span>
        </button>
      </div>

      <div ref="viewport" class="archive-viewport min-h-0 flex-1">
        <ol ref="list" class="archive-list">
          <li v-for="item in visible" :key="item.slug" class="archive-row p-line border-b-[0.5px]">
            <NuxtLink :to="item.link" class="row-link" data-cursor="Read">
              <span class="row-date tabular-nums">{{ item.date }}</span>
              <span class="row-body">
                <span class="row-meta">
                  {{ item.category.label }}
                  <template v-if="item.series && isSeries(item.series.key)">
                    · {{ item.series.title }} {{ pad(item.series.part) }}</template
                  >
                  · {{ item.readTime }}
                </span>
                <span class="row-title">{{ item.title }}</span>
                <span class="row-excerpt">{{ item.excerpt }}</span>
              </span>
              <span class="row-arrow" aria-hidden="true">→</span>
            </NuxtLink>
          </li>
        </ol>

        <div v-if="!visible.length" class="archive-empty">
          <p>No articles match these filters yet.</p>
          <button type="button" class="link-hover" @click="clearAll"><span>Clear filters</span></button>
        </div>

        <!-- 行動版：頁尾連結放在清單最後 -->
        <div class="archive-links archive-links-m md:hidden">
          <NuxtLink to="/gallery" class="link-hover"><span>Gallery →</span></NuxtLink>
          <a href="/rss.xml" target="_blank" rel="noopener" class="link-hover"><span>RSS ↗</span></a>
          <button type="button" class="link-hover" @click="emit('top')"><span>Top ↑</span></button>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
  /* 高度固定為 Panel 可視高度（--view-h 由頁面量測）；底色略深，清單文字在背景照片上才清楚 */
  .archive {
    height: var(--view-h, 80vh);
    background: rgb(11 11 11 / 0.55);
  }

  .p-line {
    border-color: var(--panel-line);
  }

  .dot-caption {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.85;

    i {
      width: 4px;
      height: 4px;
      background: currentColor;
    }
  }

  /* ── 左欄 ── */
  .archive-aside {
    display: flex;
    flex-direction: column;
    padding: 16px 16px 12px;

    > * {
      flex-shrink: 0;
    }

    @media (min-width: 768px) {
      width: clamp(260px, 26%, 360px);
      padding: 28px 24px 24px;
      overflow-y: auto;
      scrollbar-width: none;
    }
  }

  .archive-title {
    min-height: 1.05em;
    margin-top: 10px;
    font-size: clamp(28px, 3.2vw, 48px);
    font-weight: 700;
    line-height: 1.02;
    text-transform: uppercase;
  }

  .archive-desc {
    max-width: 22rem;
    margin-top: 12px;
    font-size: 12px;
    line-height: 1.5;
    opacity: 0.75;

    @media (max-width: 767px) {
      display: none;
    }
  }

  /* 搜尋框：底線樣式，與篩選清單的細線一致 */
  .search {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 20px;
    padding: 8px 0;
    border-bottom: 0.5px solid var(--panel-line);
    transition: border-color 0.3s;

    &:focus-within {
      border-color: var(--panel-fg);
    }

    @media (max-width: 767px) {
      margin-top: 12px;
    }
  }

  .search-icon {
    flex-shrink: 0;
    width: 13px;
    height: 13px;
    stroke-width: 1.2;
    opacity: 0.7;
  }

  .search-input {
    flex: 1;
    min-width: 0;
    background: transparent;
    font-size: 14px;
    outline: none;

    &::placeholder {
      color: currentColor;
      opacity: 0.45;
    }

    /* 隱藏瀏覽器內建的清除鈕，改用自訂的 ✕ */
    &::-webkit-search-cancel-button {
      appearance: none;
    }
  }

  .search-clear {
    flex-shrink: 0;
    padding: 2px 4px;
    font-size: 10px;
    opacity: 0.7;
    cursor: pointer;

    &:hover {
      opacity: 1;
    }
  }

  /* 篩選清單：桌機為直式分組清單；行動版攤平成一列橫向捲動的選項 */
  .filter-list {
    margin: 20px 0;
    border-top: 0.5px solid var(--panel-line);

    @media (max-width: 767px) {
      display: flex;
      gap: 6px;
      margin: 12px -16px 0;
      padding: 0 16px 2px;
      border-top: 0;
      overflow-x: auto;
      scrollbar-width: none;

      .filter-group,
      .filter-subs,
      .filter-subs li {
        display: contents;
      }

      .filter-label {
        display: none;
      }
    }
  }

  .filter-label {
    padding: 14px 0 4px;
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.5;
  }

  .filter-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 9px 0;
    font-size: 11px;
    letter-spacing: 0.06em;
    text-align: left;
    text-transform: uppercase;
    cursor: pointer;
    transition: opacity 0.3s;

    @media (max-width: 767px) {
      flex-shrink: 0;
      width: auto;
      gap: 6px;
      padding: 6px 10px;
      border: 0.5px solid var(--panel-line);
      border-radius: 999px;
      white-space: nowrap;
    }
  }

  .filter-head {
    border-bottom: 0.5px solid var(--panel-line);
    font-weight: 700;
  }

  .filter-subs {
    padding-bottom: 10px;
    border-bottom: 0.5px solid var(--panel-line);
  }

  .filter-sub {
    padding: 5px 0 5px 2px;
    font-size: 10px;
    opacity: 0.65;

    @media (max-width: 767px) {
      padding: 6px 10px;
    }
  }

  /* 方框標記：選取時填滿（同 Gallery Works 的篩選） */
  .filter-box {
    position: relative;
    flex-shrink: 0;
    width: 9px;
    height: 9px;
    border: 0.5px solid currentColor;

    &::after {
      content: '';
      position: absolute;
      inset: 1.5px;
      background: currentColor;
      transform: scale(0);
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @media (max-width: 767px) {
      display: none;
    }
  }

  .filter-name {
    flex: 1;
    min-width: 0;
  }

  .filter-count {
    opacity: 0.5;
  }

  .filter-btn[aria-pressed='true'] {
    opacity: 1;

    .filter-box::after {
      transform: scale(1);
    }

    .filter-name {
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    @media (max-width: 767px) {
      background: var(--panel-fg);
      color: var(--panel-bg);
      text-shadow: none;

      .filter-name {
        text-decoration: none;
      }
    }
  }

  @media (hover: hover) {
    .filter-btn:hover {
      opacity: 1;

      .filter-name {
        text-decoration: underline;
        text-underline-offset: 3px;
      }
    }
  }

  .archive-links {
    flex-wrap: wrap;
    gap: 6px 16px;
    margin-top: auto;
    padding-top: 12px;
  }

  .archive-links-m {
    display: flex;
    justify-content: space-between;
    margin: 0;
    padding: 20px 16px 28px;

    @media (min-width: 768px) {
      display: none;
    }
  }

  /* ── 右側 ── */
  .archive-head {
    min-height: 44px;
    padding: 8px 16px;
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;

    @media (min-width: 768px) {
      min-height: 52px;
      padding: 8px 24px;
    }
  }

  .archive-count {
    margin-right: 4px;
    opacity: 0.7;
  }

  .archive-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    max-width: 100%;
    padding: 5px 10px;
    border: 0.5px solid var(--panel-line);
    border-radius: 999px;
    text-transform: none;
    opacity: 0.6;

    &.is-clearable {
      opacity: 1;
      cursor: pointer;
    }
  }

  .archive-chip-x {
    font-size: 9px;
  }

  /* 文章清單：只有區塊停在畫面上（頁面已捲到底）時才可在區塊內捲動 */
  .archive-viewport {
    overflow: hidden;
    overscroll-behavior: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--panel-line) transparent;
  }

  .is-docked .archive-viewport {
    overflow-y: auto;
  }

  .row-link {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 6px 16px;
    padding: 18px 16px;
    transition: background-color 0.3s;

    @media (min-width: 768px) {
      grid-template-columns: 96px 1fr auto;
      gap: 24px;
      padding: 22px 24px;
    }

    &:hover,
    &:focus-visible {
      outline: none;
      background: rgb(255 255 255 / 0.06);

      .row-title {
        background-size: 100% 1px;
      }

      .row-arrow {
        transform: translateX(4px);
        opacity: 1;
      }
    }
  }

  .row-date {
    grid-column: 1 / -1;
    font-size: 10px;
    letter-spacing: 0.08em;
    opacity: 0.6;

    @media (min-width: 768px) {
      grid-column: auto;
      padding-top: 3px;
    }
  }

  .row-body {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .row-meta {
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.7;
  }

  .row-title {
    align-self: flex-start;
    margin-top: 8px;
    font-size: clamp(17px, 1.5vw, 21px);
    font-weight: 700;
    line-height: 1.3;
    background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat;
    transition: background-size 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* 摘要最多兩行 */
  .row-excerpt {
    display: -webkit-box;
    max-width: 44rem;
    margin-top: 6px;
    overflow: hidden;
    font-size: 13px;
    line-height: 1.6;
    opacity: 0.75;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }

  .row-arrow {
    align-self: center;
    font-size: 14px;
    opacity: 0.5;
    transition:
      transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.3s;
  }

  .archive-empty {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 32px 16px;
    font-size: 14px;

    @media (min-width: 768px) {
      padding: 40px 24px;
    }
  }

  /* 文字連結：hover 時白底由左往右刷入、文字反黑（同頁面其他連結） */
  .link-hover {
    position: relative;
    padding: 2px 4px;
    margin-left: -4px;
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--panel-fg, #fff);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.3s cubic-bezier(0.7, 0, 0.3, 1);
    }

    > span {
      position: relative;
    }

    &:hover,
    &:focus-visible {
      outline: none;
      color: var(--panel-bg, #000);
      text-shadow: none;

      &::before {
        transform: scaleX(1);
      }
    }
  }

  :deep(.scramble-dud) {
    opacity: 0.6;
  }
</style>

import type { Post } from './types'

/**
 * CSS filter 濾鏡系列（1/3）：基礎篇。
 * 改寫自 2024.05 發表於 Medium（JoinX 哲煜科技）的〈CSS Filter 濾鏡實用效果〉，系列拆成三篇：
 *   基礎篇（本篇）：運作原理、函式一覽與順序、transition 補間規則、調色與明暗的應用
 *   陰影與模糊篇：drop-shadow、描邊、霓虹光暈、背景模糊、模糊漸顯載入、遮罩與注意事項
 *   創意應用篇：氛圍光暈、捲動模糊、SVG 濾鏡（黏稠選單、雙色調）
 * 讀者：會寫 HTML / CSS 的前端或設計背景讀者。
 * 範例：開頭的 Playground 為站內 demo 元件（站內照片）；CodePen 範例只用 SVG / CSS 繪製，貼到 CodePen 也能直接執行。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

// ── 灰階 logo 牆 ──
export const LOGOS_HTML = `<ul class="logos">
  <li>
    <a class="logo" href="#" style="--brand: #e63946">
      <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" /></svg>
      Nova
    </a>
  </li>
  <li>
    <a class="logo" href="#" style="--brand: #2a9d8f">
      <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l17 31H3z" /></svg>
      Arcline
    </a>
  </li>
  <li>
    <a class="logo" href="#" style="--brand: #f4a261">
      <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l15 8.5v17L20 37 5 28.5v-17z" /></svg>
      Hexa
    </a>
  </li>
  <li>
    <a class="logo" href="#" style="--brand: #8338ec">
      <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l17 17-17 17L3 20z" /></svg>
      Lumen
    </a>
  </li>
  <li>
    <a class="logo" href="#" style="--brand: #219ebc">
      <svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" rx="9" /></svg>
      Kumo
    </a>
  </li>
  <li>
    <a class="logo" href="#" style="--brand: #06a77d">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="12" fill="none" stroke="currentColor" stroke-width="6" />
      </svg>
      Orbit
    </a>
  </li>
</ul>`

export const LOGOS_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  background: #f7f7f5;
  font-family: system-ui, sans-serif;
}

.logos {
  display: grid;
  grid-template-columns: repeat(3, minmax(120px, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 22px 16px;
  border: 1px solid #e3e3df;
  border-radius: 10px;
  background: #ffffff;
  color: var(--brand);
  font-size: 20px;
  font-weight: 800;
  text-decoration: none;
  /* 預設：灰階＋半透明；opacity() 寫在 filter 裡，和 grayscale 一起補間 */
  filter: grayscale(100%) opacity(55%);
  transition: filter 0.3s ease;
}

.logo svg {
  width: 28px;
  height: 28px;
  fill: var(--brand);
}

.logo:hover,
.logo:focus-visible {
  filter: grayscale(0%) opacity(100%);
  outline: none;
}

.logo:focus-visible {
  box-shadow: 0 0 0 2px var(--brand);
}

/* 觸控裝置沒有 hover：直接顯示彩色 */
@media (hover: none) {
  .logo {
    filter: none;
  }
}`

export const LOGOS_JS = `// 範例中的連結沒有實際網址，點擊時不跳轉
document.querySelectorAll('.logo').forEach(function (link) {
  link.addEventListener('click', function (event) {
    event.preventDefault()
  })
})`

// ── 圖片卡片 hover：調暗並顯示標題 ──
export const CARDS_HTML = `<!-- 示範用的風景照：Lorem Picsum 提供的免費假圖（原圖來自 Unsplash） -->
<div class="grid">
  <a class="card" href="#">
    <img class="thumb" src="https://picsum.photos/id/1015/400/500" alt="峽灣與湖面" width="200" height="250" />
    <div class="meta">
      <span class="tag">Travel</span>
      <h3>Fjord Morning</h3>
    </div>
  </a>
  <a class="card" href="#">
    <img class="thumb" src="https://picsum.photos/id/1016/400/500" alt="夕陽下的紅色峽谷" width="200" height="250" />
    <div class="meta">
      <span class="tag">Landscape</span>
      <h3>Red Canyon</h3>
    </div>
  </a>
  <a class="card" href="#">
    <img class="thumb" src="https://picsum.photos/id/1039/400/500" alt="森林裡的瀑布" width="200" height="250" />
    <div class="meta">
      <span class="tag">Nature</span>
      <h3>Forest Falls</h3>
    </div>
  </a>
</div>`

export const CARDS_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  background: #f4f4f2;
  font-family: system-ui, sans-serif;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(120px, 200px));
  gap: 16px;
}

.card {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 12px;
  color: #ffffff;
  text-decoration: none;
}

.thumb {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  /* 預設也寫出 brightness 與 saturate，hover 時只改數值 */
  filter: brightness(100%) saturate(100%);
  transition:
    filter 0.4s ease,
    transform 0.6s ease;
}

/* hover：調暗讓白字清楚，同時稍微提高飽和度、放大，畫面不會變得灰暗 */
.card:hover .thumb,
.card:focus-visible .thumb {
  filter: brightness(55%) saturate(120%);
  transform: scale(1.06);
}

.meta {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 16px;
  opacity: 0;
  transform: translateY(12px);
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
}

.card:hover .meta,
.card:focus-visible .meta {
  opacity: 1;
  transform: none;
}

.tag {
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.8;
}

.meta h3 {
  margin: 4px 0 0;
  font-size: 18px;
}

.card:focus-visible {
  outline: 2px solid #1d1d1f;
  outline-offset: 3px;
}

/* 觸控裝置沒有 hover：直接顯示調暗後的狀態與標題 */
@media (hover: none) {
  .thumb {
    filter: brightness(70%);
  }

  .meta {
    opacity: 1;
    transform: none;
  }
}`

export const CARDS_JS = `// 範例中的連結沒有實際網址，點擊時不跳轉
document.querySelectorAll('.card').forEach(function (card) {
  card.addEventListener('click', function (event) {
    event.preventDefault()
  })
})`

// ── 主題色切換：介面用 CSS 變數，插圖用 hue-rotate ──
export const THEME_HTML = `<div class="page">
  <header class="nav">
    <span class="logo"><i aria-hidden="true"></i>Metricly</span>
    <nav class="links" aria-label="主選單">
      <a href="#">Product</a>
      <a href="#">Pricing</a>
      <a href="#">Docs</a>
    </nav>
    <a class="signin" href="#">Sign in</a>
  </header>

  <section class="hero">
    <div class="copy">
      <span class="eyebrow">Analytics Platform</span>
      <h1>讓團隊用數據做出更好的決策</h1>
      <p>整合各平台的流量與營收，一個儀表板看懂成長趨勢。</p>
      <div class="actions">
        <button class="btn-primary" type="button">免費試用</button>
        <button class="btn-ghost" type="button">預約展示</button>
      </div>
    </div>

    <!-- 產品插圖：彩色的資料圖形＋灰白的介面框架 -->
    <svg class="art" viewBox="0 0 240 180" aria-hidden="true">
      <rect x="0.5" y="0.5" width="239" height="179" rx="12" fill="#ffffff" stroke="#e4e4e7" />
      <path d="M12.5 0.5h215a12 12 0 0 1 12 12v6H0.5v-6a12 12 0 0 1 12-12z" fill="#f4f4f5" />
      <circle cx="12" cy="10" r="3" fill="#d4d4d8" />
      <circle cx="22" cy="10" r="3" fill="#d4d4d8" />
      <circle cx="32" cy="10" r="3" fill="#d4d4d8" />
      <rect x="0.5" y="18.5" width="44" height="161" fill="#fafafa" />
      <rect x="8" y="30" width="29" height="8" rx="4" fill="#dbeafe" />
      <rect x="8" y="46" width="29" height="6" rx="3" fill="#e4e4e7" />
      <rect x="8" y="58" width="22" height="6" rx="3" fill="#e4e4e7" />
      <rect x="8" y="70" width="26" height="6" rx="3" fill="#e4e4e7" />

      <rect x="56" y="30" width="80" height="42" rx="6" fill="#ffffff" stroke="#e4e4e7" />
      <rect x="64" y="38" width="32" height="5" rx="2.5" fill="#d4d4d8" />
      <rect x="64" y="50" width="44" height="12" rx="3" fill="#1d4ed8" />
      <rect x="112" y="52" width="16" height="8" rx="4" fill="#dbeafe" />
      <rect x="146" y="30" width="82" height="42" rx="6" fill="#ffffff" stroke="#e4e4e7" />
      <rect x="154" y="38" width="28" height="5" rx="2.5" fill="#d4d4d8" />
      <rect x="154" y="50" width="38" height="12" rx="3" fill="#3b82f6" />
      <rect x="198" y="52" width="22" height="8" rx="4" fill="#dbeafe" />

      <rect x="56" y="82" width="172" height="86" rx="6" fill="#ffffff" stroke="#e4e4e7" />
      <path d="M66 106h152M66 126h152M66 146h152" stroke="#f4f4f5" stroke-width="1" />
      <path d="M66 150 92 136l24 6 26-22 26 8 26-24 18 6V158H66z" fill="#dbeafe" />
      <path
        d="M66 150 92 136l24 6 26-22 26 8 26-24 18 6"
        fill="none"
        stroke="#3b82f6"
        stroke-width="2.5"
        stroke-linejoin="round"
      />
      <circle cx="194" cy="104" r="4.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="2" />
    </svg>
  </section>
</div>

<div class="themes" role="group" aria-label="選擇主題色">
  <button class="theme is-active" type="button" data-hue="0" data-main="#3b82f6" data-accent="#1d4ed8" data-soft="#dbeafe" aria-pressed="true">Blue</button>
  <button class="theme" type="button" data-hue="315" data-main="#009ea5" data-accent="#006e8d" data-soft="#cfefee" aria-pressed="false">Teal</button>
  <button class="theme" type="button" data-hue="40" data-main="#9965ff" data-accent="#8130d7" data-soft="#ece5ff" aria-pressed="false">Violet</button>
  <button class="theme" type="button" data-hue="150" data-main="#f06031" data-accent="#bd3600" data-soft="#ffe3dc" aria-pressed="false">Orange</button>
</div>

<pre class="output"></pre>`

export const THEME_CSS = `/* 介面的主題色：由 CSS 變數控制，色碼和設計稿完全一致 */
:root {
  --accent: #1d4ed8;
  --accent-soft: #dbeafe;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 16px;
  background: #f4f4f5;
  color: #18181b;
  font-family: system-ui, sans-serif;
}

a {
  color: inherit;
  text-decoration: none;
}

.page {
  width: min(640px, 94vw);
  overflow: hidden;
  border: 1px solid #e4e4e7;
  border-radius: 14px;
  background: #ffffff;
}

.nav {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 14px 24px;
  border-bottom: 1px solid #f0f0f2;
  font-size: 13px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
}

.logo i {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  background: var(--accent);
  transition: background-color 0.4s ease;
}

.links {
  display: flex;
  gap: 18px;
  color: #71717a;
}

.signin {
  margin-left: auto;
  font-weight: 600;
}

.hero {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 32px 24px 36px;
}

.copy {
  flex: 1;
  min-width: 0;
}

.eyebrow {
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition: color 0.4s ease;
}

h1 {
  margin: 10px 0;
  font-size: 24px;
  line-height: 1.35;
}

p {
  margin: 0 0 20px;
  color: #52525b;
  font-size: 14px;
  line-height: 1.7;
}

.actions {
  display: flex;
  gap: 10px;
}

.btn-primary,
.btn-ghost {
  padding: 9px 16px;
  border-radius: 8px;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary {
  border: 1px solid var(--accent);
  background: var(--accent);
  color: #ffffff;
  transition:
    background-color 0.4s ease,
    border-color 0.4s ease;
}

.btn-ghost {
  border: 1px solid #d4d4d8;
  background: #ffffff;
  color: #18181b;
}

/* 插圖的主題色：整張圖一起旋轉色相；灰白的介面框架不受影響 */
.art {
  width: 240px;
  flex-shrink: 0;
  filter: hue-rotate(var(--hue, 0deg)) drop-shadow(0 12px 24px rgb(24 24 27 / 0.08));
  transition: filter 0.4s ease;
}

.themes {
  display: flex;
  gap: 8px;
}

.theme {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid #d4d4d8;
  border-radius: 999px;
  background: #ffffff;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.theme::before {
  content: '';
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--swatch);
}

.theme.is-active {
  border-color: #18181b;
}

.output {
  margin: 0;
  color: #52525b;
  font-size: 12px;
  line-height: 1.6;
}

/* 窄螢幕：插圖改到文字下方，隱藏次要選單 */
@media (max-width: 560px) {
  .links {
    display: none;
  }

  .hero {
    flex-direction: column;
    align-items: stretch;
  }

  .art {
    width: 100%;
  }
}`

export const THEME_JS = `const root = document.documentElement
const art = document.querySelector('.art')
const output = document.querySelector('.output')
const themes = document.querySelectorAll('.theme')

function apply(theme) {
  // 介面：直接指定設計稿上的色碼
  root.style.setProperty('--accent', theme.dataset.accent)
  root.style.setProperty('--accent-soft', theme.dataset.soft)
  // 插圖：只需要一個旋轉角度
  art.style.setProperty('--hue', theme.dataset.hue + 'deg')

  output.textContent =
    '--accent: ' + theme.dataset.accent + ';  /* 介面 */\\n' +
    'filter: hue-rotate(' + theme.dataset.hue + 'deg);  /* 插圖 */'

  themes.forEach(function (item) {
    item.classList.toggle('is-active', item === theme)
    item.setAttribute('aria-pressed', String(item === theme))
  })
}

themes.forEach(function (theme) {
  theme.style.setProperty('--swatch', theme.dataset.main)
  theme.addEventListener('click', function () {
    apply(theme)
  })
})

// 範例中的連結沒有實際網址，點擊時不跳轉
document.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', function (event) {
    event.preventDefault()
  })
})

apply(themes[0])`

export const cssFilterBasicPost: Post = {
  id: 'post-0008',
  slug: 'css-filter-basic',
  title: 'CSS filter 濾鏡基礎：函式原理與調色應用',
  excerpt:
    '無須每次都讓設計師出馬：CSS filter 能在瀏覽器裡即時做出灰階、懷舊、亮度與調色，還能隨 hover 與狀態切換做動畫。本篇討論 filter 的運作方式、函式順序與 transition 規則，併示範灰階效果、作品卡片 hover、主題色切換與深色模式。',
  category: 'design',
  tags: ['CSS', 'filter', 'Color', 'Dark Mode'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2024-05-24T12:00:00+08:00',
  updatedAt: '2026-12-01T18:00:00+08:00',
  status: 'published',
  level: 2, // 初階：會寫 HTML / CSS
  series: { key: 'css-filter', title: 'CSS filter 濾鏡', part: 1 },
  content: {
    time: 1796119200000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '網站上的客製圖片多半仰賴設計師製作，只要想調整色調、加個陰影，就得請設計師重新出圖，來回耗時，圖片本身也缺乏彈性。其實 CSS 的 <code>filter</code> 屬性即可在瀏覽器裡即時處理灰階、懷舊、模糊、陰影、亮度與對比，類似修圖軟體的基本功能。差別在於它<b>不會改動原始檔</b>，可以<b>依狀態切換</b>，也能<b>搭配 transition 做出動畫</b>，替網頁增加互動。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '本系列預計分成三篇：本篇說明 filter 的運作方式與調色、明暗類函式；<a href="/articles/css-filter-shadow-blur">陰影與模糊篇</a>介紹 drop-shadow 與 blur 的幾種情境；<a href="/articles/css-filter-creative">創意應用篇</a>則看看設計師如何組合 filter 與 SVG 濾鏡，做出更有記憶點的效果。本篇聚焦在調色與明暗類的函式：'
        }
      },
      {
        id: 'intro-demo',
        type: 'demo',
        data: {
          component: 'css-filter-playground',
          caption: '拖曳滑桿調整各函式，或點選預設組合；按住「比較原圖」可暫時移除濾鏡。下方會同步產生對應的 CSS。'
        }
      },
      {
        id: 'h-basics',
        type: 'header',
        data: { text: 'filter 如何運作', level: 2 }
      },
      {
        id: 'basics-1',
        type: 'paragraph',
        data: {
          text: 'filter 作用在元素<b>繪製完成的結果</b>上：瀏覽器先把元素連同背景、文字、子元素畫出來，再對整個畫面做影像處理。因此不只圖片，元素也能套用。'
        }
      },
      {
        id: 'basics-code',
        type: 'code',
        data: {
          language: 'css',
          code: `.photo {
  /* 單一函式 */
  filter: grayscale(100%);
}

.photo-retro {
  /* 多個函式以空白分隔，由左到右依序套用 */
  filter: sepia(60%) contrast(110%) brightness(105%);
}

.photo-reset {
  /* 取消濾鏡 */
  filter: none;
}`
        }
      },
      {
        id: 'basics-2',
        type: 'paragraph',
        data: { text: 'filter 提供的函式如下，大致可以分成調色、明暗、形狀三類：' }
      },
      {
        id: 'basics-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['函式', '作用', '數值'],
            ['<code>grayscale()</code>', '轉為灰階', '0%（原色）～ 100%（全灰）'],
            ['<code>sepia()</code>', '轉為褐色調', '0% ～ 100%'],
            ['<code>saturate()</code>', '飽和度', '100% 為原色；0% 等同灰階，超過 100% 更鮮豔'],
            ['<code>hue-rotate()</code>', '色相旋轉', '角度；0deg 為原色，轉 360deg 回到原色'],
            ['<code>invert()</code>', '反轉顏色', '0% ～ 100%；50% 時會變成一片灰'],
            ['<code>brightness()</code>', '亮度', '100% 為原圖；0% 全黑，超過 100% 更亮'],
            ['<code>contrast()</code>', '對比', '100% 為原圖；0% 全灰，超過 100% 對比更強'],
            ['<code>opacity()</code>', '透明度', '100% 不透明；0% 完全透明'],
            ['<code>blur()</code>', '高斯模糊', '長度（px、rem）；不接受百分比'],
            ['<code>drop-shadow()</code>', '依內容輪廓產生陰影', '水平位移、垂直位移、模糊、顏色'],
            ['<code>url()</code>', '套用 SVG 濾鏡', '指向 SVG 中的 <code>&lt;filter&gt;</code> 元素']
          ]
        }
      },
      {
        id: 'basics-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '百分比與數字皆可使用',
          message:
            '調色與明暗類的函式：grayscale、sepia、saturate、invert、brightness、contrast、opacity 都可使用數字或百分比：<code>grayscale(1)</code> 等同 <code>grayscale(100%)</code>，<code>brightness(1.2)</code> 等同 <code>brightness(120%)</code>。統一某種寫法即可。'
        }
      },
      {
        id: 'h-order',
        type: 'header',
        data: { text: '函式的順序會影響結果', level: 3 }
      },
      {
        id: 'order-1',
        type: 'paragraph',
        data: {
          text: '注意：多個函式依序套用，後面的函式處理的是前者函式結果。'
        }
      },
      {
        id: 'order-code',
        type: 'code',
        data: {
          language: 'css',
          code: `/* 先轉灰階再加陰影：陰影維持紅色 */
.a {
  filter: grayscale(100%) drop-shadow(0 0 8px red);
}

/* 先加陰影再轉灰階：連陰影也一起變灰 */
.b {
  filter: drop-shadow(0 0 8px red) grayscale(100%);
}`
        }
      },
      {
        id: 'order-2',
        type: 'paragraph',
        data: { text: '組合多個函式時，如果結果和預期不同，可以先檢查順序。' }
      },
      {
        id: 'basics-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '什麼時候不需要 filter',
          message:
            'filter 是每次繪製時由瀏覽器即時運算的效果。若某張照片永遠只呈現黑白，直接匯出處理好的圖檔反而更省效能。<b>需要隨狀態變化、做動畫，或同張圖多種用途時</b>，才適合 filter 出場。'
        }
      },
      {
        id: 'h-transition',
        type: 'header',
        data: { text: '讓 filter 平順地做 transition', level: 2 }
      },
      {
        id: 'transition-1',
        type: 'paragraph',
        data: {
          text: 'filter 可以搭配 <code>transition</code> 做動畫，瀏覽器補間時，會把前後兩組函式逐一配對，<b>種類與順序都對得上才能平順變化</b>，對不上時可能直接跳到結果。最穩定的寫法是讓兩個狀態的函式清單結構一致、僅更動數值：'
        }
      },
      {
        id: 'transition-code',
        type: 'code',
        data: {
          language: 'css',
          code: `/* 不建議：前後的函式種類不同，無法逐一配對，可能直接跳到結果 */
.a {
  filter: grayscale(100%);
  transition: filter 0.3s;
}
.a:hover {
  filter: brightness(120%);
}

/* 建議：前後寫出相同的函式，只改數值 */
.b {
  filter: grayscale(100%) brightness(100%);
  transition: filter 0.3s;
}
.b:hover {
  filter: grayscale(0%) brightness(120%);
}`
        }
      },
      {
        id: 'h-grayscale',
        type: 'header',
        data: { text: '灰階與懷舊：統一風格、表現狀態', level: 2 }
      },
      {
        id: 'gray-1',
        type: 'paragraph',
        data: {
          text: '灰階去除了色彩的干擾，讓視線集中在形狀與內容本身。多張來源不同的圖片匯集時，例如合作夥伴 logo、團隊成員的照片，色調不一顯得雜亂；統一轉成灰階後畫面整齊，hover 時再恢復彩色，同時也成為互動提示。許多企業官網的合作夥伴或客戶區塊會採如此設計：'
        }
      },
      {
        id: 'gray-pen',
        type: 'codepen',
        data: {
          title: '灰階 logo 牆：hover 恢復彩色',
          html: LOGOS_HTML,
          css: LOGOS_CSS,
          js: LOGOS_JS,
          height: 340
        }
      },
      {
        id: 'gray-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b><code>opacity()</code> 與 <code>opacity</code> 屬性</b>：兩者效果相同，但寫進 filter 裡就能一起做補間。',
            '<b>觸控裝置</b>：手機沒有懸停，灰階狀態會維持，故以 <code>@media (hover: none)</code> 直接顯示彩色。',
            '<b>鍵盤操作</b>：<code>:focus-visible</code> 套用和 <code>:hover</code> 相同效果，Tab 鍵選到時也能看出當前位置。'
          ]
        }
      },
      {
        id: 'gray-2',
        type: 'paragraph',
        data: { text: '灰階也常用來表現「無法操作」的狀態，例如售完的商品：' }
      },
      {
        id: 'gray-code',
        type: 'code',
        data: {
          language: 'css',
          code: `/* 售完的商品：灰階＋稍微調暗，一眼就和可購買的商品區分開 */
.product.is-sold-out img {
  filter: grayscale(100%) brightness(90%);
}`
        }
      },
      {
        id: 'gray-a11y',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '不要只靠顏色傳達狀態',
          message:
            '灰階適合當作輔助，但色覺辨識障礙者與螢幕閱讀器使用者不一定察覺得到。售完、停用等狀態仍要搭配文字標示（例如「已售完」標籤），以及對應的 <code>disabled</code> 或 <code>aria-disabled</code> 屬性。'
        }
      },
      {
        id: 'sepia-1',
        type: 'paragraph',
        data: {
          text: '懷舊的 <code>sepia()</code> 用法相同，適合復古主題、回顧類的時間軸或老照片，能很快把讀者帶進特定的時代氛圍。只用 sepia 的畫面容易偏黃、偏平，通常會再搭配其他函式微調，例如 Playground 的「懷舊」預設：<code>sepia(75%) saturate(85%) brightness(105%) contrast(90%)</code>。'
        }
      },
      {
        id: 'h-tone',
        type: 'header',
        data: { text: '明暗與調色的實用情境', level: 2 }
      },
      {
        id: 'tone-1',
        type: 'paragraph',
        data: {
          text: '<code>brightness()</code>、<code>contrast()</code>、<code>invert()</code>、<code>hue-rotate()</code> 看起來偏向修圖用途，有時想想是否多餘了，但其實在網頁上它們具有幫助畫面更易讀或提升可視性的作用。'
        }
      },
      {
        id: 'tone-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['需求', '寫法', '說明'],
            ['圖片卡片 hover 時變暗', '<code>brightness(55%)</code>', '無須另外疊一層黑色遮罩'],
            ['讓背景圖上的白字更易讀', '<code>brightness(60%)</code>', '降低背景亮度，拉開與文字的對比'],
            ['主題色切換時的整體配色', '<code>hue-rotate(150deg)</code>', '插圖的彩色部分一起旋轉色相'],
            ['深色模式下的照片', '<code>brightness(85%) contrast(110%)</code>', '調暗避免刺眼，再補回對比'],
            ['深色模式下的圖表、線稿', '<code>invert(100%) hue-rotate(180deg)</code>', '明暗反轉，色相轉回原本的顏色'],
            ['黑色圖示改成白色', '<code>brightness(0) invert(100%)</code>', '先壓成全黑，再反轉成全白']
          ]
        }
      },
      {
        id: 'h-cards',
        type: 'header',
        data: { text: '作品卡片的 hover', level: 3 }
      },
      {
        id: 'cards-1',
        type: 'paragraph',
        data: {
          text: '作品集或商家網站很常見的卡片形式：滑鼠移過去時縮圖變暗、略微放大，標題浮現。以往做法是在圖片上疊一層半透明的黑色 <code>::after</code>；但改用 <code>brightness()</code> 可以少一層元素，並且能同時控制飽和度：'
        }
      },
      {
        id: 'cards-pen',
        type: 'codepen',
        data: {
          title: '作品卡片：hover 時調暗並顯示標題',
          html: CARDS_HTML,
          css: CARDS_CSS,
          js: CARDS_JS,
          height: 380
        }
      },
      {
        id: 'cards-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>調暗時提高飽和度</b>：單純降低亮度顏色會顯得灰濁；此時將 <code>saturate()</code> 拉到 120%，暗下來的畫面仍保有色彩。',
            '<b>filter 和 transform 分開設定時間</b>：放大用較長的秒數，調暗用較少秒數，變化較有層次。',
            '<b>觸控裝置直接顯示標題</b>：沒有懸停的裝置上，標題永遠不會呈現，必須用 <code>@media (hover: none)</code> 改成預設就顯示。'
          ]
        }
      },
      {
        id: 'h-theme',
        type: 'header',
        data: { text: '主題色切換時的插圖配色', level: 3 }
      },
      {
        id: 'theme-1',
        type: 'paragraph',
        data: {
          text: '許多網站與 App 會讓使用者選擇外觀的主題色。按鈕、標籤這些介面元素換色相較單純，改 CSS 變數即可；然而類似插圖、背景圖形這類的整張圖，不希望每個主題各請設計師畫一套。此時就輪到 <code>hue-rotate()</code>：它可以把所有顏色沿著色相環一起旋轉，插圖只要更換角度就能跟上主題色。'
        }
      },
      {
        id: 'theme-pen',
        type: 'codepen',
        data: {
          title: '主題色切換：介面用 CSS 變數，插圖用 hue-rotate',
          html: THEME_HTML,
          css: THEME_CSS,
          js: THEME_JS,
          height: 420
        }
      },
      {
        id: 'theme-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>介面用 CSS 變數，插圖用 hue-rotate</b>：按鈕、標籤的顏色與設計稿之色碼一致；插圖只要交給 hue-rotate 控制，整體色調跟上主題即可。',
            '<b>中性色不受影響</b>：黑、白、灰沒有色相，所以插圖裡灰白的視窗、側欄與卡片框線維持不變，只有圖表、數字等彩色部分替換。產品插圖多半是「中性色的介面＋品牌色的重點」，這正是插圖適合用 hue-rotate 的原因。',
            '<b>色碼與角度要互相對應</b>：範例中各主題的 <code>--accent</code>，是把插圖的主色依照同樣的角度換算出來。實務上通常相反：設計師先定義好各主題的品牌色，再找出最接近的旋轉角度。'
          ]
        }
      },
      {
        id: 'theme-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '不適合用 hue-rotate 的情況',
          message:
            '<b>照片</b>：膚色、天空、背景會一起變色，看起來不自然。<b>需要準確呈現顏色的內容</b>：例如販售商品的顏色選項，旋轉出來的顏色不等於實物，應使用實拍照片。<b>各顏色需要分別調整的插圖</b>：hue-rotate 只能整張一起轉，想個別控制時，改用 inline SVG 搭配 CSS，分別設定每個色塊 <code>fill</code>。'
        }
      },
      {
        id: 'h-dark',
        type: 'header',
        data: { text: '深色模式的圖片與圖表', level: 3 }
      },
      {
        id: 'dark-1',
        type: 'paragraph',
        data: {
          text: '近年常見的網頁深色模式，照片與圖表要分開處理。照片只要調暗；白底黑線的圖表則用 <code>invert()</code> 反轉成深底白線，但 invert 會把所有顏色轉換成互補色，例如紅變青、藍變黃，所以再用 <code>hue-rotate(180deg)</code> 把色相轉回來，只留下明暗的反轉：'
        }
      },
      {
        id: 'dark-code',
        type: 'code',
        data: {
          language: 'css',
          code: `@media (prefers-color-scheme: dark) {
  /* 照片：調暗並補回對比 */
  .article img {
    filter: brightness(85%) contrast(110%);
  }

  /* 白底黑線的圖表：反轉成深底白線，再把色相轉回原本的顏色 */
  .article .diagram {
    filter: invert(100%) hue-rotate(180deg);
  }
}`
        }
      },
      {
        id: 'dark-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '圖示換色的更好做法',
          message:
            '<code>brightness(0) invert(100%)</code> 只能做出黑或白，要換成任意顏色時，用 filter 組合會很難調整。單色圖示建議改用 inline SVG 搭配 <code>fill: currentColor</code>，或用 <code>mask-image</code> 把圖示當作遮罩、以 <code>background-color</code> 上色，顏色就能直接用 CSS 變數控制。'
        }
      },
      {
        id: 'h-summary',
        type: 'header',
        data: { text: '整理', level: 2 }
      },
      {
        id: 'summary-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['需求', '建議做法'],
            ['多張圖片統一風格', '<code>grayscale()</code> 搭配 transition'],
            ['售完、停用等狀態', '<code>grayscale()</code>＋文字標示'],
            ['復古、懷舊氛圍', '<code>sepia()</code> 搭配 contrast、saturate 微調'],
            ['作品卡片 hover', '<code>brightness()</code>＋<code>saturate()</code>'],
            ['主題色切換時的插圖', '介面用 CSS 變數，插圖用 <code>hue-rotate()</code>'],
            [
              '深色模式的照片與圖表',
              '<code>brightness()</code>、<code>contrast()</code>、<code>invert()</code> 搭配 <code>hue-rotate()</code>'
            ]
          ]
        }
      },
      {
        id: 'summary-1',
        type: 'paragraph',
        data: {
          text: '介紹完調色與明暗的函式後，接著<a href="/articles/css-filter-shadow-blur">陰影與模糊篇</a>將討論 filter 裡常用且容易踩雷的兩個函式：跟著輪廓走的 <code>drop-shadow()</code>，以及能做出聚焦、毛玻璃、模糊漸顯等效果的 <code>blur()</code>。'
        }
      }
    ]
  }
}

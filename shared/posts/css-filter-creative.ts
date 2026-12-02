import type { Post } from './types'

/**
 * CSS filter 濾鏡系列（3/3）：創意應用篇。
 * 組合前兩篇的函式，示範業界常見的效果：氛圍光暈（類似 YouTube 的氛圍模式）、捲動時模糊與調暗
 * （scroll-driven animations）、SVG 濾鏡入門、黏稠選單（gooey effect）、雙色調（duotone）。
 * 範例皆為 CodePen，只用 SVG / CSS 繪製，貼到 CodePen 也能直接執行。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

// ── 氛圍光暈：模糊的複製圖墊在後面 ──
export const AMBIENT_HTML = `<div class="player">
  <div class="screen">
    <!-- 光暈層：和畫面相同的內容，放大、模糊後墊在後面 -->
    <div class="glow cover-1" aria-hidden="true"></div>
    <div class="cover cover-1" role="img" aria-label="影片畫面"></div>
  </div>

  <div class="controls" role="group" aria-label="切換畫面">
    <button class="pick is-active" type="button" data-cover="cover-1" aria-pressed="true">日落</button>
    <button class="pick" type="button" data-cover="cover-2" aria-pressed="false">海洋</button>
    <button class="pick" type="button" data-cover="cover-3" aria-pressed="false">森林</button>
  </div>
</div>`

export const AMBIENT_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  background: #0f0f0f;
  color: #f1f1f1;
  font-family: system-ui, sans-serif;
}

.player {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
}

.screen {
  position: relative;
  width: min(420px, 78vw);
  aspect-ratio: 16 / 9;
}

.cover,
.glow {
  position: absolute;
  inset: 0;
  border-radius: 12px;
}

/* 光暈：大幅模糊、提高飽和度，放大一點讓光往外擴散 */
.glow {
  filter: blur(40px) saturate(160%);
  transform: scale(1.08);
  opacity: 0.8;
}

/* 用漸層代替影片畫面，範例不需要外部圖片 */
.cover-1 {
  background:
    radial-gradient(circle at 70% 35%, #ffe29a 0 10%, transparent 11%),
    linear-gradient(180deg, #ff9a5a, #e8505b 55%, #5b2a86);
}

.cover-2 {
  background:
    radial-gradient(circle at 25% 30%, #ffffff 0 7%, transparent 8%),
    linear-gradient(180deg, #48c6ef, #2563eb 60%, #0b1f5c);
}

.cover-3 {
  background:
    radial-gradient(circle at 60% 40%, #f6ffb5 0 9%, transparent 10%),
    linear-gradient(180deg, #a8e063, #2f9e44 55%, #12372a);
}

.controls {
  display: flex;
  gap: 8px;
}

.pick {
  padding: 6px 14px;
  border: 1px solid #3a3a3a;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.pick.is-active {
  border-color: #f1f1f1;
  background: #f1f1f1;
  color: #0f0f0f;
}`

export const AMBIENT_JS = `const layers = document.querySelectorAll('.cover, .glow')
const picks = document.querySelectorAll('.pick')

picks.forEach(function (pick) {
  pick.addEventListener('click', function () {
    // 畫面和光暈換成同一張圖：光暈的顏色自然跟著畫面改變
    layers.forEach(function (layer) {
      layer.classList.remove('cover-1', 'cover-2', 'cover-3')
      layer.classList.add(pick.dataset.cover)
    })
    picks.forEach(function (item) {
      item.classList.toggle('is-active', item === pick)
      item.setAttribute('aria-pressed', String(item === pick))
    })
  })
})`

// ── 捲動時模糊與調暗：scroll-driven animations ──
export const SCROLL_HTML = `<p class="unsupported">你的瀏覽器尚未支援 scroll-driven animations，捲動時不會有效果</p>

<header class="hero">
  <div class="hero-bg" aria-hidden="true"></div>
  <h1>Scroll down</h1>
</header>

<main class="content">
  <h2>Chapter 01</h2>
  <p>往下捲動時，上方的主視覺會逐漸模糊、變暗並微微放大，把注意力交給接下來的內容。</p>
  <p>效果完全由 CSS 完成：animation-timeline 把動畫的進度綁在頁面的捲動位置上，不需要監聽 scroll 事件。</p>
  <h2>Chapter 02</h2>
  <p>捲回頂端時，動畫會反向播放，主視覺恢復清晰。</p>
  <p>不支援的瀏覽器會忽略這段樣式，畫面維持原樣，不影響閱讀。</p>
</main>`

export const SCROLL_CSS = `body {
  margin: 0;
  background: #101014;
  color: #eeeeee;
  font-family: system-ui, sans-serif;
}

.hero {
  position: relative;
  height: 100vh;
  display: grid;
  place-items: center;
  overflow: hidden;
}

.hero h1 {
  position: relative;
  margin: 0;
  font-size: 44px;
  letter-spacing: 0.06em;
}

/* 用漸層代替主視覺照片 */
.hero-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 25% 30%, #ff7eb3 0 12%, transparent 30%),
    radial-gradient(circle at 75% 60%, #7afcff 0 10%, transparent 32%),
    radial-gradient(circle at 50% 90%, #feff9c 0 8%, transparent 30%),
    linear-gradient(135deg, #3a1c71, #d76d77 55%, #ffaf7b);
}

.content {
  max-width: 560px;
  margin: 0 auto;
  padding: 40px 24px 80vh;
  line-height: 1.8;
}

.unsupported {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1;
  margin: 0;
  padding: 8px 12px;
  background: #ffcc00;
  color: #1d1d1f;
  font-size: 13px;
  text-align: center;
}

/* 支援時才套用：動畫的進度 = 整個頁面的捲動距離（0 到一個畫面高）
   scroll(root)：.hero 設了 overflow: hidden，也算是捲動容器；
   只寫 scroll() 會找最近的 .hero，它捲不動，動畫就不會播放 */
@supports (animation-timeline: scroll()) {
  .hero-bg {
    animation: hero-fade linear both;
    animation-timeline: scroll(root);
    animation-range: 0 100vh;
  }

  .unsupported {
    display: none;
  }
}

@keyframes hero-fade {
  from {
    filter: blur(0) brightness(100%);
    transform: scale(1);
  }
  to {
    filter: blur(14px) brightness(40%);
    transform: scale(1.12);
  }
}`

export const SCROLL_JS = '// 本範例只用 CSS，沒有 JavaScript：捲動動畫由 animation-timeline 驅動'

// ── 黏稠選單：SVG 濾鏡（gooey effect） ──
export const GOOEY_HTML = `<!-- SVG 濾鏡定義：本身不顯示，由 CSS 的 filter: url(#goo) 引用 -->
<svg class="defs" aria-hidden="true">
  <filter id="goo">
    <!-- 1. 模糊：相鄰的圓會糊在一起 -->
    <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
    <!-- 2. 拉高透明度的對比：半透明的模糊邊緣變成銳利的邊界 -->
    <feColorMatrix
      in="blur"
      mode="matrix"
      values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
      result="goo"
    />
    <!-- 3. 把原本清楚的圖形疊回上面，圖示文字才不會被模糊 -->
    <feComposite in="SourceGraphic" in2="goo" operator="atop" />
  </filter>
</svg>

<nav class="menu" aria-label="分享選單">
  <a class="item" href="#" style="--x: -88px; --y: -26px; --d: 0.04s" aria-label="分享到社群">♥</a>
  <a class="item" href="#" style="--x: 0px; --y: -92px; --d: 0.08s" aria-label="加入收藏">★</a>
  <a class="item" href="#" style="--x: 88px; --y: -26px; --d: 0.12s" aria-label="以 Email 分享">✉</a>
  <button class="toggle" type="button" aria-expanded="false" aria-label="開啟分享選單">+</button>
</nav>`

export const GOOEY_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  background: #fff4e6;
  font-family: system-ui, sans-serif;
}

.defs {
  position: absolute;
  width: 0;
  height: 0;
}

/* 濾鏡加在包住所有圓的容器上：圓與圓靠近時才會黏在一起 */
.menu {
  position: relative;
  width: 280px;
  height: 200px;
  filter: url(#goo);
}

.toggle,
.item {
  position: absolute;
  left: 50%;
  bottom: 24px;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  margin-left: -32px;
  border: 0;
  border-radius: 50%;
  background: #ff5d5d;
  color: #ffffff;
  font: inherit;
  font-size: 24px;
  text-decoration: none;
  cursor: pointer;
}

.toggle {
  font-size: 34px;
  transition: transform 0.4s ease;
}

.item {
  width: 52px;
  height: 52px;
  margin-left: -26px;
  bottom: 30px;
  transition: transform 0.6s cubic-bezier(0.35, 1.6, 0.6, 1);
}

/* 展開：各項目移到自己的位置，移動途中會和中央按鈕拉出黏稠的連結 */
.menu.is-open .item {
  transform: translate(var(--x), var(--y));
  transition-delay: var(--d);
}

.menu.is-open .toggle {
  transform: rotate(45deg);
}

@media (prefers-reduced-motion: reduce) {
  .item,
  .toggle {
    transition: none;
  }
}`

export const GOOEY_JS = `const menu = document.querySelector('.menu')
const toggle = document.querySelector('.toggle')

toggle.addEventListener('click', function () {
  const open = menu.classList.toggle('is-open')
  toggle.setAttribute('aria-expanded', String(open))
  toggle.setAttribute('aria-label', open ? '關閉分享選單' : '開啟分享選單')
})

// 範例中的連結沒有實際網址，點擊時不跳轉
document.querySelectorAll('.item').forEach(function (item) {
  item.addEventListener('click', function (event) {
    event.preventDefault()
  })
})`

// ── 雙色調：SVG feColorMatrix + feComponentTransfer ──
export const DUOTONE_HTML = `<!-- 三組雙色調濾鏡：先轉灰階，再把「暗 → 亮」對應到「暗色 → 亮色」 -->
<svg class="defs" aria-hidden="true">
  <filter id="duo-pink" color-interpolation-filters="sRGB">
    <feColorMatrix
      type="matrix"
      values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
    />
    <feComponentTransfer>
      <feFuncR type="table" tableValues="0.11 1" />
      <feFuncG type="table" tableValues="0.08 0.37" />
      <feFuncB type="table" tableValues="0.39 0.64" />
    </feComponentTransfer>
  </filter>
  <filter id="duo-lime" color-interpolation-filters="sRGB">
    <feColorMatrix
      type="matrix"
      values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
    />
    <feComponentTransfer>
      <feFuncR type="table" tableValues="0.04 0.78" />
      <feFuncG type="table" tableValues="0.24 1" />
      <feFuncB type="table" tableValues="0.18 0.56" />
    </feComponentTransfer>
  </filter>
  <filter id="duo-sunset" color-interpolation-filters="sRGB">
    <feColorMatrix
      type="matrix"
      values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
    />
    <feComponentTransfer>
      <feFuncR type="table" tableValues="0.06 1" />
      <feFuncG type="table" tableValues="0.13 0.7" />
      <feFuncB type="table" tableValues="0.31 0.28" />
    </feComponentTransfer>
  </filter>
</svg>

<figure class="poster">
  <!-- 用色塊組成的人像剪影代替照片 -->
  <div class="art" role="img" aria-label="海報主視覺">
    <div class="sun"></div>
    <div class="figure"></div>
    <div class="ground"></div>
  </div>
  <figcaption>SUMMER<br />SESSIONS</figcaption>
</figure>

<div class="controls" role="group" aria-label="選擇配色">
  <button class="pick is-active" type="button" data-filter="none" aria-pressed="true">原圖</button>
  <button class="pick" type="button" data-filter="url(#duo-pink)" aria-pressed="false">粉紫</button>
  <button class="pick" type="button" data-filter="url(#duo-lime)" aria-pressed="false">萊姆</button>
  <button class="pick" type="button" data-filter="url(#duo-sunset)" aria-pressed="false">夕陽</button>
</div>`

export const DUOTONE_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 20px;
  background: #f4f4f2;
  font-family: system-ui, sans-serif;
}

.defs {
  position: absolute;
  width: 0;
  height: 0;
}

.poster {
  position: relative;
  width: 220px;
  margin: 0;
}

.art {
  position: relative;
  overflow: hidden;
  aspect-ratio: 3 / 4;
  border-radius: 6px;
  background: linear-gradient(180deg, #8fd3fe, #f9c58d 70%, #f08a5d);
  transition: filter 0.3s ease;
}

.sun {
  position: absolute;
  left: 50%;
  top: 22%;
  width: 46%;
  aspect-ratio: 1;
  margin-left: -23%;
  border-radius: 50%;
  background: radial-gradient(circle, #fff7d6, #ffd166 70%);
}

/* 人物剪影：頭＋身體 */
.figure {
  position: absolute;
  left: 50%;
  bottom: 18%;
  width: 34%;
  height: 46%;
  margin-left: -17%;
  background:
    radial-gradient(circle at 50% 16%, #3d2c4e 0 16%, transparent 17%),
    radial-gradient(ellipse at 50% 100%, #2b1d3a 0 48%, transparent 49%);
}

.ground {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 20%;
  background: linear-gradient(#3b8b6e, #1d4b3c);
}

figcaption {
  position: absolute;
  left: 16px;
  bottom: 14px;
  color: #ffffff;
  font-size: 22px;
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0.04em;
}

.controls {
  display: flex;
  gap: 8px;
}

.pick {
  padding: 6px 14px;
  border: 1px solid #c9c4bc;
  border-radius: 999px;
  background: #ffffff;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.pick.is-active {
  border-color: #1d1d1f;
  background: #1d1d1f;
  color: #ffffff;
}`

export const DUOTONE_JS = `const art = document.querySelector('.art')
const picks = document.querySelectorAll('.pick')

picks.forEach(function (pick) {
  pick.addEventListener('click', function () {
    // 濾鏡只套在圖片上，標題文字維持白色
    art.style.filter = pick.dataset.filter
    picks.forEach(function (item) {
      item.classList.toggle('is-active', item === pick)
      item.setAttribute('aria-pressed', String(item === pick))
    })
  })
})`

export const cssFilterCreativePost: Post = {
  id: 'post-0010',
  slug: 'css-filter-creative',
  title: 'CSS filter 濾鏡創意應用篇：氛圍光暈、捲動模糊與 SVG 濾鏡',
  excerpt:
    '把 filter 的函式組合起來，能做出許多知名網站上的效果：類似 YouTube 氛圍模式的光暈、隨捲動模糊的主視覺、Codrops 讓它廣為流傳的黏稠選單，以及 Spotify 品牌視覺中的雙色調。本篇逐一拆解做法，並介紹 filter: url() 背後的 SVG 濾鏡。',
  category: 'design',
  tags: ['CSS', 'filter', 'SVG', 'Animation'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-01T18:00:00+08:00',
  status: 'draft', // 暫不發佈：改回 'published' 後，列表、系列導覽與內文連結會自動出現
  level: 3, // 中階：組合多個函式、SVG 濾鏡與捲動動畫
  series: { key: 'css-filter', title: 'CSS filter 濾鏡', part: 3 },
  content: {
    time: 1796119200000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '前兩篇（<a href="/articles/css-filter-basic">基礎篇</a>、<a href="/articles/css-filter-shadow-blur">陰影與模糊篇</a>）介紹了每個函式的用法。實際瀏覽各大網站與設計作品時會發現，令人印象深刻的效果往往不是單一函式，而是<b>把幾個函式、動畫與 SVG 濾鏡組合起來</b>。這篇挑選幾個常見的例子，逐一拆解它們的做法。'
        }
      },
      {
        id: 'h-ambient',
        type: 'header',
        data: { text: '氛圍光暈：讓畫面的顏色溢出邊框', level: 2 }
      },
      {
        id: 'ambient-1',
        type: 'paragraph',
        data: {
          text: 'YouTube 的「氛圍模式」會讓影片周圍透出和畫面相近的光暈，音樂串流平台的播放頁、遊戲與電影網站也常用類似的手法。做法很簡單：<b>在畫面後面墊一份相同的內容，放大並大幅模糊</b>，光暈的顏色就會自然跟著畫面改變：'
        }
      },
      {
        id: 'ambient-pen',
        type: 'codepen',
        data: {
          title: '氛圍光暈：模糊的複製圖墊在後面',
          html: AMBIENT_HTML,
          css: AMBIENT_CSS,
          js: AMBIENT_JS,
          height: 400
        }
      },
      {
        id: 'ambient-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>blur 加 saturate</b>：大幅模糊後顏色會變得混濁，用 <code>saturate(160%)</code> 補回鮮豔度，光暈才有「發光」的感覺。',
            '<b>放大讓光往外擴散</b>：<code>transform: scale(1.08)</code> 讓光暈比畫面大一圈，模糊的邊緣才會溢出邊框。',
            '<b>深色背景效果最好</b>：光暈本質上是半透明的彩色，在淺色背景上會變得很淡；搭配深色主題時最明顯。',
            '<b>影片的做法</b>：影片畫面會一直變化，通常改用 <code>&lt;canvas&gt;</code> 每隔一段時間擷取一張畫面（不必每一幀都更新），再對 canvas 套用同樣的 blur。'
          ]
        }
      },
      {
        id: 'h-scroll',
        type: 'header',
        data: { text: '捲動時模糊與調暗', level: 2 }
      },
      {
        id: 'scroll-1',
        type: 'paragraph',
        data: {
          text: '品牌官網、產品發表頁的開場主視覺，常在往下捲動時逐漸模糊、變暗，把注意力交給接下來的內容。以前需要用 JavaScript 監聽捲動再計算數值，現在可以用 CSS 的 <b>scroll-driven animations</b>：<code>animation-timeline: scroll(root)</code> 把動畫的進度綁在頁面的捲動位置上。請在範例的成果區裡往下捲動：'
        }
      },
      {
        id: 'scroll-pen',
        type: 'codepen',
        data: {
          title: '捲動時主視覺逐漸模糊、變暗',
          html: SCROLL_HTML,
          css: SCROLL_CSS,
          js: SCROLL_JS,
          height: 420
        }
      },
      {
        id: 'scroll-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>animation-range</b>：<code>0 100vh</code> 代表從頁面頂端捲動到一個畫面高的距離之間，動畫從頭播到尾；捲回來時會反向播放。',
            '<b>指定 scroll(root)</b>：<code>scroll()</code> 預設會找最近的捲動容器。<code>.hero</code> 為了裁切放大的背景設了 <code>overflow: hidden</code>，而 hidden 也算是捲動容器（只是捲不動），只寫 <code>scroll()</code> 動畫就不會播放。改成 <code>scroll(root)</code> 明確指定整個頁面。',
            '<b>只模糊背景層</b>：濾鏡加在 <code>.hero-bg</code> 上，標題是另一個元素，所以文字一直維持清楚。',
            '<b>漸進增強</b>：scroll-driven animations 目前在 Chromium 系瀏覽器與新版 Safari 可以使用，Firefox 尚未預設開啟。用 <code>@supports</code> 包起來，不支援的瀏覽器就維持原樣，不影響閱讀。',
            '<b>注意效能</b>：捲動時每一幀都會重新計算模糊，主視覺面積大時，模糊半徑不要設得太大；需要時也可以只動 <code>brightness()</code> 與 <code>transform</code>。'
          ]
        }
      },
      {
        id: 'h-svg',
        type: 'header',
        data: { text: 'SVG 濾鏡：filter: url()', level: 2 }
      },
      {
        id: 'svg-1',
        type: 'paragraph',
        data: {
          text: 'CSS 的濾鏡函式其實都是 SVG 濾鏡的簡寫。當內建的函式不夠用時，可以直接寫 SVG 的 <code>&lt;filter&gt;</code>，把多個<b>濾鏡基本元素</b>（filter primitive，以 <code>fe</code> 開頭）串成一條處理流程，再用 <code>filter: url(#id)</code> 套用到任何 HTML 元素上：'
        }
      },
      {
        id: 'svg-code',
        type: 'code',
        data: {
          language: 'html',
          code: `<!-- 濾鏡定義：寬高設為 0，本身不顯示 -->
<svg width="0" height="0" aria-hidden="true">
  <filter id="soft">
    <!-- 每個 fe 元素是一個處理步驟；result 為輸出命名，in 指定輸入 -->
    <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blurred" />
    <feColorMatrix in="blurred" type="saturate" values="1.5" />
  </filter>
</svg>

<style>
  .photo {
    /* 和一般的濾鏡函式一樣，可以和其他函式一起使用 */
    filter: url(#soft) brightness(110%);
  }
</style>`
        }
      },
      {
        id: 'svg-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['常用元素', '作用'],
            ['<code>feGaussianBlur</code>', '高斯模糊，等同 <code>blur()</code>'],
            ['<code>feColorMatrix</code>', '以矩陣調整每個像素的紅、綠、藍與透明度，可以做灰階、調色、透明度對比'],
            ['<code>feComponentTransfer</code>', '分別重新對應紅、綠、藍、透明度的數值，常用來做色調對應'],
            ['<code>feComposite</code>', '以指定的方式合成兩張圖，例如只保留重疊的部分'],
            [
              '<code>feTurbulence</code>、<code>feDisplacementMap</code>',
              '產生雜訊、依雜訊扭曲畫面，可以做出水波、紙張質感'
            ]
          ]
        }
      },
      {
        id: 'svg-2',
        type: 'paragraph',
        data: { text: '接下來的兩個效果，都是內建的函式做不到、需要 SVG 濾鏡的例子。' }
      },
      {
        id: 'h-gooey',
        type: 'header',
        data: { text: '黏稠選單：gooey effect', level: 3 }
      },
      {
        id: 'gooey-1',
        type: 'paragraph',
        data: {
          text: '兩個圓靠近時像液體一樣黏在一起、分開時拉出絲線，這種效果稱為 <b>gooey effect</b>，因 Codrops 上 Lucas Bebber 的教學而廣為流傳，常見於選單、載入動畫與按鈕。點擊範例中間的按鈕：'
        }
      },
      {
        id: 'gooey-pen',
        type: 'codepen',
        data: {
          title: '黏稠的展開選單',
          html: GOOEY_HTML,
          css: GOOEY_CSS,
          js: GOOEY_JS,
          height: 340
        }
      },
      {
        id: 'gooey-2',
        type: 'paragraph',
        data: { text: '原理可以拆成三個步驟，對應濾鏡裡的三個元素：' }
      },
      {
        id: 'gooey-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b>模糊</b>（<code>feGaussianBlur</code>）：每個圓的邊緣變成往外漸淡的半透明，兩個圓靠近時，半透明的部分會重疊、加總。',
            '<b>拉高透明度的對比</b>（<code>feColorMatrix</code>）：矩陣最後一列 <code>0 0 0 20 -9</code> 代表「新的透明度 = 原本的透明度 × 20 − 9」，透明度不夠的地方直接變成全透明，夠的地方變成不透明。模糊的邊緣因此重新變得銳利，重疊的區域則連成一片，就像黏在一起。',
            '<b>疊回原圖</b>（<code>feComposite</code>）：把原本清楚的圖形疊在黏稠的形狀上，圓裡的圖示文字才不會被模糊。'
          ]
        }
      },
      {
        id: 'gooey-3',
        type: 'paragraph',
        data: {
          text: '只用 CSS 也能做出類似的效果：對容器同時加上 <code>blur()</code> 與很高的 <code>contrast()</code>，原理和上面的步驟 1、2 相同：'
        }
      },
      {
        id: 'gooey-code',
        type: 'code',
        data: {
          language: 'css',
          code: `/* 純 CSS 版本：容器必須有不透明的背景色，contrast 才能把模糊的邊緣變銳利 */
.goo-container {
  background: #ffffff;
  filter: blur(10px) contrast(20);
}`
        }
      },
      {
        id: 'gooey-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '純 CSS 版本的限制',
          message:
            'contrast 調整的是顏色而不是透明度，所以容器一定要有不透明的背景，元素的顏色也會被推到很飽和；裡面的文字同樣會被模糊。需要透明背景、保留原本的顏色，或元素裡有文字時，建議使用 SVG 濾鏡的版本。'
        }
      },
      {
        id: 'h-duotone',
        type: 'header',
        data: { text: '雙色調：duotone', level: 3 }
      },
      {
        id: 'duotone-1',
        type: 'paragraph',
        data: {
          text: '<b>雙色調</b>（duotone）把照片的暗部與亮部分別換成兩種指定的顏色，Spotify 在 2015 年改版後的品牌視覺大量使用這種手法，讓來源各異的藝人照片也能統一在品牌色系裡，之後也成為音樂節、活動海報常見的風格。切換下方的配色看看：'
        }
      },
      {
        id: 'duotone-pen',
        type: 'codepen',
        data: {
          title: '雙色調海報：SVG 濾鏡切換配色',
          html: DUOTONE_HTML,
          css: DUOTONE_CSS,
          js: DUOTONE_JS,
          height: 460
        }
      },
      {
        id: 'duotone-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>先轉成灰階</b>：<code>feColorMatrix</code> 的三列都使用 <code>0.2126 0.7152 0.0722</code>，這是人眼對紅、綠、藍亮度感受的權重，算出來的灰階比單純平均更自然。',
            '<b>再把亮度對應到兩種顏色</b>：<code>feComponentTransfer</code> 的 <code>tableValues="暗 亮"</code> 把每個通道從 0～1 重新對應。以粉紫為例，紅色通道 <code>0.11 1</code>、綠色 <code>0.08 0.37</code>、藍色 <code>0.39 0.64</code>，代表最暗的地方變成深藍紫 <code>#1c1464</code>，最亮的地方變成粉紅 <code>#ff5fa2</code>。',
            '<b>color-interpolation-filters="sRGB"</b>：SVG 濾鏡預設在 linearRGB 色彩空間計算，算出來的顏色會比預期偏亮、偏淡；改為 sRGB，結果才會和設計稿上的色碼一致。',
            '<b>濾鏡只套在圖片上</b>：標題文字是另一個元素，維持白色。'
          ]
        }
      },
      {
        id: 'duotone-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '從色碼換算 tableValues',
          message:
            '把色碼的紅、綠、藍各除以 255 就是 tableValues 的數值。例如暗色 <code>#1c1464</code> 是 (28, 20, 100)，換算成 (0.11, 0.08, 0.39)，分別放進 feFuncR、feFuncG、feFuncB 的第一個值；亮色放第二個值。'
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
            ['效果', '組合', '常見於'],
            ['氛圍光暈', '模糊的複製圖：<code>blur()</code>＋<code>saturate()</code>＋放大', '影音平台、音樂播放頁'],
            [
              '捲動時模糊與調暗',
              '<code>animation-timeline: scroll()</code>＋<code>blur()</code>＋<code>brightness()</code>',
              '品牌官網、產品發表頁的開場'
            ],
            ['黏稠選單', 'SVG：模糊＋透明度對比＋疊回原圖', '選單、載入動畫、按鈕'],
            ['雙色調', 'SVG：灰階＋<code>feComponentTransfer</code> 色調對應', '品牌視覺、活動海報']
          ]
        }
      },
      {
        id: 'summary-1',
        type: 'paragraph',
        data: {
          text: 'filter 的函式只有十一個，組合起來的可能性卻非常多。想找更多靈感時，可以到 CodePen 搜尋「css filter」「svg filter」，或瀏覽 Codrops 的創意教學，看看其他設計師與工程師如何運用；看到喜歡的效果，試著拆解它用了哪些函式、順序為何，就是最好的練習。'
        }
      }
    ]
  }
}

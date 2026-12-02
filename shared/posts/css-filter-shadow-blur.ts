import type { Post } from './types'

/**
 * CSS filter 濾鏡系列（2/3）：陰影與模糊篇。
 * drop-shadow 與 box-shadow 的差異、不規則描邊、霓虹光暈；blur 的背景聚焦、毛玻璃、模糊漸顯載入與遮罩；
 * 最後整理效能上的注意事項。修正了 Medium 原文 drop-shadow 註解中的「擴散」參數（drop-shadow 沒有 spread）。
 * 範例：陰影比較為站內 demo 元件（Wikimedia Commons 的 CC0 去背花朵）；CodePen 範例只用 SVG / CSS 繪製。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

const NO_JS = '// 本範例只用 CSS，沒有 JavaScript'

// ── box-shadow 與 drop-shadow ──
export const SHADOW_HTML = `<div class="row">
  <figure>
    <div class="bubble is-box">今天要吃什麼？</div>
    <figcaption>box-shadow</figcaption>
  </figure>
  <figure>
    <div class="bubble is-drop">今天要吃什麼？</div>
    <figcaption>filter: drop-shadow()</figcaption>
  </figure>
</div>

<div class="row">
  <figure>
    <svg class="star is-box" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 5l13 30 32 3-24 21 7 32-28-17-28 17 7-32L5 38l32-3z" />
    </svg>
    <figcaption>box-shadow</figcaption>
  </figure>
  <figure>
    <svg class="star is-drop" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 5l13 30 32 3-24 21 7 32-28-17-28 17 7-32L5 38l32-3z" />
    </svg>
    <figcaption>filter: drop-shadow()</figcaption>
  </figure>
</div>`

export const SHADOW_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  gap: 48px;
  background: #eceef1;
  color: #222222;
  font-family: system-ui, sans-serif;
}

.row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 64px;
}

figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}

figcaption {
  font-size: 13px;
  color: #666666;
}

/* 對話框：圓角方框＋偽元素畫的三角形 */
.bubble {
  position: relative;
  padding: 14px 22px;
  border-radius: 12px;
  background: #ffffff;
  font-weight: 600;
}

.bubble::after {
  content: '';
  position: absolute;
  left: 28px;
  bottom: -12px;
  border-style: solid;
  border-width: 12px 10px 0;
  border-color: #ffffff transparent transparent;
}

.star {
  width: 96px;
  height: 96px;
  fill: #ffb703;
}

/* 兩種陰影使用相同的位移、模糊與顏色 */
.is-box {
  box-shadow: 0 10px 12px rgb(0 0 0 / 0.3);
}

.is-drop {
  filter: drop-shadow(0 10px 12px rgb(0 0 0 / 0.3));
}`

// ── 不規則形狀的描邊 ──
export const OUTLINE_HTML = `<p class="hint">將滑鼠移到貼紙上（或用 Tab 鍵選取）</p>

<div class="stickers">
  <button class="sticker" type="button" aria-label="愛心貼紙">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path fill="#ff5d73" d="M50 88C22 68 6 52 6 34a21 21 0 0 1 44-12 21 21 0 0 1 44 12c0 18-16 34-44 54z" />
    </svg>
  </button>
  <button class="sticker" type="button" aria-label="閃電貼紙">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path fill="#ffd23f" d="M60 4 16 58h28l-8 38 48-58H56z" />
    </svg>
  </button>
  <button class="sticker" type="button" aria-label="對話框貼紙">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path fill="#3ec1d3" d="M14 12h72a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8H46L24 90V72H14a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z" />
    </svg>
  </button>
</div>`

export const OUTLINE_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 32px;
  background: #2b2d42;
  color: #edf2f4;
  font-family: system-ui, sans-serif;
}

.hint {
  margin: 0;
  font-size: 14px;
  opacity: 0.7;
}

.stickers {
  display: flex;
  gap: 40px;
}

.sticker {
  width: 110px;
  height: 110px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  outline: none;
  /* 預設狀態也寫出五個 drop-shadow（描邊先設為透明），
     函式的數量與順序和 hover 時相同，transition 才能平順補間 */
  filter:
    drop-shadow(0 0 0 transparent)
    drop-shadow(0 0 0 transparent)
    drop-shadow(0 0 0 transparent)
    drop-shadow(0 0 0 transparent)
    drop-shadow(0 6px 6px rgb(0 0 0 / 0.35));
  transition:
    filter 0.25s ease,
    transform 0.25s ease;
}

.sticker svg {
  display: block;
  width: 100%;
  height: 100%;
}

/* 上下左右各一個不模糊的 drop-shadow 拼出白色描邊，最後一個是整體的陰影 */
.sticker:hover,
.sticker:focus-visible {
  transform: rotate(-6deg) scale(1.06);
  filter:
    drop-shadow(3px 0 0 #ffffff)
    drop-shadow(-3px 0 0 #ffffff)
    drop-shadow(0 3px 0 #ffffff)
    drop-shadow(0 -3px 0 #ffffff)
    drop-shadow(0 10px 10px rgb(0 0 0 / 0.4));
}`

// ── 對話框開啟時模糊背景＋毛玻璃頂部列 ──
export const FOCUS_HTML = `<header class="bar">
  <strong>Studio</strong>
  <button class="open" type="button">開啟對話框</button>
</header>

<!-- 卡片照片：Lorem Picsum 提供的免費假圖（原圖來自 Unsplash） -->
<main class="page">
  <article class="card">
    <img src="https://picsum.photos/id/1015/360/240" alt="" />
    <span>Fjord morning</span>
  </article>
  <article class="card">
    <img src="https://picsum.photos/id/1016/360/240" alt="" />
    <span>Red canyon</span>
  </article>
  <article class="card">
    <img src="https://picsum.photos/id/1018/360/240" alt="" />
    <span>Highlands</span>
  </article>
  <article class="card">
    <img src="https://picsum.photos/id/1036/360/240" alt="" />
    <span>Snow camp</span>
  </article>
  <article class="card">
    <img src="https://picsum.photos/id/1039/360/240" alt="" />
    <span>Forest falls</span>
  </article>
  <article class="card">
    <img src="https://picsum.photos/id/1043/360/240" alt="" />
    <span>Valley trail</span>
  </article>
</main>

<!-- 對話框放在 .page 外面：才不會跟著被模糊 -->
<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" hidden>
  <div class="panel">
    <h2 id="modal-title">訂閱電子報</h2>
    <p>背景被 filter: blur() 模糊並調暗，視線自然集中在對話框上。</p>
    <button class="close" type="button">關閉</button>
  </div>
</div>`

export const FOCUS_CSS = `body {
  margin: 0;
  min-height: 100vh;
  color: #1d1d1f;
  font-family: system-ui, sans-serif;
  background:
    radial-gradient(circle at 15% 20%, #ffd6a5, transparent 40%),
    radial-gradient(circle at 85% 30%, #a0c4ff, transparent 45%),
    radial-gradient(circle at 50% 95%, #caffbf, transparent 45%),
    #fdfdfd;
}

button {
  padding: 8px 16px;
  border: 0;
  border-radius: 999px;
  background: #1d1d1f;
  color: #ffffff;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

/* 頂部列：backdrop-filter 模糊的是「捲到它後面」的內容（毛玻璃），
   背景必須是半透明才看得出效果；舊版 Safari 需要 -webkit- 前綴 */
.bar {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-bottom: 1px solid rgb(255 255 255 / 0.6);
  background: rgb(255 255 255 / 0.55);
  -webkit-backdrop-filter: blur(12px) saturate(140%);
  backdrop-filter: blur(12px) saturate(140%);
}

.page {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;
  padding: 20px;
  transition: filter 0.35s ease;
}

.card {
  position: relative;
  overflow: hidden;
  min-height: 140px;
  border-radius: 14px;
  color: #ffffff;
  font-weight: 700;
}

.card img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 底部加一層漸層，白字才看得清楚 */
.card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 45%, rgb(0 0 0 / 0.55));
}

.card span {
  position: absolute;
  left: 14px;
  bottom: 12px;
  z-index: 1;
}

/* 對話框開啟時：模糊並調暗頁面本身 */
.is-modal-open .page {
  filter: blur(6px) brightness(75%);
}

.modal {
  position: fixed;
  inset: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  background: rgb(0 0 0 / 0.15);
}

.modal[hidden] {
  display: none;
}

.panel {
  width: min(320px, 85vw);
  padding: 24px;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 20px 50px rgb(0 0 0 / 0.25);
}

.panel h2 {
  margin: 0 0 8px;
  font-size: 20px;
}

.panel p {
  margin: 0 0 20px;
  color: #555555;
  font-size: 14px;
  line-height: 1.6;
}`

export const FOCUS_JS = `const modal = document.querySelector('.modal')
const openButton = document.querySelector('.open')
const closeButton = document.querySelector('.close')

function setOpen(open) {
  modal.hidden = !open
  document.body.classList.toggle('is-modal-open', open)
  // 開啟時把焦點移到對話框，關閉時還給原本的按鈕
  if (open) closeButton.focus()
  else openButton.focus()
}

openButton.addEventListener('click', function () {
  setOpen(true)
})
closeButton.addEventListener('click', function () {
  setOpen(false)
})
// 點擊對話框外的區域、按 Esc 也能關閉
modal.addEventListener('click', function (event) {
  if (event.target === modal) setOpen(false)
})
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && !modal.hidden) setOpen(false)
})`

// ── 敏感內容與劇透遮罩 ──
export const SPOILER_HTML = `<!-- 示範用的風景照：Lorem Picsum 提供的免費假圖（原圖來自 Unsplash） -->
<div class="gallery">
  <figure class="media is-hidden">
    <div class="frame">
      <img class="art" src="https://picsum.photos/id/1022/520/390" alt="夜空中的綠色極光" />
      <button class="reveal" type="button">含有劇透・點擊顯示</button>
    </div>
    <figcaption>旅程最後一站的照片</figcaption>
  </figure>
  <figure class="media is-hidden">
    <div class="frame">
      <img class="art" src="https://picsum.photos/id/1050/520/390" alt="海浪拍打的海岸岩石" />
      <button class="reveal" type="button">會員限定・點擊顯示</button>
    </div>
    <figcaption>攝影師的完整原圖</figcaption>
  </figure>
</div>`

export const SPOILER_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  background: #111318;
  color: #e8e8e8;
  font-family: system-ui, sans-serif;
}

.gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(160px, 260px));
  gap: 20px;
}

.media {
  margin: 0;
}

/* 外層裁切：模糊會讓邊緣往外暈開並變透明，搭配下方的放大由這裡裁掉 */
.frame {
  position: relative;
  overflow: hidden;
  border-radius: 14px;
}

.art {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  transition:
    filter 0.4s ease,
    transform 0.4s ease;
}

/* 隱藏狀態：模糊＋調暗，並稍微放大把暈開的邊緣推出可視範圍 */
.is-hidden .art {
  filter: blur(18px) brightness(80%);
  transform: scale(1.15);
}

.reveal {
  position: absolute;
  inset: 0;
  border: 0;
  background: rgb(0 0 0 / 0.25);
  color: #ffffff;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: opacity 0.3s ease;
}

.media:not(.is-hidden) .reveal {
  opacity: 0;
  pointer-events: none;
}

figcaption {
  margin-top: 10px;
  font-size: 13px;
  opacity: 0.7;
}`

export const SPOILER_JS = `document.querySelectorAll('.reveal').forEach(function (button) {
  button.addEventListener('click', function () {
    button.closest('.media').classList.remove('is-hidden')
  })
})`

// ── 霓虹燈招牌：多層 drop-shadow ──
export const NEON_HTML = `<div class="wall">
  <div class="sign">
    <span class="sign-text">OPEN</span>
    <span class="sign-sub">Coffee · 24h</span>
  </div>
  <button class="switch" type="button" aria-pressed="true">關燈</button>
</div>`

export const NEON_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  background:
    radial-gradient(circle at 50% 40%, #2a1745, transparent 60%),
    #0d0a14;
  font-family: system-ui, sans-serif;
}

.wall {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 36px;
}

/* 招牌：外框和文字是同一個元素，一個 filter 就讓兩者一起發光 */
.sign {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 18px 40px;
  border: 3px solid #ffe3f8;
  border-radius: 20px;
  color: #fff3fd;
  /* 由內而外：白色核心 → 粉紅光 → 擴散的紫色光暈 */
  filter:
    drop-shadow(0 0 2px #ffffff)
    drop-shadow(0 0 6px #ff3cc7)
    drop-shadow(0 0 18px #ff3cc7)
    drop-shadow(0 0 40px #9b30ff);
  animation: flicker 5s infinite;
  transition:
    filter 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease;
}

.sign-text {
  font-size: 56px;
  font-weight: 800;
  letter-spacing: 0.12em;
}

.sign-sub {
  font-size: 14px;
  letter-spacing: 0.3em;
  text-transform: uppercase;
}

/* 偶爾閃一下，像接觸不良的燈管 */
@keyframes flicker {
  0%,
  17%,
  21%,
  60%,
  100% {
    opacity: 1;
  }
  18%,
  20%,
  61% {
    opacity: 0.45;
  }
}

/* 關燈：光暈的顏色改為透明（函式結構不變，才能平順地補間） */
.wall.is-off .sign {
  color: #6b5a75;
  border-color: #4a3d52;
  filter:
    drop-shadow(0 0 2px transparent)
    drop-shadow(0 0 6px transparent)
    drop-shadow(0 0 18px transparent)
    drop-shadow(0 0 40px transparent);
  animation: none;
}

.switch {
  padding: 8px 18px;
  border: 1px solid #5a4a66;
  border-radius: 999px;
  background: transparent;
  color: #e8dcf0;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

/* 偏好減少動態效果時不閃爍 */
@media (prefers-reduced-motion: reduce) {
  .sign {
    animation: none;
  }
}`

export const NEON_JS = `const wall = document.querySelector('.wall')
const button = document.querySelector('.switch')

button.addEventListener('click', function () {
  const off = wall.classList.toggle('is-off')
  button.textContent = off ? '開燈' : '關燈'
  button.setAttribute('aria-pressed', String(!off))
})`

// ── 圖片載入：模糊漸顯（blur-up） ──
export const BLURUP_HTML = `<!-- 示範用的風景照：Lorem Picsum 提供的免費假圖（原圖來自 Unsplash）
     縮圖只有 24 × 15 px（約 1 KB），大圖由 JavaScript 載入 -->
<figure class="photo">
  <img class="placeholder" src="https://picsum.photos/id/1018/24/15" alt="" aria-hidden="true" />
  <img class="full" alt="山谷與蜿蜒的道路" />
</figure>

<div class="bar">
  <span class="status">載入中…</span>
  <button class="reload" type="button">重新載入</button>
</div>`

export const BLURUP_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 16px;
  background: #f4f4f2;
  color: #333333;
  font-family: system-ui, sans-serif;
}

/* 容器先用 aspect-ratio 佔好尺寸，大圖出現時版面不會跳動 */
.photo {
  position: relative;
  overflow: hidden; /* 裁掉模糊往外暈開的邊緣 */
  width: min(460px, 86vw);
  aspect-ratio: 16 / 10;
  margin: 0;
  border-radius: 12px;
  background: #ddd8d0;
}

.photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 縮圖（佔位）：放大後會有明顯的像素格，模糊後就變成柔和的色塊；
   稍微放大，讓暈開的邊緣超出可視範圍 */
.placeholder {
  filter: blur(16px);
  transform: scale(1.1);
}

/* 大圖：載入完成前透明、模糊；完成後淡入並由模糊轉為清晰 */
.full {
  opacity: 0;
  filter: blur(12px);
  transition:
    opacity 0.6s ease,
    filter 0.9s ease;
}

.photo.is-loaded .full {
  opacity: 1;
  filter: blur(0);
}

.bar {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 14px;
}

.reload {
  padding: 6px 14px;
  border: 1px solid #c9c4bc;
  border-radius: 999px;
  background: #ffffff;
  font: inherit;
  cursor: pointer;
}`

export const BLURUP_JS = `const photo = document.querySelector('.photo')
const full = photo.querySelector('.full')
const status = document.querySelector('.status')
const FULL_SRC = 'https://picsum.photos/id/1018/920/575'
const MIN_DELAY = 1200 // 網路太快時看不出效果，示範用：至少等 1.2 秒才顯示大圖

let timer

function load() {
  clearTimeout(timer)
  // 重新載入時先關掉 transition，讓大圖立刻回到「未載入」
  full.style.transition = 'none'
  photo.classList.remove('is-loaded')
  void full.offsetWidth // 強制瀏覽器套用上面的狀態
  full.style.transition = ''
  status.textContent = '載入中…'

  const startedAt = Date.now()
  full.onload = function () {
    // 大圖下載完成：補足最短等待時間後才淡入
    const wait = Math.max(0, MIN_DELAY - (Date.now() - startedAt))
    timer = setTimeout(function () {
      photo.classList.add('is-loaded')
      status.textContent = '載入完成'
    }, wait)
  }
  full.onerror = function () {
    status.textContent = '大圖載入失敗'
  }
  // 網址加上時間戳記避開快取，每次都真的重新下載
  full.src = FULL_SRC + '?t=' + startedAt
}

document.querySelector('.reload').addEventListener('click', load)
load()`

export const cssFilterShadowBlurPost: Post = {
  id: 'post-0009',
  slug: 'css-filter-shadow-blur',
  title: 'CSS filter 濾鏡陰影與模糊篇：drop-shadow、光暈與背景模糊',
  excerpt:
    '既然有 box-shadow，為何還需要 drop-shadow？本篇比較兩者的差異，示範對話框陰影、不規則描邊與霓虹燈光暈；再用 blur 做出對話框聚焦、毛玻璃導覽列、圖片模糊漸顯與劇透遮罩，最後整理效能上的注意事項。',
  category: 'design',
  tags: ['CSS', 'filter', 'drop-shadow', 'backdrop-filter'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2024-05-24T12:00:00+08:00',
  updatedAt: '2026-12-01T18:00:00+08:00',
  status: 'published',
  level: 2, // 初階：會寫 HTML / CSS
  series: { key: 'css-filter', title: 'CSS filter 濾鏡', part: 2 },
  content: {
    time: 1796119200000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/css-filter-basic">基礎篇</a>介紹了 filter 的運作方式與調色函式。本篇聚焦在兩個常用、最容易踩雷的函式：跟著輪廓產生陰影的 <code>drop-shadow()</code>，以及能做出聚焦、毛玻璃、模糊漸顯等效果的 <code>blur()</code>。'
        }
      },
      {
        id: 'h-shadow',
        type: 'header',
        data: { text: 'drop-shadow：跟著輪廓走的陰影', level: 2 }
      },
      {
        id: 'shadow-1',
        type: 'paragraph',
        data: {
          text: '已經有 <code>box-shadow</code>，為什麼還需要 <code>drop-shadow()</code>？兩者的差別在於陰影的來源：<b>box-shadow 是依照元素的方框</b>產生陰影；<b>drop-shadow 則是依實際繪出的像素</b>產生陰影，透明之處不會有陰影。例如去背之 PNG、SVG 圖示、用偽元素合成之形狀，box-shadow 只會在外框繪製個矩形，drop-shadow 才會貼齊輪廓。'
        }
      },
      {
        id: 'shadow-demo',
        type: 'demo',
        data: {
          component: 'css-filter-shadow',
          caption:
            '同張去背的花朵 PNG：左邊的陰影是圖片的矩形方框，右邊貼著花瓣輪廓。切換成彩色時，drop-shadow 也能當作外光暈。（圖片：Andrikkos／Wikimedia Commons，CC0）'
        }
      },
      {
        id: 'shadow-2',
        type: 'paragraph',
        data: {
          text: '電商的去背商品圖、帶三角形的對話框，都是常見實用情境。以往對話框的三角形，常要請設計師另外出一張含陰影的圖示；現在用 CSS 畫出三角形，再對整個對話框加上 drop-shadow，三角形就會連同方框一起產生陰影：'
        }
      },
      {
        id: 'shadow-pen',
        type: 'codepen',
        data: {
          title: 'box-shadow 與 drop-shadow 的比較',
          html: SHADOW_HTML,
          css: SHADOW_CSS,
          js: NO_JS,
          height: 420
        }
      },
      {
        id: 'shadow-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>沒有擴散值和 inset</b>：語法是 <code>drop-shadow(水平位移 垂直位移 模糊 顏色)</code>，只有三個長度和一個顏色，不像 box-shadow 可以設定擴散（spread）或內陰影。',
            '<b>一個函式只產生一層陰影</b>：box-shadow 可以用逗號寫出多層；drop-shadow 要多層就寫多個函式，而且後面的陰影會把前一層陰影也一起投影，下一段透過描邊說明此特性。',
            '<b>作用在整個元素</b>：元素裡的文字、子元素都會一起產生陰影。只想讓卡片外框有陰影、裡面的文字不要有時，box-shadow 反而較爲合適。'
          ]
        }
      },
      {
        id: 'shadow-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '那都用 drop-shadow 即可？矩形元素仍以 box-shadow 為主',
          message:
            '一般卡片、按鈕用 box-shadow 即可：可以設定內陰影與擴散，效能相對更好，因為 drop-shadow 需要依像素計算輪廓。drop-shadow 適合提供給<b>形狀</b>而非方框的情況。'
        }
      },
      {
        id: 'h-outline',
        type: 'header',
        data: { text: '不規則形狀的描邊', level: 2 }
      },
      {
        id: 'outline-1',
        type: 'paragraph',
        data: {
          text: '若將 drop-shadow 的模糊設為 0，就會得到一個位移過的實心剪影。上下左右各放一個，就能拼湊貼著輪廓的描邊，效果就像相片或貼紙的白邊。border 與 outline 僅能繪出方框或圓角，此技巧適合在 hover 時標示目前選取的貼紙、去背商品，甚至地圖區塊。'
        }
      },
      {
        id: 'outline-pen',
        type: 'codepen',
        data: {
          title: '用多個 drop-shadow 做 hover 描邊',
          html: OUTLINE_HTML,
          css: OUTLINE_CSS,
          js: NO_JS,
          height: 340
        }
      },
      {
        id: 'outline-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>四個方向拼出描邊</b>：每個函式往一個方向偏移 3px，疊起來就是一圈 3px 的外框。轉角處會略有缺角，描邊細時不明顯；想要更圓滑，可以再加四個斜角方向，但函式越多，運算越重。',
            '<b>描邊在陰影之前</b>：最後一個 drop-shadow 會把圖形與描邊整個當作輪廓投影，陰影才會包含白邊。如果把陰影放在最前面，白色描邊會連陰影的形狀一同描進去。',
            '<b>預設狀態寫出同樣的函式清單</b>：預設狀態先寫四個透明的 drop-shadow，hover 時只改顏色與位移，符合<a href="/articles/css-filter-basic">基礎篇</a>提到的 transition 規則，描邊才會平順地浮現。'
          ]
        }
      },
      {
        id: 'h-neon',
        type: 'header',
        data: { text: '霓虹燈光暈', level: 2 }
      },
      {
        id: 'neon-1',
        type: 'paragraph',
        data: {
          text: '把 drop-shadow 的位移設為 0、模糊加大，陰影就變成往四周擴散的光暈。賽博龐克風格的網站、活動主視覺、音樂或夜店相關的頁面，很常用多層光暈疊出霓虹燈效果：'
        }
      },
      {
        id: 'neon-pen',
        type: 'codepen',
        data: {
          title: '霓虹燈招牌：多層 drop-shadow 光暈',
          html: NEON_HTML,
          css: NEON_CSS,
          js: NEON_JS,
          height: 380
        }
      },
      {
        id: 'neon-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>為何不用 text-shadow</b>：text-shadow 負責文字發光，box-shadow 負責方框發光；招牌的外框和文字屬於同個元素，用相同一個 filter 即可讓兩者同時發光，光暈的顏色與強度較一致。',
            '<b>由內而外疊加</b>：若只使用不能疊加之 box-shadow 效果很弱，此處第一層 2px 的白光當作燈管核心，緊接著 6px、18px 的主色，而後 40px 換成偏紫的顏色擴散出去。真實的霓虹燈越往外越淡、顏色也會偏移，分層疊加比單一一層大模糊更自然。'
          ]
        }
      },
      {
        id: 'h-blur',
        type: 'header',
        data: { text: '模糊：聚焦、毛玻璃與遮蔽', level: 2 }
      },
      {
        id: 'blur-1',
        type: 'paragraph',
        data: {
          text: '<code>blur()</code> 常見用途有以下：模糊背景，使讀者視線集中前景；圖片載入時預先顯示模糊的縮圖；以及暫時把受限制之內容屏蔽，需擁有使用者權限。'
        }
      },
      {
        id: 'h-blur-focus',
        type: 'header',
        data: { text: '背景模糊與毛玻璃', level: 3 }
      },
      {
        id: 'focus-1',
        type: 'paragraph',
        data: {
          text: '對話框開啟時，多半是後方疊層半透明的黑色遮罩，但若把頁面模糊並調暗，比單純的黑色遮罩更有層次；部分網站的半透明導覽列，則是讓原本內容在導覽列後方時變得模糊，又稱之毛玻璃 (glassmorphism) 效果。兩者使用的屬性不同，差別在於模糊的對象：'
        }
      },
      {
        id: 'focus-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['屬性', '模糊的對象', '適合的情境'],
            ['<code>filter: blur()</code>', '元素本身（含所有子元素）', '模糊整個頁面區塊、背景圖'],
            [
              '<code>backdrop-filter: blur()</code>',
              '元素<b>後面</b>的畫面，元素本身維持清晰',
              '毛玻璃效果的導覽列、浮動面板'
            ]
          ]
        }
      },
      {
        id: 'focus-pen',
        type: 'codepen',
        data: {
          title: '對話框開啟時模糊背景，頂部列為毛玻璃',
          html: FOCUS_HTML,
          css: FOCUS_CSS,
          js: FOCUS_JS,
          height: 420
        }
      },
      {
        id: 'focus-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>對話框需位於被模糊元素之外</b>：filter 會作用在所有子元素上，對話框如果也是 <code>.page</code> 的子元素會跟著被模糊。因此把 <code>.modal</code> 放在 <code>.page</code> 之外。',
            '<b>毛玻璃需要半透明的背景</b>：<code>backdrop-filter</code> 模糊的是捲到元素後面的內容，背景色必須是半透明，完全不透明則看不到效果。搭配 <code>saturate()</code> 讓透出來的顏色更鮮明，是毛玻璃常見的組合。較舊版本的 Safari 需要加上 <code>-webkit-backdrop-filter</code>。',
            '<b>模糊背景圖的白邊</b>：blur 會讓圖片邊緣往外暈開並與透明混合，四周出現一圈淡淡的白邊。常見的解法是外層加上 <code>overflow: hidden</code>，圖片本身用 <code>transform: scale(1.1)</code> 稍微放大，把暈開的邊緣推到可視範圍外。'
          ]
        }
      },
      {
        id: 'h-blur-up',
        type: 'header',
        data: { text: '圖片載入：模糊漸顯', level: 3 }
      },
      {
        id: 'blurup-1',
        type: 'paragraph',
        data: {
          text: '大圖下載需要時間，與其讓版面空白，不如先顯示張極小的縮圖（約 20px 寬，只有幾百 bytes），放大並模糊後當作佔位，等大圖載入完成再淡入。此做法稱為 <b>blur-up</b> 或 LQIP（Low Quality Image Placeholder），Medium 早期文章圖片就以這種方式逐步載入：'
        }
      },
      {
        id: 'blurup-pen',
        type: 'codepen',
        data: {
          title: '模糊縮圖佔位，大圖載入後淡入',
          html: BLURUP_HTML,
          css: BLURUP_CSS,
          js: BLURUP_JS,
          height: 400
        }
      },
      {
        id: 'blurup-2',
        type: 'paragraph',
        data: {
          text: '範例為了在網路很快時也看得出效果，額外加了 1.2 秒的最短等待，並在網址加上時間戳記避開快取。實際專案不需要這兩個處理，結構如下，在大圖的 <code>load</code> 事件之後切換狀態即可：'
        }
      },
      {
        id: 'blurup-code',
        type: 'code',
        data: {
          language: 'html',
          code: `<div class="photo">
  <!-- 縮圖可以直接寫成 base64，隨 HTML 一起送達，不需要額外的請求 -->
  <img class="placeholder" src="data:image/jpeg;base64,..." alt="" aria-hidden="true" />
  <img class="full" src="photo-1600.jpg" alt="山景與夕陽" loading="lazy" />
</div>

<script>
  const photo = document.querySelector('.photo')
  const full = photo.querySelector('.full')

  // 圖片可能已經在快取裡（complete 為 true），load 事件就不會再觸發
  if (full.complete) photo.classList.add('is-loaded')
  else full.addEventListener('load', function () { photo.classList.add('is-loaded') })
</script>`
        }
      },
      {
        id: 'blurup-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>容器要先佔好尺寸</b>：用 <code>aspect-ratio</code> 或圖片的 <code>width</code>、<code>height</code> 屬性預留空間，大圖出現時版面才不會跳動，若大幅跳動會影響 CLS 指標，對使用者體驗不佳。',
            '<b>由模糊轉為清晰</b>：大圖本身也從 <code>blur(12px)</code> 補間至 <code>blur(0)</code>，比起純淡入有種<b>對焦</b>之感。',
            '<b>框架通常已內建</b>：Nuxt 的 <code>@nuxt/image</code>、Next.js 的 <code>next/image</code> 都提供 placeholder 選項，可以自動產生模糊縮圖。'
          ]
        }
      },
      {
        id: 'h-blur-mask',
        type: 'header',
        data: { text: '遮蔽敏感內容與劇透', level: 3 }
      },
      {
        id: 'mask-1',
        type: 'paragraph',
        data: {
          text: '社群平台上的敏感圖片、討論區的劇透、會員限定內容，常會先模糊顯示：'
        }
      },
      {
        id: 'mask-pen',
        type: 'codepen',
        data: {
          title: '模糊遮罩：點擊後顯示',
          html: SPOILER_HTML,
          css: SPOILER_CSS,
          js: SPOILER_JS,
          height: 340
        }
      },
      {
        id: 'mask-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: 'blur 不等於保護隱私',
          message:
            'filter 只改變畫面上的顯示，原始圖片仍然完整地下載到使用者的瀏覽器，開啟開發者工具就能看到。真正需要保護的內容必須由後端產生模糊的版本，經確認權限才回傳原圖。前端的 blur 只適合讓使用者自己選擇觀看與否的情境。'
        }
      },
      {
        id: 'h-caveats',
        type: 'header',
        data: { text: '效能與支援度', level: 2 }
      },
      {
        id: 'performance-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>模糊半徑與面積越大則越耗效能</b>：blur 與 drop-shadow 都需要參考周圍的像素計算，半徑或面積加大，運算量皆會上升。全螢幕背景大量模糊或疊多層光暈時，低階手機影響大。',
            '<b>動畫時每一幀都要重新計算</b>：filter 的變化需要重新處理像素，比只改 <code>transform</code>、<code>opacity</code> 吃重。小元素的 hover 沒有問題；大面積或長時間的動畫，可以改為預先準備一張模糊好的圖，用 opacity 淡入切換。'
          ]
        }
      },
      {
        id: 'will-change-1',
        type: 'paragraph',
        data: {
          text: '如果大面積的 filter 動畫仍然不夠順暢，可以考慮 <code>will-change</code>。它是用來「預告」的 CSS 屬性：事先告訴瀏覽器這個元素的哪個屬性等一下會變化，瀏覽器就會提前把元素放到獨立的圖層（layer）並做好準備，動畫開始時比較不會卡頓：'
        }
      },
      {
        id: 'will-change-code',
        type: 'code',
        data: {
          language: 'css',
          code: `.hero-image {
  transition: filter 0.4s ease;
  /* 預告：filter 待會會變化，請瀏覽器先準備 */
  will-change: filter;
}

.hero:hover .hero-image {
  filter: blur(8px) brightness(70%);
}`
        }
      },
      {
        id: 'will-change-note',
        type: 'warning',
        data: {
          tone: 'warning',
          title: 'will-change 不可濫用',
          message:
            '每個獨立圖層都會佔用記憶體，手機尤其明顯，加在太多元素上反而造成整個頁面變慢。只加在確定會做動畫、而且實際遇到卡頓的少數元素上，絕不要寫成全部套用的寫法。'
        }
      },
      {
        id: 'support-1',
        type: 'paragraph',
        data: {
          text: '支援度方面，<code>filter</code> 在目前的主流瀏覽器都能使用，不需要前綴；<code>backdrop-filter</code> 在較舊的 Safari 需要加上 <code>-webkit-</code> 前綴。'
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
            ['去背圖、不規則形狀的陰影', '<code>drop-shadow()</code>'],
            ['一般卡片、按鈕的陰影', '<code>box-shadow</code>'],
            ['不規則形狀的 hover 描邊', '多個 <code>drop-shadow()</code>，模糊設為 0'],
            ['霓虹燈、發光效果', '多層 <code>drop-shadow()</code>，位移設為 0'],
            ['對話框開啟時模糊背景', '對被模糊的區塊加上 <code>filter: blur()</code>'],
            ['毛玻璃效果的導覽列、面板', '<code>backdrop-filter: blur() saturate()</code>'],
            ['圖片載入時的佔位', '模糊的縮圖＋大圖由 blur 轉清晰'],
            ['劇透、敏感內容', '<code>blur()</code> 遮蔽；真正的隱私保護交給伺服器端']
          ]
        }
      },
      {
        id: 'summary-1',
        type: 'paragraph',
        data: {
          text: '到這裡，filter 的函式大致介紹完畢。日後<a href="/articles/css-filter-creative">創意應用篇</a>會把這些函式組合起來，搭配捲動動畫與 SVG 濾鏡，看看設計師如何做出氛圍光暈、黏稠選單、雙色調這類更有記憶點的效果。'
        }
      }
    ]
  }
}

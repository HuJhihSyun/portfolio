import type { Post } from './types'

/**
 * 自訂滑鼠游標系列（2/3）：互動狀態篇。
 * 延續基礎篇的圓點＋延遲外圈，加入 hover、文字標籤、點擊縮放與波紋、輸入框恢復原生游標。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

export const CURSOR_STATES_HTML = `<!-- 外層負責位置，內層負責外觀 -->
<div class="cursor-ring">
  <div class="ring-shape"></div>
  <span class="cursor-label"></span>
</div>
<div class="cursor-dot">
  <div class="dot-shape"></div>
</div>

<main class="stage">
  <h1>Hover &amp; Click</h1>
  <div class="row">
    <button class="btn">Button</button>
    <a class="btn" href="#" data-cursor="Open">Link</a>
    <button class="btn" data-cursor="Play"><span>▶</span> Play</button>
  </div>
  <input class="field" placeholder="輸入框會恢復原生游標" />
</main>`

export const CURSOR_STATES_CSS = `body {
  margin: 0;
  background: #0b0b0b;
  color: #ffffff;
  font-family: system-ui, sans-serif;
}

.stage {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
}

.stage h1 {
  margin: 0;
  font-size: 36px;
}

.row {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 10px 20px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: transparent;
  color: #ffffff;
  font: inherit;
  font-size: 14px;
  text-decoration: none;
}

.field {
  width: 240px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: transparent;
  color: #ffffff;
  font: inherit;
}

@media (hover: hover) and (pointer: fine) {
  /* a、button 預設是手指游標，要一起隱藏 */
  body,
  a,
  button {
    cursor: none;
  }

  /* 輸入框保留原生的文字游標 */
  input,
  textarea {
    cursor: text;
  }
}

/* ── 外層：只負責位置（JS 每一格更新 transform） ── */
.cursor-ring,
.cursor-dot {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s;
}

body.cursor-visible .cursor-ring,
body.cursor-visible .cursor-dot {
  opacity: 1;
}

/* 在輸入框上：自訂游標淡出，交給原生游標 */
body.is-text .cursor-ring,
body.is-text .cursor-dot {
  opacity: 0;
}

/* ── 內層：只負責外觀與狀態（交給 CSS transition） ── */
.ring-shape {
  position: absolute;
  left: -18px;
  top: -18px;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.35s,
    border-color 0.35s;
}

.dot-shape {
  position: absolute;
  left: -3px;
  top: -3px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 0.25s;
}

.cursor-label {
  position: absolute;
  left: 0;
  top: 0;
  color: #0b0b0b;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.5);
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.2s;
}

/* hover：外圈放大、圓點縮小消失 */
body.is-hover .ring-shape {
  transform: scale(1.6);
  background-color: rgba(255, 255, 255, 0.12);
  border-color: #ffffff;
}

body.is-hover .dot-shape {
  transform: scale(0);
}

/* 有標籤：外圈變成實心白底並顯示文字（寫在 hover 後面，同權重時後者優先） */
body.has-label .ring-shape {
  transform: scale(2);
  background-color: #ffffff;
}

body.has-label .cursor-label {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
}

/* 按下：在目前的狀態上再縮小一點 */
body.is-pressed .ring-shape {
  transform: scale(0.8);
}

body.is-pressed.is-hover .ring-shape {
  transform: scale(1.3);
}

body.is-pressed.has-label .ring-shape {
  transform: scale(1.7);
}

/* 點擊波紋：外層定位，動畫放在 ::after */
.cursor-ripple {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9998;
  pointer-events: none;
}

.cursor-ripple::after {
  content: '';
  position: absolute;
  left: -18px;
  top: -18px;
  width: 36px;
  height: 36px;
  border: 1px solid #ffffff;
  border-radius: 50%;
  animation: ripple 0.6s ease-out forwards;
}

@keyframes ripple {
  from {
    transform: scale(0.6);
    opacity: 0.9;
  }
  to {
    transform: scale(2.2);
    opacity: 0;
  }
}

@media (hover: none), (pointer: coarse) {
  .cursor-ring,
  .cursor-dot {
    display: none;
  }
}`

export const CURSOR_STATES_JS = `const dot = document.querySelector('.cursor-dot')
const ring = document.querySelector('.cursor-ring')
const label = document.querySelector('.cursor-label')

const mouse = { x: innerWidth / 2, y: innerHeight / 2 }
const ringPos = { x: mouse.x, y: mouse.y }
const EASE = 0.15

const INTERACTIVE = 'a, button, [data-cursor]'
const TEXT_FIELD = 'input, textarea, [contenteditable="true"]'

// ── 位置（同基礎篇） ──
window.addEventListener('pointermove', function (e) {
  if (e.pointerType !== 'mouse') return
  mouse.x = e.clientX
  mouse.y = e.clientY
  dot.style.transform = 'translate(' + mouse.x + 'px, ' + mouse.y + 'px)'
  document.body.classList.add('cursor-visible')
})

document.documentElement.addEventListener('pointerleave', function () {
  document.body.classList.remove('cursor-visible')
})

function render() {
  ringPos.x += (mouse.x - ringPos.x) * EASE
  ringPos.y += (mouse.y - ringPos.y) * EASE
  ring.style.transform = 'translate(' + ringPos.x + 'px, ' + ringPos.y + 'px)'
  requestAnimationFrame(render)
}
render()

// ── 狀態：判斷滑鼠底下是什麼元素 ──
function updateState(target) {
  const field = target.closest(TEXT_FIELD)
  const hit = field ? null : target.closest(INTERACTIVE)
  const text = hit ? hit.dataset.cursor || '' : ''

  document.body.classList.toggle('is-text', !!field)
  document.body.classList.toggle('is-hover', !!hit)
  document.body.classList.toggle('has-label', text !== '')
  if (text) label.textContent = text // 沒有標籤時保留舊文字，淡出時才不會瞬間變空
}

document.addEventListener('pointerover', function (e) {
  if (e.pointerType !== 'mouse') return
  updateState(e.target)
})

// ── 點擊：按下縮小、放開時留下波紋 ──
window.addEventListener('pointerdown', function (e) {
  if (e.pointerType !== 'mouse' || e.button !== 0) return // 只處理左鍵
  document.body.classList.add('is-pressed')
})

window.addEventListener('pointerup', function (e) {
  if (e.pointerType !== 'mouse' || !document.body.classList.contains('is-pressed')) return
  document.body.classList.remove('is-pressed')
  ripple()
})

// 按著滑鼠切換視窗時收不到 pointerup，失焦時一併重設
window.addEventListener('blur', function () {
  document.body.classList.remove('is-pressed')
})

function ripple() {
  const el = document.createElement('div')
  el.className = 'cursor-ripple'
  el.style.transform = 'translate(' + ringPos.x + 'px, ' + ringPos.y + 'px)'
  document.body.appendChild(el)
  // 動畫結束就移除，連點時每一下都有自己的波紋
  el.addEventListener('animationend', function () {
    el.remove()
  })
}

// 示範用：讓 # 連結不要跳轉
document.querySelector('a[href="#"]').addEventListener('click', function (e) {
  e.preventDefault()
})`

export const customCursorStatesPost: Post = {
  id: 'post-0004',
  slug: 'custom-cursor-states',
  title: '自訂滑鼠游標互動狀態篇：hover、標籤與點擊回饋',
  excerpt:
    '讓自訂游標認得滑鼠底下的元素：移到按鈕上放大、在連結上顯示文字標籤、點擊時縮放並留下波紋，輸入框恢復原生游標。重點在「位置與外觀分兩層」以及用事件委派判斷狀態。',
  category: 'motion',
  tags: ['JavaScript', 'CSS', 'Pointer Events', 'Animation'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-11-30T15:00:00+08:00',
  status: 'draft', // 暫不發佈：改回 'published' 後，列表、系列導覽與內文連結會自動出現
  level: 3, // 中階
  series: { key: 'custom-cursor', title: '自訂滑鼠游標', part: 2 },
  content: {
    time: 1796022000000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/custom-cursor-basic">基礎篇</a>做出了跟著滑鼠走的圓點與延遲外圈，但不論滑鼠移到哪裡，它看起來都一樣。這篇要讓游標<b>依照滑鼠底下的元素改變外觀</b>：按鈕上外圈放大、連結上顯示「Open」這類標籤、點擊時縮一下並留下波紋，移到輸入框時則讓位給原生的文字游標。先看完成品：'
        }
      },
      {
        id: 'intro-result',
        type: 'codepen',
        data: {
          title: '完成品：移到按鈕、連結與輸入框上，點擊看看',
          html: CURSOR_STATES_HTML,
          css: CURSOR_STATES_CSS,
          js: CURSOR_STATES_JS,
          height: 360
        }
      },
      {
        id: 'h-layers',
        type: 'header',
        data: { text: '位置與外觀分成兩層', level: 2 }
      },
      {
        id: 'layers-1',
        type: 'paragraph',
        data: {
          text: '直覺的做法是在外圈加上 <code>.is-hover { transform: scale(1.6) }</code>，但這行不通：JS 每一格都在改同一個元素的 <code>transform</code> 來更新位置，CSS 寫的 <code>scale</code> 會立刻被覆蓋。就算把兩者合併寫進 JS，CSS 的 <code>transition</code> 也會連位置的變化一起補間，外圈的移動就會變得黏滯。'
        }
      },
      {
        id: 'layers-2',
        type: 'paragraph',
        data: {
          text: '解法是<b>把元素拆成兩層</b>：外層 <code>.cursor-ring</code> 只負責位置，由 JS 每格更新 <code>translate</code>；內層 <code>.ring-shape</code> 只負責外觀，縮放、顏色都交給 CSS 的 class 與 <code>transition</code>。兩層各改各的 <code>transform</code>，互不干擾。'
        }
      },
      {
        id: 'layers-code',
        type: 'code',
        data: {
          language: 'html',
          filename: 'HTML：外層定位、內層外觀',
          code: `<div class="cursor-ring">        <!-- JS：translate(x, y) -->
  <div class="ring-shape"></div>  <!-- CSS：scale、顏色、transition -->
  <span class="cursor-label"></span>
</div>`
        }
      },
      {
        id: 'layers-3',
        type: 'paragraph',
        data: {
          text: '外層的寬高是 0，只是一個「定位點」；內層用 <code>position: absolute</code> 加上負的 <code>left</code> / <code>top</code> 把圓心對準定位點。文字標籤 <code>.cursor-label</code> 也放在外層、和 <code>.ring-shape</code> 並列，外圈放大時標籤不會跟著被放大變形。'
        }
      },
      {
        id: 'h-states',
        type: 'header',
        data: { text: '用 class 描述狀態', level: 2 }
      },
      {
        id: 'states-1',
        type: 'paragraph',
        data: {
          text: '游標有幾種狀態，每種狀態對應一個加在 <code>body</code> 上的 class。JS 只負責判斷「現在是哪些狀態」並切換 class，外觀怎麼變全部寫在 CSS：'
        }
      },
      {
        id: 'states-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['class', '什麼時候', '外觀'],
            ['<code>is-hover</code>', '滑鼠在連結、按鈕上', '外圈放大、圓點消失'],
            ['<code>has-label</code>', '元素有 <code>data-cursor</code> 文字', '外圈變實心並顯示文字'],
            ['<code>is-pressed</code>', '按住滑鼠左鍵', '在目前的大小上再縮小'],
            ['<code>is-text</code>', '滑鼠在輸入框上', '自訂游標淡出，改用原生游標']
          ]
        }
      },
      {
        id: 'states-2',
        type: 'paragraph',
        data: {
          text: '狀態可以同時存在，例如在按鈕上按下時，<code>is-hover</code> 和 <code>is-pressed</code> 都成立。CSS 用 <code>body.is-pressed.is-hover .ring-shape</code> 這種組合選擇器，就能寫出「在 hover 的大小上再縮一點」，不需要在 JS 裡判斷各種組合。把 class 放在 <code>body</code> 而不是游標元素上，好處是頁面上其他元素也能依照游標狀態調整樣式。'
        }
      },
      {
        id: 'h-detect',
        type: 'header',
        data: { text: '判斷滑鼠底下的元素', level: 2 }
      },
      {
        id: 'detect-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：一個監聽器處理整頁',
          code: `const INTERACTIVE = 'a, button, [data-cursor]'
const TEXT_FIELD = 'input, textarea, [contenteditable="true"]'

function updateState(target) {
  const field = target.closest(TEXT_FIELD)
  const hit = field ? null : target.closest(INTERACTIVE)
  const text = hit ? hit.dataset.cursor || '' : ''

  document.body.classList.toggle('is-text', !!field)
  document.body.classList.toggle('is-hover', !!hit)
  document.body.classList.toggle('has-label', text !== '')
  if (text) label.textContent = text
}

document.addEventListener('pointerover', function (e) {
  if (e.pointerType !== 'mouse') return
  updateState(e.target)
})`
        }
      },
      {
        id: 'detect-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>為什麼用 <code>pointerover</code> 監聽 document</b>：逐一替每個按鈕綁 <code>mouseenter</code>，之後新增的元素（例如 API 載入的卡片）都要記得再綁一次。<code>pointerover</code> 會冒泡，只要在 <code>document</code> 監聽一次，滑鼠進入任何元素都會通知到這裡，這種寫法稱為<b>事件委派</b>。',
            '<b>為什麼要 <code>closest()</code></b>：<code>e.target</code> 是滑鼠正下方「最內層」的元素。範例裡的 Play 按鈕包著一個 <code>&lt;span&gt;▶&lt;/span&gt;</code>，滑鼠在三角形上時 <code>e.target</code> 是 span，不是 button。<code>closest()</code> 會從自己開始往外找第一個符合選擇器的祖先，就能正確判斷「在按鈕裡」。',
            '<b>用 <code>data-cursor</code> 指定標籤</b>：想顯示什麼文字就寫在 HTML 上，JS 用 <code>dataset.cursor</code> 讀取。需要游標有反應、但不是連結或按鈕的元素（例如作品卡片），也只要加上 <code>data-cursor</code> 屬性就好。',
            '<b>輸入框優先判斷</b>：先檢查是不是輸入框，是的話就不算 hover。否則包在 <code>&lt;label&gt;</code> 或可點擊區塊裡的輸入框，會同時出現放大的外圈和文字游標。'
          ]
        }
      },
      {
        id: 'detect-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '為什麼標籤文字不在離開時清空？',
          message:
            '離開元素時 <code>has-label</code> 被拿掉，標籤會用 0.2 秒淡出。如果同時把 <code>textContent</code> 清空，文字會在淡出前就消失，看起來像閃了一下。所以只在「有新文字」時更新，淡出期間保留舊文字。'
        }
      },
      {
        id: 'h-press',
        type: 'header',
        data: { text: '點擊回饋：縮放與波紋', level: 2 }
      },
      {
        id: 'press-1',
        type: 'paragraph',
        data: {
          text: '按下時加上 <code>is-pressed</code>、放開時拿掉，外圈就有「按下去」的手感。<code>pointerdown</code> 檢查 <code>e.button !== 0</code> 是只處理左鍵，右鍵開選單時不該觸發。另外，按住滑鼠時切換到其他視窗，頁面會收不到 <code>pointerup</code>，<code>is-pressed</code> 就會一直留著，所以在 <code>blur</code>（視窗失去焦點）時也重設一次。'
        }
      },
      {
        id: 'press-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：放開時產生波紋',
          code: `function ripple() {
  const el = document.createElement('div')
  el.className = 'cursor-ripple'
  el.style.transform = 'translate(' + ringPos.x + 'px, ' + ringPos.y + 'px)'
  document.body.appendChild(el)

  el.addEventListener('animationend', function () {
    el.remove()
  })
}`
        }
      },
      {
        id: 'press-2',
        type: 'paragraph',
        data: {
          text: '波紋每次點擊都<b>建立一個新元素</b>，而不是重複使用同一個：快速連點時，前一個波紋還在擴散，新的又出現，兩個要能同時存在。波紋同樣分成兩層：元素本身用 <code>transform</code> 定位到外圈的位置，擴散動畫寫在 <code>::after</code> 上，用 CSS <code>@keyframes</code> 從 0.6 倍放大到 2.2 倍並淡出。偽元素的動畫結束時，<code>animationend</code> 事件會派發到元素本身，在這時移除，DOM 裡就不會越積越多。'
        }
      },
      {
        id: 'h-text',
        type: 'header',
        data: { text: '輸入框恢復原生游標', level: 2 }
      },
      {
        id: 'text-1',
        type: 'paragraph',
        data: {
          text: '在輸入框裡，使用者需要精準看到插入點的位置，自訂的圓點反而礙事，所以在 <code>is-text</code> 狀態時讓自訂游標淡出。CSS 這邊有兩個容易漏掉的細節：'
        }
      },
      {
        id: 'text-code',
        type: 'code',
        data: {
          language: 'css',
          filename: 'CSS：哪些元素要隱藏、哪些要保留原生游標',
          code: `@media (hover: hover) and (pointer: fine) {
  body,
  a,
  button {
    cursor: none;
  }

  input,
  textarea {
    cursor: text;
  }
}`
        }
      },
      {
        id: 'text-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>連結和按鈕要另外隱藏</b>：瀏覽器內建樣式替連結設定了 <code>cursor: pointer</code>，只寫在 <code>body</code> 的話，移到連結上原生的手指游標又會出現。',
            '<b>輸入框要明確寫回 <code>cursor: text</code></b>：<code>cursor</code> 屬性會繼承，<code>body</code> 設成 <code>none</code> 後，輸入框也跟著繼承成 <code>none</code>，自訂游標淡出後就什麼都看不到了。'
          ]
        }
      },
      {
        id: 'h-full',
        type: 'header',
        data: { text: '完整程式碼', level: 2 }
      },
      {
        id: 'full-pen',
        type: 'codepen',
        data: {
          title: '自訂游標：hover、標籤與點擊回饋',
          html: CURSOR_STATES_HTML,
          css: CURSOR_STATES_CSS,
          js: CURSOR_STATES_JS,
          height: 360
        }
      },
      {
        id: 'h-tweak',
        type: 'header',
        data: { text: '動手調整看看', level: 2 }
      },
      {
        id: 'tweak-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '替 Button 也加上 <code>data-cursor="Click"</code>，或做一張圖片卡片並加上 <code>data-cursor="View"</code>。',
            '讓 <code>is-hover</code> 時外圈變成方形：在 <code>.ring-shape</code> 的 <code>transition</code> 加上 <code>border-radius</code>，hover 時改成 <code>border-radius: 4px</code>。',
            '把波紋的位置從 <code>ringPos</code> 改成 <code>mouse</code>，比較從「外圈中心」和「實際點擊位置」擴散的差別。',
            '在 <code>disabled</code> 的按鈕上，游標應該要有不同的反應：試著在 <code>updateState</code> 裡判斷 <code>hit.disabled</code>。'
          ]
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '到這裡，游標已經有完整的互動狀態。下一篇<a href="/articles/custom-cursor-advanced">進階篇</a>會處理實際放上網站時才會遇到的問題：不同螢幕更新率的手感、效能（包含本站實際踩過的坑）、用 <code>mix-blend-mode</code> 做反色效果、跟著捲動旋轉的進度環，以及 iframe、元素消失等常見陷阱。'
        }
      }
    ]
  }
}

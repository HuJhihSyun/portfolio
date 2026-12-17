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
  title: '自訂滑鼠游標互動狀態：hover、標籤與點擊',
  excerpt:
    '提到滑鼠互動，就必須讓自訂游標認得滑鼠底下的元素：範例包含移到按鈕時放大、在連結上顯示文字標籤、點擊時縮放、輸入框恢復原生游標等。重點在於「位置與外觀分兩層」以及用事件委派判斷狀態。',
  category: 'motion',
  tags: ['JavaScript', 'CSS', 'Pointer Events', 'Animation'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-16T17:00:00+08:00',
  status: 'published',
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
          text: '<a href="/articles/custom-cursor-basic">基礎篇</a>已經實作了跟隨滑鼠移動的圓點與延遲外圈，但假如單就為了滑鼠游標外觀好看，卻沒有顧及游標本身的互動性，反而在體驗上造成反效果，使用者可能更傾向使用原生的滑鼠操作。因此，本篇要接續讓游標<b>依照滑鼠底下的元素改變外觀</b>：按鈕上外圈放大、連結上顯示文字標籤、點擊時縮放並留下波紋，移到輸入框時則讓位給原生的文字游標。'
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
          text: '普遍人最直覺的做法是，在游標外圈加上 <code>.is-hover { transform: scale(1.6) }</code>，但在此處剛好行不通：因為我們是用 <code>transform</code> 來更新游標位置，若樣式設定同樣寫在相同元素，CSS 寫的 <code>scale</code> 會立刻被覆蓋。那麼，換個做法，就算把兩者合併寫進 JS，CSS 的 <code>transition</code> 也會連游標移動的位置變化一併加入補間效果，外圈移動與縮放效果將會互相影響。'
        }
      },
      {
        id: 'layers-2',
        type: 'paragraph',
        data: {
          text: '因此解法是：<b>把元素拆成兩層</b>：外層 <code>.cursor-ring</code> 只負責位置，由 JS 每格更新 <code>translate</code>；內層 <code>.ring-shape</code> 才負責外觀，縮放、顏色樣式都交由 CSS 的 class 與 <code>transition</code>。兩層各司其職，各改各的 <code>transform</code>，互不干擾。'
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
          text: '外層的寬高設為 0，內層用 <code>position: absolute</code> 加上負的 <code>left</code> / <code>top</code> 把圓心對準定位點。文字標籤 <code>.cursor-label</code> 也放在外層、和 <code>.ring-shape</code> 並列，外圈放大時標籤不會跟著變形。'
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
          text: '游標有幾種狀態，每種狀態對應一個加在 <code>body</code> 上的 class。JS 用來負責判斷<b>當前是何種狀態</b>並切換 class，外觀的變化設定則寫在 CSS：'
        }
      },
      {
        id: 'states-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['class', '時機點', '外觀'],
            ['<code>is-hover</code>', '滑鼠在連結、按鈕上', '外圈放大、圓點消失'],
            ['<code>has-label</code>', '元素有 <code>data-cursor</code> 文字', '外圈變實心並顯示文字'],
            ['<code>is-pressed</code>', '按住滑鼠左鍵', '於目前的尺寸上再縮小'],
            ['<code>is-text</code>', '滑鼠在輸入框上', '自訂游標淡出，改回原生游標']
          ]
        }
      },
      {
        id: 'states-2',
        type: 'paragraph',
        data: {
          text: '狀態可以同時存在，例如在按鈕上按下時，<code>is-hover</code> 和 <code>is-pressed</code> 都成立。CSS 用 <code>body.is-pressed.is-hover .ring-shape</code> 這種選擇器組合，就能寫出當 hover 時的尺寸再進行縮小的效果，不需要在 JS 裡判斷各種組合。至於為何 class 是放在 <code>body</code> 而不是游標元素上？好處是頁面上的其他元素也能依照游標狀態調整樣式。'
        }
      },
      {
        id: 'h-detect',
        type: 'header',
        data: { text: '判斷滑鼠底下的元素', level: 2 }
      },
      {
        id: 'detect-intro',
        type: 'paragraph',
        data: {
          text: '決定了游標各種狀態後，接著是透過 JS 在滑鼠移動時判斷<b>當前是何種狀態</b>。本段程式分四步驟：'
        }
      },
      {
        id: 'detect-steps',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b>收到通知</b>：滑鼠移到任何元素上時，瀏覽器發出 <code>pointerover</code> 事件。',
            '<b>判斷滑鼠底下元素</b>：藉 <code>e.target</code> 取得元素，再用 <code>closest()</code> 往外判別元素標籤類型。',
            '<b>讀取標籤文字</b>：從找到的元素讀取 <code>data-cursor</code> 屬性。',
            '<b>切換 class</b>：依結果在 <code>body</code> 加上或移除 <code>is-text</code>、<code>is-hover</code>、<code>has-label</code>。'
          ]
        }
      },
      {
        id: 'detect-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：一個監聽器處理整頁',
          code: `const INTERACTIVE = 'a, button, [data-cursor]' // 會讓游標有反應的元素
const TEXT_FIELD = 'input, textarea, [contenteditable="true"]' // 要恢復原生游標的元素

// 步驟 1：滑鼠進入頁面上任何元素時，都會通知到這裡
document.addEventListener('pointerover', function (e) {
  if (e.pointerType !== 'mouse') return // 觸控(touch)、手寫筆(pen)不處理
  updateState(e.target)
})

function updateState(target) {
  // 步驟 2：從滑鼠下方的元素往外找：在輸入框裡？在連結、按鈕裡？
  const field = target.closest(TEXT_FIELD)
  const hit = field ? null : target.closest(INTERACTIVE)

  // 步驟 3：讀取 data-cursor 的文字，沒有就是空字串
  const text = hit ? hit.dataset.cursor || '' : ''

  // 步驟 4：依結果在 body 加上或拿掉 class
  document.body.classList.toggle('is-text', !!field)
  document.body.classList.toggle('is-hover', !!hit)
  document.body.classList.toggle('has-label', text !== '')
  if (text) label.textContent = text
}`
        }
      },
      {
        id: 'h-detect-1',
        type: 'header',
        data: { text: '步驟 1：pointerover 收到通知', level: 3 }
      },
      {
        id: 'detect-over',
        type: 'paragraph',
        data: {
          text: '<code>pointerover</code> 是滑鼠<b>進入某個元素</b>時觸發。它和基礎篇用的 <code>pointermove</code> 不同：<code>pointermove</code> 只要滑鼠一動即觸發，一秒可能數十次；<code>pointerover</code> 僅當滑鼠跨進另一個元素的時刻觸發一次，拿來判斷「現在在誰上面」很適合。'
        }
      },
      {
        id: 'detect-bubble',
        type: 'paragraph',
        data: {
          text: '重要的是，<code>pointerover</code> 會<b>冒泡</b>：事件先在滑鼠正下方的元素發生，接著依序傳給其父元素、祖父元素，一路傳到 <code>document</code>。就像飯店裡某個房間按下服務鈴，大廳的管理室都收得到。所以不必很麻煩地替每個按鈕各綁一個監聽器，只需在 <code>document</code> 監聽一次，滑鼠進入頁面上任何元素都會通知到這裡。此類<b>將監聽器放在外層，統一處理裡面所有元素</b>的寫法，稱為<b>事件委派</b>。'
        }
      },
      {
        id: 'detect-delegate-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：逐一綁定 vs. 事件委派',
          code: `// ✗ 逐一綁定：每個按鈕各一個監聽器，之後新增的按鈕不會有反應
document.querySelectorAll('a, button').forEach(function (el) {
  el.addEventListener('mouseenter', function () {
    // ...
  })
})

// ✓ 事件委派：在 document 監聽一次，之後新增的元素也有效
document.addEventListener('pointerover', function (e) {
  // ...
})`
        }
      },
      {
        id: 'detect-delegate-2',
        type: 'paragraph',
        data: {
          text: '逐一綁定的問題在於，後續才補充至頁面上的元素，例如從 API 載入的商品卡片，就沒有監聽器，得記得再綁一次；事件委派則不必。順帶一提，<code>mouseenter</code> 不會冒泡，無法用在事件委派，<code>pointerover</code> 和 <code>mouseover</code> 才可以。'
        }
      },
      {
        id: 'detect-type',
        type: 'paragraph',
        data: {
          text: "監聽器的函式會收到一個參數 <code>e</code>，即 event 的縮寫，裡面記錄了本次事件的多種資訊。<code>e.pointerType</code> 是觸發事件的裝置種類，值有三種：<code>'mouse'</code>是滑鼠或觸控板、<code>'touch'</code> 為手指、<code>'pen'</code> 為手寫筆。手機點擊畫面時同樣會觸發 <code>pointerover</code>，但由於觸控應沒有游標，所以開頭才需先行判斷，若非滑鼠就用 <code>return</code> 直接打住，不再繼續處理事件。"
        }
      },
      {
        id: 'h-detect-2',
        type: 'header',
        data: { text: '步驟 2：e.target 與 closest() 找出元素', level: 3 }
      },
      {
        id: 'detect-target',
        type: 'paragraph',
        data: {
          text: '<code>e.target</code> 是<b>事件實際發生的元素</b>，意即滑鼠正下方<b>最內層</b>的元素。「最內層」是關鍵：'
        }
      },
      {
        id: 'detect-target-code',
        type: 'code',
        data: {
          language: 'html',
          filename: 'HTML：按鈕裡還有一層 span',
          code: `<button class="btn" data-cursor="Play">
  <span>▶</span> Play
</button>`
        }
      },
      {
        id: 'detect-target-2',
        type: 'paragraph',
        data: {
          text: '如範例中的 Play 按鈕，滑鼠停在文字 Play 上時，<code>e.target</code> 是 <code>&lt;button&gt;</code>；但移到 ▶ 上時，<code>e.target</code> 卻是裡面的 <code>&lt;span&gt;</code>。如果直接判斷 <code>e.target</code> 是否為按鈕，滑鼠在 ▶ 上就會被當成不在按鈕上，外圈會忽大忽小。此時就該用 <code>closest()</code>。'
        }
      },
      {
        id: 'detect-closest',
        type: 'paragraph',
        data: {
          text: '<code>元素.closest(選擇器)</code> 會從元素<b>自身</b>開始檢查，不符合就往上找父元素、再往上找祖父元素，回傳第一個符合選擇器的元素；一路找到最外層都沒有，就回傳 <code>null</code>。以 ▶ 的 span 為例：'
        }
      },
      {
        id: 'detect-closest-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：closest() 往外找',
          code: `const span = document.querySelector('.btn span') // ▶

span.closest('button') // <button>：往上一層就找到
span.closest('span') // <span>：自己就符合，回傳自己
span.closest('input') // null：找到最外層都沒有`
        }
      },
      {
        id: 'detect-closest-2',
        type: 'paragraph',
        data: {
          text: "<code>closest()</code> 接受的是 CSS 選擇器，可使用逗號列出多種。<code>INTERACTIVE</code> 的 <code>'a, button, [data-cursor]'</code> 意思是「連結、按鈕，或任何含 <code>data-cursor</code> 屬性的元素」，往外找到其中一種就算。所以不論滑鼠在按鈕本身、按鈕內的圖示或文字上，找到的都是同個按鈕。回傳值是元素或 <code>null</code>，正好可以用來判斷「是否找到」。"
        }
      },
      {
        id: 'detect-field',
        type: 'paragraph',
        data: {
          text: '程式先找輸入框，再找互動元素：<code>field ? null : target.closest(INTERACTIVE)</code> 是條件運算子，判斷「<code>field</code> 有值就用 <code>null</code>，否則才去找連結或按鈕」。意即，只要在輸入框裡就不算 hover。有時若同時符合兩種條件，放大的外圈和文字游標就會疊在一起。'
        }
      },
      {
        id: 'h-detect-3',
        type: 'header',
        data: { text: '步驟 3：dataset 讀取標籤文字', level: 3 }
      },
      {
        id: 'detect-dataset',
        type: 'paragraph',
        data: {
          text: 'HTML 允許自訂以 <code>data-</code> 開頭的屬性，在元素上存放自己想放的資料，瀏覽器不會拿它做任何事情。JS 可透過 <code>元素.dataset</code> 讀取，其值為屬性名稱去掉 <code>data-</code> 前綴即可：'
        }
      },
      {
        id: 'detect-dataset-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：dataset 對應 data- 屬性',
          code: `// <a class="btn" href="#" data-cursor="Open">Link</a>
link.dataset.cursor // 'Open'

// <button class="btn">Button</button>
button.dataset.cursor // undefined：沒有設定這個屬性

// 名稱有連字號時，JS 改成駝峰式：data-cursor-color → cursorColor
// <div data-cursor-color="red"></div>
div.dataset.cursorColor // 'red'`
        }
      },
      {
        id: 'detect-dataset-2',
        type: 'paragraph',
        data: {
          text: "沒有設定時會得到 <code>undefined</code>，所以程式寫成 <code>hit.dataset.cursor || ''</code>：<code>||</code> 左邊沒有值時，改用右邊的空字串。外面再包一層條件運算子 <code>hit ? … : ''</code>，是因為沒找到元素時 <code>hit</code> 是 <code>null</code>，不能讀取它的 <code>dataset</code>。如此一來，<code>text</code> 一定是字串，後面只要判斷是否為空字串。"
        }
      },
      {
        id: 'detect-dataset-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '標籤文字寫在 HTML 上',
          message:
            '若想更換文字、或讓商品卡片這類不是連結或按鈕的元素也有游標反應，都只要加上 <code>data-cursor</code> 屬性，無需修改 JS。'
        }
      },
      {
        id: 'h-detect-4',
        type: 'header',
        data: { text: '步驟 4：classList.toggle 切換狀態', level: 3 }
      },
      {
        id: 'detect-toggle',
        type: 'paragraph',
        data: {
          text: '<code>classList.toggle(名稱, 條件)</code> 在條件為 <code>true</code> 時加上 class、為 <code>false</code> 時移除。條件需要使用布林值，但 <code>closest()</code> 回傳的是元素或 <code>null</code>，所以才在前面加上 <code>!!</code> 轉換成布林值：有元素是 <code>true</code>，<code>null</code> 是 <code>false</code>。'
        }
      },
      {
        id: 'detect-toggle-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：!! 與 toggle',
          code: `!!document.body // true
!!null // false

document.body.classList.toggle('is-hover', true) // 加上 is-hover
document.body.classList.toggle('is-hover', false) // 拿掉 is-hover`
        }
      },
      {
        id: 'detect-toggle-2',
        type: 'paragraph',
        data: {
          text: '每次觸發都把三個 class 全部重新設定，無需記住上次的狀態，不用另外處理離開元素。滑鼠從按鈕移回空白處時，<code>pointerover</code> 同樣會觸發，三個條件都不成立，class 就全部移除。'
        }
      },
      {
        id: 'h-detect-5',
        type: 'header',
        data: { text: '實際測試', level: 3 }
      },
      {
        id: 'detect-walk',
        type: 'paragraph',
        data: { text: '用範例頁面上的元素，看看滑鼠移到各處時每個變數的值：' }
      },
      {
        id: 'detect-walk-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            [
              '滑鼠移到',
              '<code>e.target</code>',
              '<code>field</code>',
              '<code>hit</code>',
              '<code>text</code>',
              'body 的 class'
            ],
            ['標題文字', '<code>&lt;h1&gt;</code>', '<code>null</code>', '<code>null</code>', '空字串', '全部拿掉'],
            [
              'Button',
              '<code>&lt;button&gt;</code>',
              '<code>null</code>',
              '<code>&lt;button&gt;</code>',
              '空字串',
              '<code>is-hover</code>'
            ],
            [
              'Link',
              '<code>&lt;a&gt;</code>',
              '<code>null</code>',
              '<code>&lt;a&gt;</code>',
              "<code>'Open'</code>",
              '<code>is-hover</code>、<code>has-label</code>'
            ],
            [
              'Play 的 ▶',
              '<code>&lt;span&gt;</code>',
              '<code>null</code>',
              '<code>&lt;button&gt;</code>',
              "<code>'Play'</code>",
              '<code>is-hover</code>、<code>has-label</code>'
            ],
            [
              '輸入框',
              '<code>&lt;input&gt;</code>',
              '<code>&lt;input&gt;</code>',
              '<code>null</code>',
              '空字串',
              '<code>is-text</code>'
            ]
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
            '離開元素時 <code>has-label</code> 被拿掉，標籤會用 0.2 秒淡出。如果同時把 <code>textContent</code> 清空，文字會在淡出前就消失，看起來像 bug。所以只在有新文字時更新，淡出期間保留舊文字。這如果在彈窗淡化消失時也適用，直接把文字清空的話彈窗就會突然縮放。'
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
          text: '按下時加上 <code>is-pressed</code>、放開時移除，外圈就有按壓下去的手感：'
        }
      },
      {
        id: 'press-state-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：按下與放開',
          code: `window.addEventListener('pointerdown', function (e) {
  // 不是滑鼠，或按的不是左鍵，就不處理
  if (e.pointerType !== 'mouse' || e.button !== 0) return
  document.body.classList.add('is-pressed')
})

window.addEventListener('pointerup', function (e) {
  // 只有左鍵按下時才會加上 is-pressed，沒有就代表不是左鍵，不處理
  if (e.pointerType !== 'mouse' || !document.body.classList.contains('is-pressed')) return
  document.body.classList.remove('is-pressed')
  ripple() // 放開時產生波紋，下面說明
})

// 按著滑鼠切換到其他視窗時收不到 pointerup，失去焦點時一併重設
window.addEventListener('blur', function () {
  document.body.classList.remove('is-pressed')
})`
        }
      },
      {
        id: 'press-button',
        type: 'paragraph',
        data: {
          text: '<code>e.button</code> 是<b>這次按下的是滑鼠哪一個按鍵</b>，用數字表示：'
        }
      },
      {
        id: 'press-button-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['<code>e.button</code>', '按鍵', '常見用途'],
            ['<code>0</code>', '左鍵（主要按鍵）', '點擊連結、按鈕'],
            ['<code>1</code>', '中鍵（按下滾輪）', '在新分頁開啟連結'],
            ['<code>2</code>', '右鍵', '開啟右鍵選單'],
            ['<code>3</code>、<code>4</code>', '側鍵', '瀏覽器的上一頁、下一頁']
          ]
        }
      },
      {
        id: 'press-button-2',
        type: 'paragraph',
        data: {
          text: '<code>pointerdown</code> 無論按滑鼠哪個鍵都會觸發，但按右鍵開選單、按中鍵開新分頁時，外圈縮小再冒出波紋反而奇怪。所以開頭用 <code>||</code> 串起兩個條件：<b>不是滑鼠，或不是左鍵</b>，凡任一成立就 <code>return</code>，只留下用滑鼠按左鍵這種情況。'
        }
      },
      {
        id: 'press-button-3',
        type: 'paragraph',
        data: {
          text: '<code>pointerup</code> 不再檢查 <code>e.button</code>，而是看 <code>body</code> 上有沒有 <code>is-pressed</code>：既然僅左鍵點擊時才會加上它，若非左鍵則不處理。另外，按住滑鼠時切換到其他視窗，頁面會收不到 <code>pointerup</code>，<code>is-pressed</code> 就會一直留著，所以在 <code>blur</code> 視窗失去焦點時也重設一次。'
        }
      },
      {
        id: 'press-ripple-intro',
        type: 'paragraph',
        data: {
          text: '放開時呼叫的 <code>ripple()</code>，會在外圈的位置留下一圈擴散的波紋：'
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
          text: '波紋每次點擊都<b>建立一個新元素</b>，而非重複使用同一個：如此，當快速連點時，上個波紋還在擴散，新的又出現，兩個要能同時存在。波紋同樣分成兩層：元素本身用 <code>transform</code> 定位到外圈的位置，擴散動畫寫在 <code>::after</code> 上，用 CSS <code>@keyframes</code> 從 0.6 倍放大到 2.2 倍並淡出。偽元素的動畫結束時，<code>animationend</code> 事件會派發到元素本身，在這時移除，DOM 裡就不會越積越多。'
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
          text: '在輸入框裡，使用者需要精準看到文字輸入的位置，自訂的圓點反而體驗感降低，所以在 <code>is-text</code> 狀態時讓自訂游標淡出。CSS 這邊有兩個需要補充的細節：'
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
            '<b>連結和按鈕要另外隱藏</b>：瀏覽器內建樣式替連結設定了 <code>cursor: pointer</code>，只設定於 <code>body</code> 的話，移到連結上原生的手指游標還是會出現。',
            '<b>輸入框要明確寫回 <code>cursor: text</code></b>：<code>cursor</code> 屬性會繼承，既然 <code>body</code> 設成 <code>none</code> 後，輸入框也跟著繼承成 <code>none</code>，自訂游標淡出後就什麼都看不到了。'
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
        id: 'next',
        type: 'paragraph',
        data: {
          text: '以上就是游標可以補充的常見互動狀態。有機會的話，下一篇<a href="/articles/custom-cursor-advanced">進階篇</a>來討論實際放上網站時才會遇到的問題：不同螢幕更新率的手感、效能（包含本站實際踩過的坑）、用 <code>mix-blend-mode</code> 做反色效果、跟著捲動旋轉的進度環，以及 iframe、元素消失等常見陷阱。'
        }
      }
    ]
  }
}

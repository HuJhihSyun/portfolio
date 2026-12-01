import type { Post } from './types'

/**
 * 解碼文字效果系列（1/2）：基礎篇。
 * 讀者：具備基本 HTML / CSS / JavaScript（DOM 操作、函式、陣列）的前端初學者，第一次自己做動畫效果。
 * 只用原生 HTML / CSS / JavaScript，三段程式碼貼進 CodePen 就能執行；說明著重原理與寫法背後的原因，不解釋基礎語法。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

// ── 完整範例（文章最上方的成果與最後的完整程式碼共用）──
export const BASIC_HTML = `<h1 id="title" class="title">Hello, World!</h1>
<button id="replay" class="button">再播一次</button>`

export const BASIC_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  background: #0b0b0b;
  color: #ffffff;
  font-family: monospace; /* 等寬字型：亂碼換字時寬度不變 */
}

.title {
  margin: 0;
  font-size: 48px;
}

/* 亂碼中的符號 */
.dud {
  opacity: 0.4;
}

.button {
  padding: 8px 20px;
  border: 1px solid #ffffff;
  background: transparent;
  color: #ffffff;
  cursor: pointer;
}`

export const BASIC_JS = `const title = document.querySelector('#title')
const button = document.querySelector('#replay')
const text = title.textContent

const chars = '!#$%*+-=?@^_~[]{}/'
const DURATION = 20 // 時間表的隨機範圍（影格）

function randomChar() {
  return chars[Math.floor(Math.random() * chars.length)]
}

let animationId = 0

function scramble() {
  cancelAnimationFrame(animationId) // 停掉還沒播完的上一次

  // 1. 為每個字排時間表
  const queue = []
  for (let i = 0; i < text.length; i++) {
    const start = Math.floor(Math.random() * DURATION)
    const end = start + Math.floor(Math.random() * DURATION)
    queue.push({ char: text[i], start: start, end: end })
  }

  // 2. 逐格更新
  let frame = 0

  function update() {
    let html = ''
    let done = 0

    for (const item of queue) {
      if (frame < item.start) {
        html += item.char // 還沒輪到
      } else if (frame < item.end) {
        html += '<span class="dud">' + randomChar() + '</span>' // 亂碼中
      } else {
        html += item.char // 已確定
        done++
      }
    }

    title.innerHTML = html

    if (done < queue.length) {
      frame++
      animationId = requestAnimationFrame(update)
    }
  }

  update()
}

scramble()
button.addEventListener('click', scramble)`

export const textScrambleBasicPost: Post = {
  id: 'post-0001',
  slug: 'text-scramble-basic',
  title: '用 JavaScript 打造解碼文字效果：原理與實作基礎',
  excerpt:
    '在以科技為調性的網站中，有時可見文字先亂碼閃爍、再逐字解碼回原文的效果，這是如何製作？從「每個字一張時間表」的原理出發，說明 requestAnimationFrame、等寬字型等寫法背後的原因。',
  category: 'motion',
  tags: ['JavaScript', 'requestAnimationFrame', 'CodePen', 'Animation'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-11-27T10:00:00+08:00',
  updatedAt: '2026-11-30T10:00:00+08:00',
  status: 'published',
  level: 2, // 初階：具基本 HTML / JS 觀念
  series: { key: 'text-scramble', title: '解碼文字效果', part: 1 },
  content: {
    time: 1796005200000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '文字先變成一串亂碼跳動，之後再逐字「解碼」回原本的樣子，此效果常被稱為 <b>Text Scramble</b> 或稱之 <b>Decoder Text</b>。看起來雖複雜，其實僅憑著單純的概念：<b>幫每個字排一張隨機的時間表</b>。雖然現在請 AI 製作挺方便，但問題是很多人並不知道如何為 AI 說明此效果的名稱或執行，因此瞭解原理仍有助於掌握細節與調整方法。'
        }
      },
      {
        id: 'intro-result',
        type: 'codepen',
        data: { title: '完成品：按「再播一次」看看', html: BASIC_HTML, css: BASIC_CSS, js: BASIC_JS, height: 300 }
      },
      {
        id: 'h-principle',
        type: 'header',
        data: { text: '原理：每個字都有自己的時間表', level: 2 }
      },
      {
        id: 'principle-1',
        type: 'paragraph',
        data: {
          text: '動畫是由一格一格的畫面影格組成。這時需為每個字設定兩個時間點：<b>start</b>（第幾格開始亂碼）與 <b>end</b>（第幾格恢復原字）。每一格檢查所有字，依照目前的格數決定它該顯示什麼：'
        }
      },
      {
        id: 'principle-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '<b>還沒輪到</b>（frame &lt; start）：顯示原字',
            '<b>亂碼中</b>（start ≤ frame &lt; end）：顯示隨機符號',
            '<b>已確定</b>（frame ≥ end）：顯示原字，所有字都確定後停止'
          ]
        }
      },
      {
        id: 'principle-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['字元', 'start', 'end', '畫面上的變化'],
            ['H', '3', '15', '第 0～2 格是 H → 第 3～14 格亂碼 → 第 15 格起回到 H'],
            ['e', '8', '12', '亂碼只持續 4 格，很快就確定'],
            ['l', '0', '25', '一開始就亂碼，最後才確定']
          ]
        }
      },
      {
        id: 'principle-2',
        type: 'paragraph',
        data: {
          text: '關鍵在於 start 和 end <b>都是隨機的</b>：如果所有字同時開始、同時結束，看起來只會是整排閃一下；錯開之後，字會此起彼落地跳動、再陸續定格，才會有正在解碼的感覺。'
        }
      },
      {
        id: 'h-markup',
        type: 'header',
        data: { text: '結構與樣式', level: 2 }
      },
      {
        id: 'markup-1',
        type: 'paragraph',
        data: {
          text: '此範例中， HTML 需要準備一個要做效果的標題和重播用的按鈕；而 CSS 裡有兩個地方跟效果有關需留意：<code>font-family: monospace</code> 與 <code>.dud</code>。'
        }
      },
      {
        id: 'markup-html',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: BASIC_HTML }
      },
      {
        id: 'markup-css',
        type: 'code',
        data: { language: 'css', filename: 'CSS', code: BASIC_CSS }
      },
      {
        id: 'markup-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>等寬字型</b>：比例字型裡 <code>i</code> 和 <code>W</code> 寬度差很多，亂碼每一格都在換字，如果沒有設定等寬，整行寬度會跟著伸縮、看起來不斷搖晃。等寬字型讓每個字寬度相同，畫面會較為穩定。',
            '<b>.dud</b>：亂碼符號使用 <code>&lt;span class="dud"&gt;</code> 包裹起來，降低透明度讓「正在解碼」與「已確定」的字區分層次。也可使用其他設定例如顏色或字體樣式來強化差異。'
          ]
        }
      },
      {
        id: 'h-queue',
        type: 'header',
        data: { text: '排時間表', level: 2 }
      },
      {
        id: 'queue-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS',
          code: `const title = document.querySelector('#title')
const text = title.textContent // 原文先存起來，動畫中的 textContent 會含亂碼

const chars = '!#$%*+-=?@^_~[]{}/'
const DURATION = 20 // 時間表的隨機範圍（影格）

function randomChar() {
  return chars[Math.floor(Math.random() * chars.length)]
}

const queue = []
for (let i = 0; i < text.length; i++) {
  const start = Math.floor(Math.random() * DURATION)
  const end = start + Math.floor(Math.random() * DURATION)
  queue.push({ char: text[i], start: start, end: end })
}`
        }
      },
      {
        id: 'queue-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>原文要先存起來</b>：當動畫進行中 <code>textContent</code> 會變成含亂碼的字串，重播時若再讀一次就拿不到原文，所以先定義一個值將原文儲存。',
            '<b>end = start + 隨機值</b>：保證 end 一定在 start 後，各字的亂碼時間介於 0～DURATION 格。',
            '<b>DURATION 決定節奏</b>：以 60fps 計算，20 格約 0.33 秒，整段動畫最長約 0.66 秒。標題進場可以拉長到 30～40，按鈕 hover 適合 12～20。',
            "<b>chars 決定質感</b>：符號越多越雜亂，此處使用亂碼才有解碼的感覺；若換成 <code>'01'</code> 就像二進位，而如果換成片假名則又會是另一種視覺風格。"
          ]
        }
      },
      {
        id: 'queue-prereq',
        type: 'warning',
        data: {
          tone: 'note',
          title: '回傳的結果範例',
          message:
            '<pre><code>queue = [{ char: "H", start: 3, end: 7 }, { char: "e", start: 0, end: 5 }, ...]</code></pre>'
        }
      },
      {
        id: 'h-loop',
        type: 'header',
        data: { text: '用 requestAnimationFrame 逐格更新', level: 2 }
      },
      {
        id: 'loop-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS',
          code: `let frame = 0 // 當前影格數

function update() {
  let html = ''
  let done = 0 // 計算已確定的字數

  for (const item of queue) {
    if (frame < item.start) {
      html += item.char // 還沒輪到
    } else if (frame < item.end) {
      html += '<span class="dud">' + randomChar() + '</span>' // 亂碼中
    } else {
      html += item.char // 已確定
      done++
    }
  }

  title.innerHTML = html

  if (done < queue.length) {
    frame++
    requestAnimationFrame(update) // 下一格畫面再執行一次
  }
}

update()`
        }
      },
      {
        id: 'loop-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>程式邏輯</b>：將時間表送給 update()，每個影格依照時間表決定要顯示原文還是亂碼。',
            '<b>為什麼用 requestAnimationFrame</b>：它會在瀏覽器下一次重繪前執行，跟螢幕更新同步，比 <code>setInterval(update, 16)</code> 更順；分頁切到背景時也會自動暫停，不浪費效能。',
            '<b>為什麼用 innerHTML</b>：此處亂碼要包 <code>&lt;span&gt;</code> 套用樣式，所以不能用 <code>textContent</code>。',
            '<b>停止條件</b>：<code>done</code> 計算已確定的字數，當完成字數等於總字數就不再要求下一格，動畫結束。'
          ]
        }
      },
      {
        id: 'loop-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '以「影格」計時的小缺點',
          message:
            '此處時間單位是影格，所以在 120Hz 的螢幕上動畫會快一倍。如果需要在所有螢幕上一樣快，可以改用 <code>requestAnimationFrame</code> 傳入的時間戳記（毫秒）來判斷進度。這類裝飾性效果通常不太需要那麼精確，保持簡單就好。'
        }
      },
      {
        id: 'h-replay',
        type: 'header',
        data: { text: '重播與中斷', level: 2 }
      },
      {
        id: 'replay-1',
        type: 'paragraph',
        data: {
          text: '把排時間表與 <code>update()</code> 包進 <code>scramble()</code>，就能隨時重播。必須注意的是<b>連續觸發</b>：動畫還沒播放完畢又按一次按鈕，舊的 <code>update()</code> 迴圈還在跑，兩個迴圈會同時改寫標題，畫面就會亂掉。所以每次開始前，先用 <code>cancelAnimationFrame</code> 停掉上一次。不然就是當標題仍在播放時於按鈕上加上 disabled，避免重複觸發。'
        }
      },
      {
        id: 'replay-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS',
          code: `let animationId = 0

function scramble() {
  cancelAnimationFrame(animationId) // 停掉還沒播完的上一次
  // ……排時間表
  // ……update() 裡改成：animationId = requestAnimationFrame(update)
}

scramble()
button.addEventListener('click', scramble)`
        }
      },
      {
        id: 'h-full',
        type: 'header',
        data: { text: '完整程式碼', level: 2 }
      },
      {
        id: 'full-1',
        type: 'paragraph',
        data: {
          text: '三個分頁分別對應 CodePen 的 HTML / CSS / JS 窗格，也可以直接按「在 CodePen 開啟」。'
        }
      },
      {
        id: 'full-pen',
        type: 'codepen',
        data: { title: '完整程式碼', html: BASIC_HTML, css: BASIC_CSS, js: BASIC_JS, height: 300 }
      },
      {
        id: 'h-tweak',
        type: 'header',
        data: { text: '可嘗試調整的部分', level: 2 }
      },
      {
        id: 'tweak-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '把 <code>DURATION</code> 改成 40，感受節奏的差別。',
            "把 <code>chars</code> 換成 <code>'01'</code> 或 <code>'アイウエオカキクケコ'</code>。",
            '把標題換成中文：會發現解碼時整行會晃，因為中文比半形符號寬，先記下來待後續解決。'
          ]
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '下一篇<a href="/articles/text-scramble-advanced">進階篇</a>會把這段程式整理成可重複使用的函式，做出文字輪播、hover 重播、捲動觸發，並處理中文與無障礙。'
        }
      }
    ]
  }
}

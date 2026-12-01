import type { Post } from './types'

/**
 * 自訂滑鼠游標系列（1/3）：基礎篇。
 * 讀者：具備基本 HTML / CSS / JavaScript（DOM 操作、事件、函式）的前端初學者，想開始做互動特效。
 * 只用原生 HTML / CSS / JavaScript，三段程式碼貼進 CodePen 就能執行；說明著重原理與寫法背後的原因，不解釋基礎語法。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

export const CURSOR_BASIC_HTML = `<div class="cursor-dot"></div>
<div class="cursor-ring"></div>

<main class="stage">
  <h1>Move your mouse</h1>
  <p>圓點緊跟游標，外圈慢半拍跟上</p>
</main>`

export const CURSOR_BASIC_CSS = `body {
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
  gap: 8px;
}

.stage h1 {
  margin: 0;
  font-size: 40px;
}

.stage p {
  margin: 0;
  opacity: 0.6;
}

/* 只在「有滑鼠」的裝置隱藏原生游標 */
@media (hover: hover) and (pointer: fine) {
  body {
    cursor: none;
  }
}

/* 共同設定：固定在視窗左上角，位置全部交給 transform */
.cursor-dot,
.cursor-ring {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  border-radius: 50%;
  pointer-events: none; /* 不擋住底下元素的滑鼠事件 */
  opacity: 0; /* 滑鼠還沒進來前先藏起來 */
  transition: opacity 0.3s;
}

/* 用負的 margin 把圓心對準座標，transform 只負責位移 */
.cursor-dot {
  width: 6px;
  height: 6px;
  margin: -3px 0 0 -3px;
  background: #ffffff;
}

.cursor-ring {
  width: 36px;
  height: 36px;
  margin: -18px 0 0 -18px;
  border: 1px solid rgba(255, 255, 255, 0.6);
}

body.cursor-visible .cursor-dot,
body.cursor-visible .cursor-ring {
  opacity: 1;
}

/* 觸控裝置沒有游標可跟，直接不顯示 */
@media (hover: none), (pointer: coarse) {
  .cursor-dot,
  .cursor-ring {
    display: none;
  }
}`

export const CURSOR_BASIC_JS = `const dot = document.querySelector('.cursor-dot')
const ring = document.querySelector('.cursor-ring')

// 滑鼠的位置（目標）與外圈目前的位置
const mouse = { x: innerWidth / 2, y: innerHeight / 2 }
const ringPos = { x: mouse.x, y: mouse.y }
const EASE = 0.15 // 每一格追上「剩餘距離」的比例：越小越慢、越有拖曳感

window.addEventListener('pointermove', function (e) {
  if (e.pointerType !== 'mouse') return // 觸控、手寫筆不處理

  mouse.x = e.clientX
  mouse.y = e.clientY

  // 圓點：直接移到滑鼠的位置
  dot.style.transform = 'translate(' + mouse.x + 'px, ' + mouse.y + 'px)'
  document.body.classList.add('cursor-visible')
})

// 滑鼠離開視窗時隱藏
document.documentElement.addEventListener('pointerleave', function () {
  document.body.classList.remove('cursor-visible')
})

// 外圈：每一格往滑鼠移動「剩餘距離 × EASE」
function render() {
  ringPos.x += (mouse.x - ringPos.x) * EASE
  ringPos.y += (mouse.y - ringPos.y) * EASE
  ring.style.transform = 'translate(' + ringPos.x + 'px, ' + ringPos.y + 'px)'

  requestAnimationFrame(render)
}

render()`

export const customCursorBasicPost: Post = {
  id: 'post-0003',
  slug: 'custom-cursor-basic',
  title: '自製滑鼠游標基礎篇：讓元素跟著滑鼠移動',
  excerpt:
    '許多互動網站會把游標替換成自己製作的特殊造型，還帶著慢半拍的拖曳感，畢竟滑鼠在互動方面就是最易見且效果最直接的地方。今天討論從隱藏原生游標、用 transform 跟隨座標，以及用線性插值做出外圈的延遲，說明每個寫法背後的原因。',
  category: 'motion',
  tags: ['JavaScript', 'CSS', 'requestAnimationFrame', 'Animation'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2026-12-01T14:00:00+08:00',
  status: 'published',
  level: 2, // 初階：具基本 HTML / CSS / JS 觀念
  series: { key: 'custom-cursor', title: '自訂滑鼠游標', part: 1 },
  content: {
    time: 1796018400000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '不少互動網站裡，滑鼠游標會換成小圓點，外面再套一圈慢半拍跟隨的圓環；移到按鈕上時圓環放大、點下去時縮放。這類效果通常稱之 <b>Custom Cursor</b> 自訂游標。其樣式雖千變萬化，但基本上都是同套做法：<b>把原生游標藏起來後，用一個元素代替它，並在滑鼠移動時更新該元素的位置</b>。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '本系列預計分成三篇：基礎篇先讓游標動起來，<a href="/articles/custom-cursor-states">互動狀態篇</a>處理 hover 與點擊的變化，<a href="/articles/custom-cursor-advanced">進階篇</a>則談效能、反色效果與實作時容易踩到的坑。先看看這篇的範例：'
        }
      },
      {
        id: 'intro-result',
        type: 'codepen',
        data: {
          title: '完成品：請在畫面上移動滑鼠',
          html: CURSOR_BASIC_HTML,
          css: CURSOR_BASIC_CSS,
          js: CURSOR_BASIC_JS,
          height: 320
        }
      },
      {
        id: 'h-principle',
        type: 'header',
        data: { text: '原理：隱藏、更換、移動', level: 2 }
      },
      {
        id: 'principle-1',
        type: 'paragraph',
        data: { text: '自訂游標拆開來正是這三件事，後面每一段都是在處理其中一件的細節：' }
      },
      {
        id: 'principle-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['步驟', '做法', '應注意事項'],
            ['隱藏原生游標', 'CSS <code>cursor: none</code>', '僅需在有滑鼠的裝置隱藏'],
            ['準備代替之元素', '<code>position: fixed</code> 的圓點與圓環', '不能擋住底下元素的點擊'],
            [
              '跟隨滑鼠移動',
              '監聽 <code>pointermove</code>，更新 <code>transform</code>',
              '使用 transform 而非 top / left'
            ]
          ]
        }
      },
      {
        id: 'h-style',
        type: 'header',
        data: { text: '結構與樣式', level: 2 }
      },
      {
        id: 'style-1',
        type: 'paragraph',
        data: {
          text: 'HTML 需要 2 個單純設定樣式之 <code>div</code>：圓點 <code>.cursor-dot</code> 與外圈 <code>.cursor-ring</code>。放在 <code>body</code> 最外層，不要包在會捲動或含 <code>transform</code> 的容器裡，否則 <code>position: fixed</code> 會改成相對此容器進行定位，位置就對不上。CSS 裡的三個關鍵設定：'
        }
      },
      {
        id: 'style-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b><code>top: 0; left: 0</code> 固定在左上角</b>：元素的原點預設是視窗左上角，而後透過 <code>translate(x, y)</code> 位移至滑鼠座標，兩者使用相同座標系統。',
            '<b><code>pointer-events: none</code></b>：由於游標元素永遠疊在滑鼠正下方，若沒有這行設定，點擊都會落在游標元素上，底下的按鈕與連結全部被擋住。',
            '<b>使用負的 <code>margin</code> 對準圓心</b>：<code>translate</code> 移動的是元素左上角，舉例寬 36px 的圓環要往左上各退 18px，圓心才剛好在滑鼠的位置。這件事交由 <code>margin</code>，<code>transform</code> 只調整位移。'
          ]
        }
      },
      {
        id: 'style-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '亦可使用 translate(-50%, -50%) 對準圓心',
          message:
            '寫成 <code>translate(x, y) translate(-50%, -50%)</code> 同樣能讓圓心對準滑鼠，而且元素尺寸改變也不用跟著改 margin。缺點是每次更新都要把兩段一起寫進 <code>transform</code>，之後若再加上 <code>scale</code> 也會複雜。本篇用 margin，好讓 JS 裡的 transform 保持單純。'
        }
      },
      {
        id: 'style-2',
        type: 'paragraph',
        data: {
          text: '隱藏原生游標的 <code>cursor: none</code> 包在 <code>@media (hover: hover) and (pointer: fine)</code> 裡。這個媒體涵蓋的意思是「主要輸入裝置可以懸停，而且定位精準」，也就是滑鼠或觸控板。手機與平板沒有游標，如果一律隱藏，自訂游標又不會跟著手指移動，畫面上就會留下停在原地的圓點，所以在 <code>(hover: none), (pointer: coarse)</code> 時直接 <code>display: none</code>。'
        }
      },
      {
        id: 'style-media',
        type: 'paragraph',
        data: {
          text: '<code>@media</code> 除了常見的螢幕寬度節點設定，也能查詢使用者是用何種裝置進行操作。<code>hover</code> 與 <code>pointer</code> 就是描述<b>主要輸入裝置</b>的兩個媒體特性：'
        }
      },
      {
        id: 'style-media-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['媒體特性', '值', '意思', '常見裝置'],
            ['<code>hover</code>', '<code>hover</code>', '可以讓指標懸停在元素上', '滑鼠、觸控板'],
            ['<code>hover</code>', '<code>none</code>', '無法懸停，手指碰到就是點擊', '手機、平板'],
            ['<code>pointer</code>', '<code>fine</code>', '定位精準，可以點到很小的目標', '滑鼠、觸控板、手寫筆'],
            ['<code>pointer</code>', '<code>coarse</code>', '定位粗略，手指面積大', '手機、平板的觸控螢幕'],
            ['<code>pointer</code>', '<code>none</code>', '沒有指標裝置', '只用鍵盤或遙控器操作的環境']
          ]
        }
      },
      {
        id: 'style-media-2',
        type: 'paragraph',
        data: {
          text: '用 <code>and</code> 將兩條件串連起來，<code>(hover: hover) and (pointer: fine)</code> 表示可以懸停、而且定位精準，等於表達使用者是否用滑鼠或觸控板。反之 <code>(hover: none), (pointer: coarse)</code> 中間是逗號代表「或」：凡其中一項成立即符合，用來判斷觸控裝置。和用螢幕寬度判斷相比，這種寫法不會誤判，因為寬螢幕的平板仍然是觸控，窄視窗的桌機仍然有滑鼠。'
        }
      },
      {
        id: 'style-media-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '筆電有觸控螢幕怎麼辦？',
          message:
            '<code>hover</code> 與 <code>pointer</code> 只看主要輸入裝置，觸控筆電通常回報為滑鼠（<code>fine</code>），所以會顯示自訂游標；使用者改用手指點螢幕時，JS 裡的 <code>pointerType</code> 判斷會略過觸控，游標不會亂跳。'
        }
      },
      {
        id: 'h-follow',
        type: 'header',
        data: { text: '跟著滑鼠移動', level: 2 }
      },
      {
        id: 'follow-code',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：圓點直接跟隨滑鼠',
          code: `window.addEventListener('pointermove', function (e) {
  if (e.pointerType !== 'mouse') return

  mouse.x = e.clientX
  mouse.y = e.clientY
  dot.style.transform = 'translate(' + mouse.x + 'px, ' + mouse.y + 'px)'
})`
        }
      },
      {
        id: 'follow-1',
        type: 'paragraph',
        data: {
          text: '<code>clientX</code> / <code>clientY</code> 即滑鼠相對於<b>視窗</b>的座標，和 <code>position: fixed</code> 使用同一套座標，頁面捲動不受影響（若用 <code>pageX</code> 則會把捲動距離算進去，位置會偏差）。此處需監聽的是 <code>pointermove</code> 而非 <code>mousemove</code>：兩者用法相同，但 Pointer Events 多了 <code>pointerType</code>，可以分辨當下移動來自滑鼠、觸控還是手寫筆，只讓滑鼠驅動游標。'
        }
      },
      {
        id: 'follow-coords',
        type: 'paragraph',
        data: { text: '滑鼠事件提供好幾組座標，差別在於「從哪裡開始算」，選錯了游標就會對不準：' }
      },
      {
        id: 'follow-coords-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['屬性', '從哪裡開始算', '頁面捲動時', '適合用在'],
            [
              '<code>clientX</code>/<code>Y</code>',
              '瀏覽器視窗左上',
              '不變',
              '<code>position: fixed</code> 的元素，如自訂游標'
            ],
            [
              '<code>pageX</code>/<code>Y</code>',
              '整份文件左上',
              '含捲動距離',
              '<code>position: absolute</code> 放在文件內的元素'
            ],
            ['<code>offsetX</code>/<code>Y</code>', '觸發事件元素左上', '不變', '單一元素內的位置，例如圖片上點了哪裡'],
            ['<code>screenX</code>/<code>Y</code>', '整個螢幕左上', '不變', '網頁特效很少用到']
          ]
        }
      },
      {
        id: 'follow-coords-2',
        type: 'paragraph',
        data: {
          text: '舉例來說，頁面往下捲了 500px，滑鼠停在視窗正中央（高 800px 的視窗）：<code>clientY</code> 是 400，<code>pageY</code> 則是 900。自訂游標用 <code>position: fixed</code> 固定在視窗上，若拿 <code>pageY</code> 去定位，就會往下偏 500px。<code>offsetX</code> 也不適合，因為它會隨著滑鼠底下的元素換來換去，每經過一個元素，基準點就跟著變。'
        }
      },
      {
        id: 'follow-2',
        type: 'paragraph',
        data: {
          text: '更新位置時是透過 <code>transform</code>，而不是改動 <code>top</code> / <code>left</code>。差別在於瀏覽器要做多少事：'
        }
      },
      {
        id: 'follow-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['寫法', '瀏覽器要做的事', '是否適合每秒更新 60 次以上'],
            ['<code>left</code> / <code>top</code>', '重新計算版面（layout）→ 重繪 → 合成', '不適合，元素多時容易卡頓'],
            ['<code>transform</code>', '只做合成（composite），通常交給 GPU', '較適合，動畫使用時較佳']
          ]
        }
      },
      {
        id: 'follow-3',
        type: 'paragraph',
        data: {
          text: '游標每秒可能更新上百次，若每次都觸發版面計算，就算僅僅一個小圓點，也可能讓整頁動畫不順。<b>會頻繁變動的位置與縮放，建議使用 <code>transform</code></b>。'
        }
      },
      {
        id: 'h-lerp',
        type: 'header',
        data: { text: '慢半拍的外圈：線性插值', level: 2 }
      },
      {
        id: 'lerp-1',
        type: 'paragraph',
        data: {
          text: '圓點直接移動至滑鼠位置，外圈則是每次只追上剩下距離的一部分。此技巧稱為<b>線性插值</b>（Linear Interpolation，或簡稱 lerp），公式不多但卻能讓效果如同視差般更有層次而自然。'
        }
      },
      {
        id: 'lerp-code',
        type: 'code',
        data: {
          language: 'js',
          filename: '線性插值',
          code: `// 目前位置 += (目標位置 - 目前位置) × 比例
ringPos.x += (mouse.x - ringPos.x) * EASE`
        }
      },
      {
        id: 'lerp-2',
        type: 'paragraph',
        data: {
          text: '假設滑鼠突然往右移動 100px、<code>EASE</code> 為 0.15，外圈每一格的位置會是這樣：'
        }
      },
      {
        id: 'lerp-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['影格', '剩餘距離', '這一格移動', '外圈位置'],
            ['1', '100', '15', '15'],
            ['2', '85', '12.75', '27.75'],
            ['3', '72.25', '10.84', '38.59'],
            ['10', '約 23', '約 3.5', '約 80'],
            ['20', '約 4', '約 0.6', '約 96']
          ]
        }
      },
      {
        id: 'lerp-3',
        type: 'paragraph',
        data: {
          text: '距離遠時移動快，越接近目標越慢，形成自然的減速停下效果，視覺而言彷彿外圈被圓點拖著走。<code>EASE</code> 越小，拖曳感越明顯；設成 1 等同直接跳到目標，和圓點完全重疊。'
        }
      },
      {
        id: 'lerp-4',
        type: 'paragraph',
        data: {
          text: '需注意的是，外圈的更新<b>不能寫在 <code>pointermove</code> 裡</b>。這樣的話當滑鼠停下來時就不會再觸發 <code>pointermove</code>，外圈就停在半路、追不上圓點。因此這裡另外用 <code>requestAnimationFrame</code> 跑一個持續的迴圈：滑鼠事件只負責記錄目標位置，迴圈每格都讓外圈往目標靠近。'
        }
      },
      {
        id: 'lerp-code-2',
        type: 'code',
        data: {
          language: 'js',
          filename: 'JS：外圈的更新迴圈',
          code: `function render() {
  ringPos.x += (mouse.x - ringPos.x) * EASE
  ringPos.y += (mouse.y - ringPos.y) * EASE
  ring.style.transform = 'translate(' + ringPos.x + 'px, ' + ringPos.y + 'px)'

  requestAnimationFrame(render)
}

render()`
        }
      },
      {
        id: 'lerp-note',
        type: 'warning',
        data: {
          tone: 'note',
          title: '在高更新率螢幕上，外圈會跟得比較快',
          message:
            '<code>requestAnimationFrame</code> 的呼叫頻率比照螢幕更新率：60Hz 螢幕每秒 60 次、120Hz 螢幕每秒 120 次。每格都移動剩餘距離 × 0.15，120Hz 螢幕上的外圈會追得比較快，一般情況影響不大。'
        }
      },
      {
        id: 'h-visible',
        type: 'header',
        data: { text: '顯示與隱藏的時機', level: 2 }
      },
      {
        id: 'visible-1',
        type: 'paragraph',
        data: {
          text: '頁面剛載入時，JS 還不知道滑鼠在哪裡，若一開始就顯示，圓點會出現在預設位置左上角，等滑鼠一動又瞬間跳過去。所以兩個元素預設 <code>opacity: 0</code>，<b>首次收到 <code>pointermove</code> 時才加上 <code>.cursor-visible</code> 顯示</b>。外圈的初始位置設定畫面中央，避免顯示的瞬間從左上角一路滑過來。'
        }
      },
      {
        id: 'visible-2',
        type: 'paragraph',
        data: {
          text: '滑鼠移出瀏覽器視窗時，原生游標會消失，但自訂游標則會停在最後的位置。監聽 <code>document.documentElement</code> 的 <code>pointerleave</code>，在離開時拿掉 <code>.cursor-visible</code>，滑鼠回來後的第一個 <code>pointermove</code> 再把它加回去。用 class 切換、交給 CSS 的 <code>transition</code> 處理淡入淡出，JS 不用處理動畫。'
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
        data: { text: '三個分頁的程式碼分別貼進 CodePen 的 HTML、CSS、JS 窗格就能執行：' }
      },
      {
        id: 'full-pen',
        type: 'codepen',
        data: {
          title: '自訂游標：圓點＋延遲外圈',
          html: CURSOR_BASIC_HTML,
          css: CURSOR_BASIC_CSS,
          js: CURSOR_BASIC_JS,
          height: 320
        }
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
            '把 <code>EASE</code> 改成 0.05 和 0.4，比較拖曳感的差別。',
            '讓圓點也套用線性插值，但比例比外圈大（例如 0.5），兩者會形成前後層次。',
            '把外圈改成方形（拿掉 <code>border-radius</code>），或加上 <code>mix-blend-mode: difference</code>，看看經過白色文字時的變化。',
            '在按鈕上移動時，外圈還是一樣大：下一篇就來處理 hover 與點擊的狀態。'
          ]
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '下一篇<a href="/articles/custom-cursor-states">互動狀態篇</a>會讓游標「認得」滑鼠底下的元素：移到按鈕上放大、在連結上顯示文字標籤、點擊時縮放並留下波紋，輸入框則恢復成原生的文字游標。'
        }
      }
    ]
  }
}

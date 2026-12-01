interface ScrambleOptions {
  // 用來當作亂碼的符號集合
  chars?: string
  // 整體演出的影格數基準（數字越大解碼越慢）
  duration?: number
}

interface Queue {
  from: string // 原本的字元
  to: string // 確定後的字元
  start: number // 開始亂碼的影格
  end: number // 確定的影格
  char: string // 目前顯示中的隨機字元
}

// output 以 v-html 顯示：每個字元都先跳脫，傳入的文字（包含外部資料，例如 Behance 作品標題）不會被當成 HTML
const ESCAPES: Record<string, string> = { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = (text: string) => text.replace(/[<>&"']/g, (c) => ESCAPES[c]!)

/**
 * 文字亂數（Decode/解碼）效果
 * Text Scramble / Decode / Decrypt text effect / Glitch decode
 * 先讓文字變成隨機符號跳動閃爍，再由左至右逐字確定成原本的文字。
 * output 是已跳脫的 HTML 字串（亂碼字元包在 span.scramble-dud 裡），請以 v-html 綁定；傳入的文字一律當成純文字。
 */
export function useTextScramble(options: ScrambleOptions = {}) {
  const chars = options.chars ?? '!<>-_\\/[]{}—=+*^?#________'
  const duration = options.duration ?? 40

  // 要顯示在畫面上的字串（已跳脫的 HTML，用它以 v-html 綁定到 template）
  const output = ref('')
  // 目前（或即將）顯示的純文字：下一次 setText 從這裡開始轉換
  let current = ''

  let frame = 0
  let frameId = 0
  let queue: Queue[] = []
  let resolvePromise: (() => void) | null = null

  const randomChar = () => chars[Math.floor(Math.random() * chars.length)] ?? ''

  function update() {
    let complete = 0
    let html = ''

    for (const item of queue) {
      if (frame >= item.end) {
        // 已確定：顯示原本的字元
        complete++
        html += escapeHtml(item.to)
      } else if (frame >= item.start) {
        // 亂碼中：以一定機率替換隨機符號，製造閃爍跳動感
        if (!item.char || Math.random() < 0.28) {
          item.char = randomChar()
        }
        html += `<span class="scramble-dud">${escapeHtml(item.char)}</span>`
      } else {
        // 還沒輪到
        html += escapeHtml(item.from)
      }
    }

    output.value = html

    if (complete === queue.length) {
      // 全部字元皆已確定 → 結束
      resolvePromise?.()
      resolvePromise = null
      return
    }

    frame++
    frameId = requestAnimationFrame(update)
  }

  /** 以亂數解碼方式顯示指定文字。回傳一個在完成時 resolve 的 Promise。 */
  function setText(newText: string) {
    const oldText = current
    current = newText
    const length = Math.max(oldText.length, newText.length)

    queue = []
    for (let i = 0; i < length; i++) {
      const from = oldText[i] ?? ''
      const to = newText[i] ?? ''
      const start = Math.floor(Math.random() * duration)
      const end = start + Math.floor(Math.random() * duration)
      queue.push({ from, to, start, end, char: '' })
    }

    cancelAnimationFrame(frameId)
    frame = 0
    const promise = new Promise<void>((resolve) => (resolvePromise = resolve))
    update()
    return promise
  }

  /** 不播放解碼動畫，直接顯示指定文字（例如初始狀態、伺服器端渲染） */
  function show(text: string) {
    if (frameId) cancelAnimationFrame(frameId) // 伺服器端渲染也會呼叫（沒有 cancelAnimationFrame），只在動畫進行中才取消
    queue = []
    current = text
    output.value = escapeHtml(text)
    resolvePromise?.()
    resolvePromise = null
  }

  // 元件卸載時做清理
  onBeforeUnmount(() => cancelAnimationFrame(frameId))

  return { output, setText, show }
}

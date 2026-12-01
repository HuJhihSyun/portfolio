<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

  /**
   * ErrorLog：錯誤頁 TextRing 底下的小灰字「讀取失敗」日誌。
   * 三行字：請求路徑、狀態碼、讀取進度。讀取進度會跑到一半卡住 → 顯示連線錯誤 → 重試，無限循環。
   * 每個字元是固定寬度的 inline-block，隨機替換成雜訊字元並上下跳動（訊號不穩的感覺），
   * 讀取失敗的瞬間雜訊變多。進度（0~1）以 progress 事件送出，供 Panel 右側進度條同步。
   * 偏好減少動態效果時：不跳動、不循環，停在失敗畫面。整段為裝飾（aria-hidden），錯誤訊息另由頁面提供給螢幕閱讀器。
   */
  const props = defineProps<{ path: string; code: number; reason: string }>()
  const emit = defineEmits<{ progress: [value: number] }>()

  type Glyph = { c: string; y: number; noise: boolean }

  const NOISE = '#%&$@!?/\\<>_=+*01'
  const BAR = 12 // 進度條格數
  const TICK = 80 // 更新頻率（ms）

  const lines = ref<Glyph[][]>([])

  // 狀態機：load（進度上升）→ stall（卡住閃爍）→ fail（顯示錯誤）→ 重試
  let phase: 'load' | 'stall' | 'fail' = 'load'
  let percent = 0
  let stallAt = 0
  let phaseUntil = 0
  let retry = 1
  let timer: ReturnType<typeof setInterval> | undefined

  const pad = (n: number, size: number) => String(n).padStart(size, '0')
  const shortPath = (p: string) => (p.length > 30 ? `${p.slice(0, 29)}…` : p)

  const progressLine = () => {
    if (phase === 'fail') return `ERR_CONNECTION_LOST · RETRY ${pad(retry, 2)}`
    const filled = Math.round((percent / 100) * BAR)
    return `LOADING [${'■'.repeat(filled)}${'·'.repeat(BAR - filled)}] ${pad(Math.round(percent), 3)}%`
  }

  const texts = () => [`> GET ${shortPath(props.path)}`, `STATUS ${props.code} · ${props.reason}`, progressLine()]

  // 依目前的雜訊強度把每行文字轉成字元陣列；空白不加雜訊，避免字與字黏在一起
  const render = (chance: number) => {
    lines.value = texts().map((text) =>
      Array.from(text, (c) => {
        const noise = c !== ' ' && Math.random() < chance
        return {
          c: noise ? NOISE[Math.floor(Math.random() * NOISE.length)]! : c,
          y: noise || Math.random() < chance * 0.6 ? Math.round((Math.random() - 0.5) * 6) : 0,
          noise
        }
      })
    )
  }

  const startLoad = (now: number) => {
    phase = 'load'
    percent = 0
    stallAt = 48 + Math.random() * 40 // 每次卡在不同的位置
    phaseUntil = now
  }

  const step = () => {
    const now = performance.now()
    let chance = 0.03

    if (phase === 'load') {
      percent = Math.min(stallAt, percent + Math.random() * 6)
      if (percent >= stallAt) {
        phase = 'stall'
        phaseUntil = now + 900
      }
    } else if (phase === 'stall') {
      chance = 0.08 // 卡住時雜訊漸多
      if (now >= phaseUntil) {
        phase = 'fail'
        phaseUntil = now + 1500
      }
    } else {
      // 剛失敗的前 300ms 雜訊最強，之後回落
      chance = phaseUntil - now > 1200 ? 0.35 : 0.1
      if (now >= phaseUntil) {
        retry = (retry % 99) + 1
        startLoad(now)
      }
    }

    emit('progress', phase === 'fail' ? 0 : percent / 100)
    render(chance)
  }

  // 路徑或狀態碼改變時重畫（例如在錯誤頁內換到另一個不存在的網址）
  watch(
    () => [props.path, props.code, props.reason],
    () => render(0)
  )

  render(0) // 伺服器端先輸出乾淨的文字

  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      phase = 'fail'
      render(0)
      return
    }
    startLoad(performance.now())
    timer = setInterval(step, TICK)
  })

  onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="error-log" aria-hidden="true">
    <p v-for="(line, i) in lines" :key="i" class="log-line">
      <span
        v-for="(g, j) in line"
        :key="j"
        class="log-char"
        :class="{ 'is-noise': g.noise }"
        :style="g.y ? { transform: `translateY(${g.y}px)` } : undefined"
        >{{ g.c === ' ' ? ' ' : g.c }}</span
      >
    </p>
  </div>
</template>

<style lang="scss" scoped>
  .error-log {
    font-size: 11px;
    line-height: 1.9;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--panel-fg, #fff);
    opacity: 0.45;
    text-align: center;
    white-space: nowrap;

    @media (min-width: 768px) {
      font-size: 12px;
    }
  }

  /* 每個字元固定寬度：替換成雜訊字元時整行不會左右晃動 */
  .log-char {
    display: inline-block;
    width: 0.66em;
    text-align: center;

    &.is-noise {
      opacity: 0.6;
    }
  }
</style>

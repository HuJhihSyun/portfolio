<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import type { NuxtError } from '#app'
  import { SITE } from '#shared/site'

  /**
   * 錯誤頁（404 與其他錯誤共用；Nuxt 遇到找不到的網址或 createError({ fatal: true }) 時顯示，不套用 layout）。
   * 外框沿用 PanelShell（深色主題），中間以首頁的立體環狀文字 TextRing 顯示「404 Not Found」，
   * 底下的 ErrorLog 是跳動的小灰字讀取日誌（讀到一半卡住 → 連線錯誤 → 重試），右側直欄進度條與它同步。
   * 離開錯誤頁一律用 clearError({ redirect })：清掉錯誤狀態再換頁，回到一般頁面時會重新套用 layout。
   */
  // 伺服器端渲染的錯誤會多帶 url（發生錯誤的完整網址），NuxtError 型別沒有列出，這裡補上
  const props = defineProps<{ error: NuxtError & { url?: string } }>()

  const route = useRoute()
  const code = computed(() => props.error?.statusCode ?? 500)
  const isNotFound = computed(() => code.value === 404)

  // 請求的路徑：優先用錯誤資料裡的 path（站內換頁被 validate 擋下時，網址列仍停在上一頁），其次為錯誤的網址
  const requestPath = computed(() => {
    const data = props.error?.data as { path?: string } | undefined
    if (data?.path) return data.path
    if (props.error?.url) {
      try {
        return new URL(props.error.url, 'http://localhost').pathname
      } catch {
        // 網址格式不正確時改用目前路由
      }
    }
    return route.path
  })

  const ringText = computed(() => (isNotFound.value ? '404 Not Found' : `${code.value} Error`))
  // 狀態說明：取錯誤訊息冒號前的文字轉成 ERR 常數格式（例：Article not found → ARTICLE_NOT_FOUND）
  const reason = computed(() => {
    const fromMessage = (props.error?.statusMessage ?? '')
      .split(':')[0]!
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
    return fromMessage || (isNotFound.value ? 'PAGE_NOT_FOUND' : 'INTERNAL_ERROR')
  })
  // 給螢幕閱讀器的文字（畫面上的環狀文字與日誌都是裝飾）
  const heading = computed(() => (isNotFound.value ? '找不到這個頁面（404）' : `頁面發生錯誤（${code.value}）`))
  const description = computed(() =>
    isNotFound.value ? '網址可能有誤，或這個頁面已經移除。' : '伺服器暫時無法處理這個請求，請稍後再試。'
  )

  useHead({
    title: computed(() => `${ringText.value}｜${SITE.siteName}`),
    meta: [{ name: 'robots', content: 'noindex' }]
  })

  // 深色主題（同 Articles / Gallery）
  const panelTheme = {
    '--panel-fg': '#fff',
    '--panel-bg': '#0b0b0b',
    '--panel-line': 'rgb(255 255 255 / 0.28)'
  }
  const TABS: { label: string; key: string }[] = [
    { label: 'Home', key: '/' },
    { label: 'Articles', key: '/articles' },
    { label: 'Gallery', key: '/gallery' }
  ]

  const go = (to: string) => clearError({ redirect: to })

  const shell = ref<{ setProgress: (progress: number) => void } | null>(null)
  const ring = ref<{ play: () => void } | null>(null)
  const entered = ref(false)

  onMounted(() => {
    entered.value = true
    ring.value?.play()
  })
</script>

<template>
  <div class="w-full">
    <!-- 頁面深色底 -->
    <div class="fixed inset-0 z-0 bg-[#0b0b0b]" aria-hidden="true"></div>
    <div class="relative z-10 w-full p-3 md:p-6" :style="panelTheme">
      <PanelShell ref="shell" :items="TABS" @navigate="go">
        <main class="err relative h-full min-w-0 flex-1 overflow-hidden" :class="{ 'is-entered': entered }">
          <h1 class="sr-only">{{ heading }}</h1>
          <p class="sr-only">{{ description }}</p>

          <!-- 左上 HUD：錯誤代碼與閃爍的警示點 -->
          <div class="err-hud err-in absolute left-4 top-4 md:left-6 md:top-5" aria-hidden="true">
            <span class="hud-dot"></span>
            <span>System error</span>
            <span class="hud-rule"></span>
            <span class="tabular-nums">E-{{ code }}</span>
          </div>

          <div class="flex h-full flex-col items-center justify-center px-4 pb-6">
            <!-- 立體環狀文字（同首頁 Works 右側的 Start a conversation）：hover 加速，點擊回首頁 -->
            <div class="err-ring err-in w-[min(100%,760px)]">
              <AtomsTextRing ref="ring" :text="ringText" :repeat="2" label="回到首頁" @click="go('/')" />
            </div>

            <ErrorLog
              class="err-in -mt-3 md:-mt-8"
              :path="requestPath"
              :code="code"
              :reason="reason"
              @progress="(p) => shell?.setProgress(p)"
            />

            <div class="err-actions err-in mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" class="err-btn is-primary clip-br-bevel" @click="go('/')">← Back to home</button>
              <button type="button" class="err-btn" @click="go('/articles')">Read articles</button>
            </div>
          </div>
        </main>
      </PanelShell>
    </div>
    <!-- 錯誤頁不套用 layout，自訂游標要在這裡另外放 -->
    <AppCursor />
  </div>
</template>

<style lang="scss" scoped>
  .err {
    color: var(--panel-fg);
  }

  /* 進場：環狀文字 → 日誌 → 按鈕依序淡入上移 */
  .err-in {
    opacity: 0;
    translate: 0 12px;
    transition:
      opacity 0.8s ease,
      translate 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .is-entered .err-in {
    opacity: 1;
    translate: 0 0;
  }
  .is-entered .err-hud {
    transition-delay: 0.1s;
  }
  .is-entered .err-ring {
    transition-delay: 0.2s;
  }
  .is-entered .error-log {
    transition-delay: 0.5s;
  }
  .is-entered .err-actions {
    transition-delay: 0.7s;
  }

  .err-hud {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    opacity: 0.7;

    @media (min-width: 768px) {
      font-size: 11px;
    }
  }

  .hud-dot {
    width: 6px;
    height: 6px;
    background: currentColor;
    animation: hud-blink 1s steps(1) infinite;
  }

  .hud-rule {
    width: 24px;
    height: 1px;
    background: currentColor;
    opacity: 0.5;
  }

  @keyframes hud-blink {
    50% {
      opacity: 0;
    }
  }

  /* 按鈕：主要按鈕反白（同 Panel 品牌標籤的切角），次要按鈕為細框 */
  .err-btn {
    font-size: 12px;
    letter-spacing: 0.06em;
    padding: 10px 20px;
    border: 0.5px solid var(--panel-line);
    cursor: pointer;
    transition:
      background-color 0.3s ease,
      color 0.3s ease;

    &.is-primary {
      background: var(--panel-fg);
      color: var(--panel-bg);
      border-color: var(--panel-fg);
      padding-right: 28px;
    }

    &:not(.is-primary):hover,
    &:not(.is-primary):focus-visible {
      background: rgb(255 255 255 / 0.08);
    }

    &:focus-visible {
      outline: 1px dashed currentColor;
      outline-offset: 3px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .err-in {
      transition: none;
    }
    .hud-dot {
      animation: none;
    }
  }
</style>

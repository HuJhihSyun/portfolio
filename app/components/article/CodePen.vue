<script setup lang="ts">
  import { ref, computed } from 'vue'
  import type { CodePenBlock } from '#shared/posts'

  /**
   * 文章的 CodePen 區塊：完整範例，分頁切換「成果 / HTML / CSS / JS」。
   * - 成果：以 sandbox iframe 執行同一份程式碼（讀者複製後在 CodePen 看到的就是這個畫面）
   * - HTML / CSS / JS：ArticleCodeBlock（語法上色＋複製）
   * - 在 CodePen 開啟：以 CodePen 官方的 prefill 方式（POST 到 /pen/define）帶入三段程式碼
   */
  const props = defineProps<{ data: CodePenBlock['data'] }>()

  type Tab = 'result' | 'html' | 'css' | 'js'
  const TABS: { key: Tab; label: string }[] = [
    { key: 'result', label: '成果' },
    { key: 'html', label: 'HTML' },
    { key: 'css', label: 'CSS' },
    { key: 'js', label: 'JS' }
  ]
  const tab = ref<Tab>('result')
  const runKey = ref(0) // 重新執行：換 key 讓 iframe 重新載入

  // iframe 的完整文件（script 結束標籤拆開寫，避免被 Vue SFC 解析器當成 script 區塊的結尾）
  const SCRIPT_END = '<' + '/script>'
  // 通知外層「滑鼠進到成果區了」：iframe 裡的滑鼠事件不會傳回外層，滑鼠快速甩進來時外層也可能收不到 pointerout，
  // 由 iframe 主動 postMessage，全站自訂游標（AppCursor）收到後隱藏、交給原生游標。只注入執行環境，不出現在顯示 / 複製的程式碼中
  const POINTER_BRIDGE =
    "(function(){var inside=false;addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||inside)return;inside=true;parent.postMessage({source:'article-pen',type:'pointer-in'},'*')},{passive:true});document.documentElement.addEventListener('pointerleave',function(){inside=false})})()"
  const srcdoc = computed(
    () =>
      `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${props.data.css}</style><script>${POINTER_BRIDGE}${SCRIPT_END}</head><body>${props.data.html}<script>${props.data.js}${SCRIPT_END}</body></html>`
  )

  const code = computed(() => {
    if (tab.value === 'html') return { code: props.data.html, language: 'html' as const, filename: 'HTML 窗格' }
    if (tab.value === 'css') return { code: props.data.css, language: 'css' as const, filename: 'CSS 窗格' }
    return { code: props.data.js, language: 'js' as const, filename: 'JS 窗格' }
  })

  const prefill = computed(() =>
    JSON.stringify({
      title: props.data.title,
      html: props.data.html,
      css: props.data.css,
      js: props.data.js,
      editors: '111'
    })
  )
</script>

<template>
  <figure class="pen">
    <div class="pen-head">
      <span class="dot-caption"><i></i>{{ data.title }}</span>
      <form action="https://codepen.io/pen/define" method="POST" target="_blank" class="pen-open">
        <input type="hidden" name="data" :value="prefill" />
        <button type="submit" class="pen-open-btn" data-cursor="Open ↗">在 CodePen 開啟 ↗</button>
      </form>
    </div>

    <div class="pen-body">
      <div class="pen-tabs" role="tablist">
        <button
          v-for="item in TABS"
          :key="item.key"
          type="button"
          role="tab"
          class="pen-tab"
          :aria-selected="tab === item.key"
          @click="tab = item.key"
        >
          {{ item.label }}
        </button>
        <button v-if="tab === 'result'" type="button" class="pen-rerun" @click="runKey++">↻ 重新執行</button>
      </div>

      <div v-show="tab === 'result'" class="pen-result">
        <iframe
          :key="runKey"
          :srcdoc="srcdoc"
          :title="`${data.title}（執行結果）`"
          sandbox="allow-scripts"
          loading="lazy"
          :style="{ height: `${data.height ?? 280}px` }"
        ></iframe>
      </div>
      <ArticleCodeBlock v-if="tab !== 'result'" :data="code" class="pen-code" />
    </div>
  </figure>
</template>

<style scoped>
  .pen {
    margin: 32px 0;
  }

  .pen-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-bottom: 10px;
  }

  .dot-caption {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.65;

    i {
      width: 4px;
      height: 4px;
      background: currentColor;
    }
  }

  .pen-open-btn {
    padding: 4px 12px;
    border: 0.5px solid currentColor;
    font-size: 11px;
    letter-spacing: 0.06em;
    cursor: pointer;
    transition:
      background 0.25s,
      color 0.25s;

    &:hover,
    &:focus-visible {
      outline: none;
      background: #0b0b0b;
      color: #fff;
    }
  }

  /* 外框：深色、右上斜切（同網站的 TechFrame 語彙） */
  .pen-body {
    background: #0d0f12;
    color: #e6e9ef;
    clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%);
  }

  .pen-tabs {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 12px;
    border-bottom: 0.5px solid rgb(255 255 255 / 0.12);
  }

  .pen-tab {
    padding: 4px 12px;
    font-size: 11px;
    letter-spacing: 0.08em;
    opacity: 0.55;
    cursor: pointer;
    transition: opacity 0.25s;

    &:hover {
      opacity: 0.85;
    }

    &[aria-selected='true'] {
      background: #fff;
      color: #0d0f12;
      opacity: 1;
    }
  }

  .pen-rerun {
    margin-left: auto;
    margin-right: 14px;
    font-size: 11px;
    letter-spacing: 0.06em;
    opacity: 0.6;
    cursor: pointer;

    &:hover {
      opacity: 1;
    }
  }

  .pen-result iframe {
    display: block;
    width: 100%;
    border: 0;
    background: #0b0b0b;
  }

  /* 分頁中的程式碼區塊：不需要外距與第二層外框 */
  .pen-code {
    margin: 0;
    clip-path: none;
  }
</style>

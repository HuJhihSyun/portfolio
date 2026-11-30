<script setup lang="ts">
  import { computed } from 'vue'
  import { LEVEL_LABEL, LEVEL_MAX } from '#shared/posts'
  import type { PostLevel } from '#shared/posts'

  /**
   * 文章難度：分段式 HUD 進度條（同首頁 Skills 的格狀進度條語彙）＋標籤＋數值。
   * active 由 false 變 true 時，格子由左往右依序點亮（頁面 loading 結束後才觸發）。
   */
  const props = defineProps<{ level: PostLevel; active?: boolean }>()
  const label = computed(() => LEVEL_LABEL[props.level])
</script>

<template>
  <span class="lv" :class="{ 'is-active': active }" role="img" :aria-label="`難度 ${level} / ${LEVEL_MAX}：${label}`">
    <span class="lv-cells" aria-hidden="true">
      <i v-for="n in LEVEL_MAX" :key="n" :class="{ 'is-on': n <= level }" :style="{ '--i': n }"></i>
    </span>
    <span class="lv-text" aria-hidden="true">
      {{ label }}<span class="lv-num tabular-nums">{{ level }}/{{ LEVEL_MAX }}</span>
    </span>
  </span>
</template>

<style scoped>
  .lv {
    display: inline-flex;
    flex-direction: column;
    gap: 6px;
  }

  .lv-cells {
    display: flex;
    gap: 2px;

    i {
      width: 16px;
      height: 6px;
      background: color-mix(in srgb, currentColor 16%, transparent);
      transition: background 0.18s steps(2, jump-none);
      transition-delay: calc(var(--i) * 90ms);
    }
  }

  /* 點亮：以 steps 讓顏色「跳」上去，帶一點像素 / HUD 的感覺 */
  .is-active .lv-cells i.is-on {
    background: currentColor;
  }

  .lv-text {
    display: inline-flex;
    align-items: baseline;
    gap: 8px;
    font-size: 12px;
    letter-spacing: 0.04em;
  }

  .lv-num {
    font-size: 10px;
    opacity: 0.5;
  }

  @media (prefers-reduced-motion: reduce) {
    .lv-cells i {
      transition: none;
    }
  }
</style>

<script setup lang="ts">
  import { ref } from 'vue'
  // 去背花朵：Wikimedia Commons〈Cactus flower extracted.png〉，作者 Andrikkos，CC0（縮為 520px）
  import cutout from '~/assets/images/articles/css-filter-flower.png'

  /**
   * 成果：box-shadow 與 drop-shadow 的差異。同一張去背的花朵 PNG（四周是透明像素），
   * box-shadow 依元素的方框產生陰影；drop-shadow 依實際不透明的像素產生陰影。
   * 可切換陰影顏色，看出 drop-shadow 也能做成外光暈。
   */
  const COLORS = [
    { label: '黑色陰影', value: 'rgb(0 0 0 / 0.45)' },
    { label: '彩色光暈', value: 'rgb(56 120 255 / 0.85)' }
  ]
  const color = ref(COLORS[0]!.value)
</script>

<template>
  <div class="fs">
    <div class="fs-grid">
      <figure class="fs-item">
        <div class="fs-card">
          <img :src="cutout" alt="" class="fs-img" :style="{ boxShadow: `16px 16px 24px ${color}` }" />
        </div>
        <figcaption><code>box-shadow</code>：陰影跟著圖片的方框</figcaption>
      </figure>
      <figure class="fs-item">
        <div class="fs-card">
          <img :src="cutout" alt="" class="fs-img" :style="{ filter: `drop-shadow(16px 16px 12px ${color})` }" />
        </div>
        <figcaption><code>filter: drop-shadow()</code>：陰影跟著花瓣的輪廓</figcaption>
      </figure>
    </div>
    <div class="fs-actions" role="group" aria-label="陰影顏色">
      <button
        v-for="c in COLORS"
        :key="c.value"
        type="button"
        class="demo-btn"
        :class="{ 'is-primary': color === c.value }"
        :aria-pressed="color === c.value"
        @click="color = c.value"
      >
        {{ c.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
  .fs {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 40px 24px 24px;
  }

  .fs-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 20px;

    @media (min-width: 640px) {
      grid-template-columns: 1fr 1fr;
    }
  }

  .fs-item {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0;
    font-size: 12px;

    figcaption {
      opacity: 0.75;
    }
  }

  /* 淺色底：深色舞台上看不出黑色陰影 */
  .fs-card {
    display: grid;
    place-items: center;
    aspect-ratio: 4 / 3;
    padding: 24px;
    background: #d9dbd4; /* 比白色略深：白色花瓣才不會和底色混在一起 */
  }

  .fs-img {
    width: 62%;
    height: auto;
  }
</style>

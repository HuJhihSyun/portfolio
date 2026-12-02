<script setup lang="ts">
  import { computed, reactive, ref } from 'vue'
  import photo from '~/assets/images/banner1-pc.webp'

  /**
   * 成果：CSS filter Playground。拖曳各濾鏡函式的滑桿，即時套用到照片並產生對應的 CSS。
   * 只輸出和預設值不同的函式（依固定順序串接），全部是預設值時為 none；
   * 預設組合示範多個函式疊加的效果；按住「比較原圖」暫時移除濾鏡。
   */
  type Key =
    | 'blur'
    | 'brightness'
    | 'contrast'
    | 'grayscale'
    | 'sepia'
    | 'saturate'
    | 'hue-rotate'
    | 'invert'
    | 'opacity'
  type FilterDef = { key: Key; unit: '%' | 'px' | 'deg'; min: number; max: number; step: number; def: number }

  const FILTERS: FilterDef[] = [
    { key: 'grayscale', unit: '%', min: 0, max: 100, step: 1, def: 0 },
    { key: 'sepia', unit: '%', min: 0, max: 100, step: 1, def: 0 },
    { key: 'saturate', unit: '%', min: 0, max: 300, step: 5, def: 100 },
    { key: 'hue-rotate', unit: 'deg', min: 0, max: 360, step: 5, def: 0 },
    { key: 'invert', unit: '%', min: 0, max: 100, step: 1, def: 0 },
    { key: 'brightness', unit: '%', min: 0, max: 200, step: 5, def: 100 },
    { key: 'contrast', unit: '%', min: 0, max: 200, step: 5, def: 100 },
    { key: 'opacity', unit: '%', min: 0, max: 100, step: 1, def: 100 },
    { key: 'blur', unit: 'px', min: 0, max: 20, step: 0.5, def: 0 }
  ]

  const defaults = () => Object.fromEntries(FILTERS.map((f) => [f.key, f.def])) as Record<Key, number>
  const values = reactive(defaults())

  const PRESETS: { label: string; set: Partial<Record<Key, number>> }[] = [
    { label: '原圖', set: {} },
    { label: '黑白', set: { grayscale: 100, contrast: 115 } },
    { label: '懷舊', set: { sepia: 75, contrast: 90, brightness: 105, saturate: 85 } },
    { label: '電影感', set: { contrast: 125, saturate: 70, brightness: 90 } },
    { label: '夜視鏡', set: { sepia: 100, 'hue-rotate': 70, saturate: 300, brightness: 90 } },
    { label: '負片', set: { invert: 100 } }
  ]
  const applyPreset = (set: Partial<Record<Key, number>>) => Object.assign(values, defaults(), set)

  // 和預設值不同的函式才輸出
  const filterValue = computed(() => {
    const parts = FILTERS.filter((f) => values[f.key] !== f.def).map((f) => `${f.key}(${values[f.key]}${f.unit})`)
    return parts.length ? parts.join(' ') : 'none'
  })

  const comparing = ref(false)
</script>

<template>
  <div class="fp">
    <div class="fp-view">
      <img
        :src="photo"
        alt="套用濾鏡的範例照片：霹靂舞者在幾何圖形背景前做出地板動作"
        class="fp-img"
        :style="{ filter: comparing ? 'none' : filterValue }"
        draggable="false"
      />
      <span class="fp-badge">{{ comparing ? 'Original' : 'Filtered' }}</span>
    </div>

    <div class="fp-presets" role="group" aria-label="預設組合">
      <button
        v-for="preset in PRESETS"
        :key="preset.label"
        type="button"
        class="demo-btn"
        @click="applyPreset(preset.set)"
      >
        {{ preset.label }}
      </button>
      <button
        type="button"
        class="demo-btn fp-compare"
        @pointerdown="comparing = true"
        @pointerup="comparing = false"
        @pointerleave="comparing = false"
        @keydown.space.prevent="comparing = true"
        @keyup.space="comparing = false"
      >
        按住比較原圖
      </button>
    </div>

    <div class="fp-controls">
      <label v-for="f in FILTERS" :key="f.key" class="fp-field">
        <span class="fp-label">
          <span>{{ f.key }}</span>
          <span class="tabular-nums">{{ values[f.key] }}{{ f.unit }}</span>
        </span>
        <input v-model.number="values[f.key]" type="range" :min="f.min" :max="f.max" :step="f.step" class="fp-range" />
      </label>
    </div>

    <code class="fp-snippet">filter: {{ filterValue }};</code>
  </div>
</template>

<style scoped>
  .fp {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 40px 24px 24px;
  }

  .fp-view {
    position: relative;
    overflow: hidden; /* blur 會讓邊緣往外暈開，裁掉超出的部分 */
    aspect-ratio: 16 / 9;
  }

  .fp-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    user-select: none;
  }

  .fp-badge {
    position: absolute;
    left: 10px;
    top: 10px;
    padding: 3px 8px;
    background: rgb(0 0 0 / 0.6);
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .fp-presets {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .fp-compare {
    margin-left: auto;
    touch-action: none;
  }

  .fp-controls {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 14px 24px;
  }

  .fp-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .fp-label {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    letter-spacing: 0.04em;
    opacity: 0.75;
  }

  .fp-range {
    width: 100%;
    accent-color: #fff;
  }

  .fp-snippet {
    display: block;
    overflow-x: auto;
    padding: 10px 12px;
    border: 0.5px dashed rgb(255 255 255 / 0.25);
    font-size: 12px;
    white-space: nowrap;
    opacity: 0.85;
  }
</style>

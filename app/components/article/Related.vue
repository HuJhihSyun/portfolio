<script setup lang="ts">
  import type { postSeries } from '#shared/posts'

  /**
   * 文章的相關資訊：系列導覽＋標籤。
   * 寬螢幕放在內頁右欄；寬度不足時接在文章末（由頁面決定擺放位置，本元件只負責內容）。
   */
  defineProps<{
    series: ReturnType<typeof postSeries>
    tags: string[]
    current: string
  }>()
</script>

<template>
  <div class="related">
    <nav v-if="series" class="r-block" aria-label="系列文章">
      <p class="dot-caption"><i></i>Series · {{ series.part }} / {{ series.total }}</p>
      <p class="r-series-title">{{ series.title }}</p>
      <ol>
        <li v-for="item in series.items" :key="item.slug">
          <NuxtLink
            :to="`/articles/${item.slug}`"
            class="r-series-link"
            :class="{ 'is-current': item.slug === current }"
            :aria-current="item.slug === current ? 'page' : undefined"
          >
            <span class="tabular-nums">{{ String(item.part).padStart(2, '0') }}</span
            >{{ item.title }}
          </NuxtLink>
        </li>
      </ol>
    </nav>

    <div v-if="tags.length" class="r-block">
      <p class="dot-caption"><i></i>Tags</p>
      <ul class="r-tags">
        <li v-for="tag in tags" :key="tag">{{ tag }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
  .related {
    display: grid;
    gap: 28px;
  }

  .r-block {
    padding-top: 20px;
    border-top: 0.5px solid var(--panel-line);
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

  .r-series-title {
    margin-top: 8px;
    font-size: 13px;
    font-weight: 700;
  }

  ol {
    margin-top: 10px;
  }

  .r-series-link {
    display: flex;
    gap: 10px;
    padding: 6px 0;
    font-size: 12px;
    line-height: 1.5;
    opacity: 0.55;
    transition: opacity 0.3s;

    span {
      flex-shrink: 0;
      font-size: 10px;
      line-height: 1.8;
    }

    &:hover {
      opacity: 0.85;
    }

    &.is-current {
      font-weight: 700;
      opacity: 1;
    }
  }

  .r-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 12px;

    li {
      padding: 3px 9px;
      border: 0.5px solid var(--panel-line);
      border-radius: 999px;
      font-size: 10px;
      letter-spacing: 0.04em;
    }
  }
</style>

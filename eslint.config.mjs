// ESLint 設定（flat config）：以 Nuxt 官方的 @nuxt/eslint 為基礎（Vue、TypeScript、Nuxt 自動匯入），
// 最後接上 Prettier，讓格式問題由 .prettierrc.cjs 統一處理、不和 ESLint 的格式規則衝突。
import withNuxt from './.nuxt/eslint.config.mjs'
import prettierRecommended from 'eslint-plugin-prettier/recommended'

export default withNuxt(
  {
    rules: {
      'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off'
    }
  },
  {
    // Panel：全站共用的外框元件，名稱沿用單字
    files: ['app/components/Panel.vue'],
    rules: { 'vue/multi-word-component-names': 'off' }
  },
  {
    // 以下檔案的 v-html 內容皆已確認安全，其餘檔案仍維持警告：
    //   - useTextScramble 的解碼文字：composable 會逐字跳脫（外部資料如 Instagram / Behance 也一樣）
    //   - 文章內文：自己撰寫在 shared/posts 的資料（可信任）
    //   - 程式碼區塊：utils/highlight 先跳脫原始碼再加上高亮標籤
    files: [
      'app/components/{Panel,SkillsBoard,WorksBoard,ContactBoard,StageHud}.vue',
      'app/components/{GalleryPosts,GalleryWorks,GalleryWorkCard,ArticlesArchive}.vue',
      'app/components/article/{Blocks,CodeBlock}.vue',
      'app/components/article/demo/ScrambleText.vue',
      'app/pages/articles/*.vue',
      'app/pages/resume.vue'
    ],
    rules: { 'vue/no-v-html': 'off' }
  },
  prettierRecommended
)

<script setup lang="ts">
  import { ref, onMounted, onBeforeUnmount } from 'vue'
  import { SITE } from '#shared/site'
  import { CAREER_LINKS, CONTACT, SOCIAL_LINKS } from '#shared/profile'
  import { RESUME } from '#shared/resume'

  /**
   * 履歷頁：版面沿用文章內頁 —— 白底 Panel、左欄固定（聯絡方式、連結、下載 PDF），內容在 Panel 內隨頁面捲動。
   * 頂部選單跳到各區塊，並依捲動位置標示目前所在的區塊。
   * 「下載 PDF」使用瀏覽器的列印（另存為 PDF）；列印時隱藏外框、游標等網站介面，改為單欄的 A4 履歷版面（見下方 @media print）。
   * 內容資料在 shared/resume.ts。
   */

  useSiteSeo('resume')

  // 白底主題（同文章內頁）
  const panelTheme = {
    '--panel-fg': '#0b0b0b',
    '--panel-bg': '#ffffff',
    '--panel-line': 'rgb(0 0 0 / 0.14)'
  }

  type SectionKey = 'experience' | 'skills' | 'projects' | 'education'
  const TABS: { label: string; key: SectionKey }[] = [
    { label: 'Experience', key: 'experience' },
    { label: 'Skills', key: 'skills' },
    { label: 'Projects', key: 'projects' },
    { label: 'Education', key: 'education' }
  ]

  const LINK_ORDER = ['GitHub', 'LinkedIn', 'Behance', 'CakeResume']
  const links = LINK_ORDER.map((label) =>
    [...CAREER_LINKS, ...SOCIAL_LINKS].find((link) => link.label === label)
  ).filter((link) => !!link)
  const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

  const { output: nameOut, setText: setName } = useTextScramble({ duration: 30 })

  const root = ref<HTMLElement | null>(null)
  const spacer = ref<HTMLElement | null>(null)
  const viewport = ref<HTMLElement | null>(null)
  const flow = ref<HTMLElement | null>(null)
  const shell = ref<{ setProgress: (progress: number) => void } | null>(null)

  // ── 頂部選單：依捲動位置標示目前區塊 ──
  const active = ref<SectionKey>('experience')
  const sectionTop = (key: SectionKey) => flow.value?.querySelector<HTMLElement>(`#${key}`)?.offsetTop ?? 0
  const updateActive = (progress: number) => {
    // 捲到底時標示最後一個區塊（最後的區塊較短，區塊頂端碰不到判斷線）
    if (progress > 0.98) {
      active.value = TABS[TABS.length - 1]!.key
      return
    }
    const line = scroller.currentOffset() + (viewport.value?.clientHeight ?? 0) * 0.35
    let current: SectionKey = 'experience'
    TABS.forEach((tab) => {
      if (sectionTop(tab.key) <= line) current = tab.key
    })
    active.value = current
  }

  const scroller = usePanelScroll({
    root,
    spacer,
    viewport,
    flow,
    onUpdate: (progress) => {
      shell.value?.setProgress(progress)
      updateActive(progress)
    }
  })

  const goTo = (key: SectionKey) => scroller.scrollToOffset(sectionTop(key) - 24)
  const backToTop = () => scroller.scrollToOffset(0)
  // 下載 PDF：開啟瀏覽器列印（另存 PDF），並記錄 GA4 file_download 事件
  const { gtag } = useGtag()
  const printResume = () => {
    gtag('event', 'file_download', { file_name: 'resume.pdf', file_extension: 'pdf' })
    window.print()
  }

  // 開場 loading 結束（直接開啟約 3 秒；站內換頁時等轉場退去）後：姓名解碼、建立捲動
  const { onLoaded } = useGlobalLoading()
  let cancelEnter: (() => void) | null = null
  onMounted(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    scroller.measure()
    cancelEnter = onLoaded(() => {
      setName(SITE.name)
      scroller.build()
    })
  })
  onBeforeUnmount(() => {
    cancelEnter?.()
    scroller.destroy()
  })
</script>

<template>
  <div ref="root" class="resume-page w-full">
    <!-- 頁面白底 -->
    <div class="r-bg fixed inset-0 z-0 bg-[#f4f4f2]" aria-hidden="true"></div>

    <div class="r-wrap relative z-10 w-full p-3 md:p-6" :style="panelTheme">
      <PanelShell ref="shell" :items="TABS" :active="active" @navigate="goTo">
        <div class="r-layout relative flex h-full min-w-0 flex-1">
          <!-- 左欄：聯絡方式與連結（固定不捲動） -->
          <aside class="r-aside p-line hidden flex-col md:flex md:border-r-[0.5px]">
            <p class="dot-caption"><i></i>Résumé</p>

            <dl class="r-meta">
              <div>
                <dt>Role</dt>
                <dd>{{ SITE.jobTitle }}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{{ RESUME.location }}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a :href="`mailto:${CONTACT.email}`" class="r-link">{{ CONTACT.email }}</a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a :href="CONTACT.telHref" class="r-link tabular-nums">{{ CONTACT.tel }}</a>
                </dd>
              </div>
              <div>
                <dt>Links</dt>
                <dd>
                  <ul class="r-links">
                    <li v-for="link in links" :key="link.label">
                      <a :href="link.url" target="_blank" rel="noopener" class="r-link">{{ link.label }} ↗</a>
                    </li>
                  </ul>
                </dd>
              </div>
            </dl>

            <button type="button" class="r-print" @click="printResume">
              <span>Download PDF</span>
              <span aria-hidden="true">↓</span>
            </button>
            <p class="r-updated tabular-nums">Updated {{ RESUME.updatedAt.replaceAll('-', '.') }}</p>
          </aside>

          <!-- 內容 -->
          <main ref="viewport" class="relative h-full min-w-0 flex-1 overflow-hidden">
            <article ref="flow" class="r-flow">
              <div class="r-inner">
                <header class="r-head">
                  <p class="dot-caption"><i></i>Résumé · {{ SITE.jobTitle }}</p>
                  <h1 class="r-name">
                    <span class="sr-only">{{ SITE.name }}</span>
                    <span aria-hidden="true" v-html="nameOut || '&nbsp;'"></span>
                  </h1>
                  <p class="r-summary">{{ RESUME.summary }}</p>

                  <!-- 行動版與列印：左欄不顯示時，聯絡方式接在標題下 -->
                  <ul class="r-contact-inline">
                    <li>
                      <a :href="`mailto:${CONTACT.email}`">{{ CONTACT.email }}</a>
                    </li>
                    <li>
                      <a :href="CONTACT.telHref" class="tabular-nums">{{ CONTACT.tel }}</a>
                    </li>
                    <li v-for="link in links" :key="link.label">
                      <a :href="link.url" target="_blank" rel="noopener">{{ host(link.url) }}</a>
                    </li>
                  </ul>
                  <button type="button" class="r-print is-inline" @click="printResume">
                    <span>Download PDF</span>
                    <span aria-hidden="true">↓</span>
                  </button>
                </header>

                <!-- 01 工作經歷 -->
                <section id="experience" class="r-section" aria-labelledby="h-experience">
                  <h2 id="h-experience" class="r-h2"><span class="r-index">01</span>Experience</h2>
                  <ol class="r-timeline">
                    <li v-for="job in RESUME.experience" :key="job.period" class="r-job">
                      <p class="r-period tabular-nums">
                        {{ job.period }}
                        <span v-if="job.current" class="r-now">Now</span>
                      </p>
                      <div class="r-job-body">
                        <h3 class="r-job-role">
                          {{ job.role }}<span class="r-en">{{ job.roleEn }}</span>
                        </h3>
                        <p class="r-job-company">
                          <a v-if="job.url" :href="job.url" target="_blank" rel="noopener" class="r-link">{{
                            job.company
                          }}</a>
                          <span v-else>{{ job.company }}</span>
                          <span class="r-en">{{ job.companyEn }}</span>
                        </p>
                        <ul v-if="job.highlights.length" class="r-bullets">
                          <li v-for="item in job.highlights" :key="item">{{ item }}</li>
                        </ul>
                      </div>
                    </li>
                  </ol>
                </section>

                <!-- 02 技能 -->
                <section id="skills" class="r-section" aria-labelledby="h-skills">
                  <h2 id="h-skills" class="r-h2"><span class="r-index">02</span>Skills</h2>
                  <dl class="r-skills">
                    <div v-for="group in RESUME.skills" :key="group.label" class="r-skill-row">
                      <dt>{{ group.label }}</dt>
                      <dd>
                        <ul class="r-chips">
                          <li v-for="item in group.items" :key="item">{{ item }}</li>
                        </ul>
                      </dd>
                    </div>
                  </dl>
                </section>

                <!-- 03 專案 -->
                <section id="projects" class="r-section" aria-labelledby="h-projects">
                  <h2 id="h-projects" class="r-h2"><span class="r-index">03</span>Selected Projects</h2>
                  <ul class="r-projects">
                    <li v-for="project in RESUME.projects" :key="project.name" class="r-project">
                      <p class="r-project-meta">
                        <span v-if="project.year" class="tabular-nums">{{ project.year }}</span>
                        <span v-for="tag in project.tags" :key="tag">{{ tag }}</span>
                      </p>
                      <h3 class="r-project-name">{{ project.name }}</h3>
                      <p class="r-project-desc">{{ project.description }}</p>
                      <a v-if="project.url" :href="project.url" target="_blank" rel="noopener" class="r-project-link">
                        {{ host(project.url).split('/')[0] }} ↗
                      </a>
                    </li>
                  </ul>
                </section>

                <!-- 04 學歷與語言 -->
                <section id="education" class="r-section" aria-labelledby="h-education">
                  <h2 id="h-education" class="r-h2"><span class="r-index">04</span>Education &amp; Languages</h2>
                  <ol class="r-timeline">
                    <li v-for="item in RESUME.education" :key="item.school" class="r-job">
                      <p class="r-period tabular-nums">{{ item.period }}</p>
                      <div class="r-job-body">
                        <h3 class="r-job-role">
                          {{ item.school }}<span class="r-en">{{ item.schoolEn }}</span>
                        </h3>
                        <p class="r-job-company">{{ item.degree }}</p>
                      </div>
                    </li>
                    <li class="r-job">
                      <p class="r-period">Languages</p>
                      <div class="r-job-body">
                        <ul class="r-langs">
                          <li v-for="lang in RESUME.languages" :key="lang.label">
                            <b>{{ lang.label }}</b
                            ><span>{{ lang.level }}</span>
                          </li>
                        </ul>
                      </div>
                    </li>
                  </ol>
                </section>

                <footer class="r-foot">
                  <NuxtLink to="/" class="link-hover"><span>← Home</span></NuxtLink>
                  <button type="button" class="link-hover" @click="backToTop"><span>Back to top ↑</span></button>
                </footer>
              </div>
            </article>
          </main>
        </div>
      </PanelShell>
    </div>

    <!-- 製造捲動距離（依內容高度改寫） -->
    <section ref="spacer" class="r-spacer pointer-events-none relative z-10 h-[200vh]"></section>
  </div>
</template>

<style lang="scss" scoped>
  .r-layout {
    color: #0b0b0b;
  }

  .p-line {
    border-color: var(--panel-line);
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

  .r-link {
    background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat;
    transition: background-size 0.3s cubic-bezier(0.7, 0, 0.3, 1);

    &:hover,
    &:focus-visible {
      outline: none;
      background-size: 100% 1px;
    }
  }

  /* ── 左欄 ── */
  .r-aside {
    width: clamp(220px, 20vw, 300px);
    flex-shrink: 0;
    padding: 28px 24px 24px;
    overflow-y: auto;
    scrollbar-width: none;
  }

  .r-meta {
    display: grid;
    gap: 14px;
    margin-top: 28px;
    padding-top: 20px;
    border-top: 0.5px solid var(--panel-line);

    dt {
      font-size: 9px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      opacity: 0.5;
    }

    dd {
      margin-top: 3px;
      font-size: 12px;
      letter-spacing: 0.02em;
      line-height: 1.6;
      word-break: break-all;
    }
  }

  .r-links {
    display: grid;
    gap: 2px;
  }

  /* 下載 PDF：反白的切角按鈕（同 Panel 品牌標籤） */
  .r-print {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: auto;
    padding: 12px 16px;
    background: var(--panel-fg);
    color: var(--panel-bg);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: pointer;
    clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%);
    transition: opacity 0.3s;

    &:hover,
    &:focus-visible {
      outline: none;
      opacity: 0.82;
    }

    /* 行動版：接在標題下 */
    &.is-inline {
      display: inline-flex;
      margin-top: 20px;

      @media (min-width: 768px) {
        display: none;
      }
    }
  }

  .r-updated {
    margin-top: 12px;
    font-size: 10px;
    letter-spacing: 0.08em;
    opacity: 0.45;
  }

  /* ── 內容 ── */
  .r-flow {
    position: relative;
    will-change: transform;
  }

  .r-inner {
    max-width: 880px;
    padding: 28px 18px 96px;

    @media (min-width: 768px) {
      padding: 48px 64px 140px;
    }
  }

  .r-head {
    padding-bottom: 36px;
    border-bottom: 0.5px solid var(--panel-line);
  }

  .r-name {
    min-height: 1.1em;
    margin-top: 12px;
    font-size: clamp(32px, 4vw, 60px);
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.01em;

    :deep(.scramble-dud) {
      opacity: 0.35;
    }
  }

  .r-summary {
    max-width: 44rem;
    margin-top: 24px;
    font-size: 15px;
    line-height: 1.9;
    opacity: 0.75;
  }

  .r-contact-inline {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    margin-top: 20px;
    font-size: 12px;
    opacity: 0.75;

    @media (min-width: 768px) {
      display: none;
    }
  }

  .r-section {
    margin-top: 64px;
  }

  .r-h2 {
    display: flex;
    align-items: baseline;
    gap: 14px;
    padding-bottom: 14px;
    border-bottom: 0.5px solid var(--panel-line);
    font-size: clamp(20px, 2vw, 26px);
    font-weight: 700;
  }

  .r-index {
    font-size: 11px;
    font-weight: 400;
    letter-spacing: 0.1em;
    opacity: 0.5;
  }

  /* 經歷：左欄期間、右欄內容；行動版上下排列 */
  .r-timeline {
    display: grid;
  }

  .r-job {
    display: grid;
    gap: 6px;
    padding: 24px 0;
    border-bottom: 0.5px solid var(--panel-line);

    @media (min-width: 768px) {
      grid-template-columns: 170px 1fr;
      gap: 24px;
    }
  }

  .r-period {
    display: flex;
    align-items: center;
    gap: 8px;
    height: fit-content;
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.6;
  }

  .r-now {
    padding: 1px 6px;
    background: var(--panel-fg);
    color: var(--panel-bg);
    font-size: 9px;
    letter-spacing: 0.12em;
  }

  .r-job-role {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 10px;
    font-size: 17px;
    font-weight: 700;
    line-height: 1.4;
  }

  .r-en {
    font-size: 12px;
    font-weight: 400;
    letter-spacing: 0.02em;
    opacity: 0.5;
  }

  .r-job-company {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 10px;
    margin-top: 4px;
    font-size: 13px;
  }

  .r-bullets {
    display: grid;
    gap: 6px;
    margin-top: 14px;
    font-size: 14px;
    line-height: 1.7;

    li {
      position: relative;
      padding-left: 16px;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0.75em;
        width: 6px;
        height: 1px;
        background: currentColor;
        opacity: 0.6;
      }
    }
  }

  /* 技能：類別＋標籤 */
  .r-skills {
    display: grid;
  }

  .r-skill-row {
    display: grid;
    gap: 10px;
    padding: 18px 0;
    border-bottom: 0.5px solid var(--panel-line);

    @media (min-width: 768px) {
      grid-template-columns: 170px 1fr;
      gap: 24px;
    }

    dt {
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      opacity: 0.6;
    }
  }

  .r-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    li {
      padding: 4px 10px;
      border: 0.5px solid var(--panel-line);
      font-size: 12px;
      letter-spacing: 0.02em;
    }
  }

  /* 專案：兩欄卡片，hover 反白 */
  .r-projects {
    display: grid;
    gap: 12px;
    margin-top: 24px;

    @media (min-width: 768px) {
      grid-template-columns: 1fr 1fr;
    }
  }

  .r-project {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px;
    border: 0.5px solid var(--panel-line);
    transition:
      background 0.3s,
      color 0.3s;

    &:hover {
      background: #0b0b0b;
      color: #fff;
    }
  }

  .r-project-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 10px;
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.55;
  }

  .r-project-name {
    font-size: 16px;
    font-weight: 700;
    line-height: 1.4;
  }

  .r-project-desc {
    font-size: 13px;
    line-height: 1.75;
    opacity: 0.75;
  }

  .r-project-link {
    margin-top: auto;
    padding-top: 6px;
    font-size: 11px;
    letter-spacing: 0.04em;
    opacity: 0.7;

    &:hover,
    &:focus-visible {
      outline: none;
      opacity: 1;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }

  .r-langs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 28px;
    font-size: 14px;

    li {
      display: flex;
      gap: 10px;
    }

    span {
      opacity: 0.6;
    }
  }

  .r-foot {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    margin-top: 64px;
    padding-top: 24px;
    border-top: 0.5px solid var(--panel-line);
  }

  /* 文字連結：hover 時黑底由左往右刷入、文字反白（同文章內頁） */
  .link-hover {
    position: relative;
    margin-left: -4px;
    padding: 2px 4px;
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--panel-fg, #000);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.3s cubic-bezier(0.7, 0, 0.3, 1);
    }

    > span {
      position: relative;
    }

    &:hover,
    &:focus-visible {
      outline: none;
      color: var(--panel-bg, #fff);

      &::before {
        transform: scaleX(1);
      }
    }
  }
</style>

<!-- 列印（另存為 PDF）：隱藏網站介面，改為單欄的 A4 履歷。
     不加 scoped：要覆蓋 PanelShell 內部與 layout 裡的游標、轉場等元件；以 .resume-page 限定只作用在本頁 -->
<style lang="scss">
  @media print {
    @page {
      size: A4;
      margin: 12mm 14mm;
    }

    :root:has(.resume-page) {
      body {
        background: #fff !important;
      }

      .app-cursor,
      .page-transition,
      .side-menu {
        display: none !important;
      }
    }

    .resume-page {
      .r-bg,
      .r-spacer,
      .r-aside,
      .r-print,
      .r-foot,
      .panel > .top,
      .r-layout + * {
        display: none !important;
      }

      .r-wrap {
        padding: 0 !important;
      }

      .panel {
        position: static !important;
        width: auto !important;
        height: auto !important;
        border: 0 !important;
        border-radius: 0 !important;
        overflow: visible !important;
      }

      .panel .middle,
      .r-layout,
      .r-layout > main {
        display: block !important;
        height: auto !important;
        overflow: visible !important;
      }

      .r-flow {
        transform: none !important;
      }

      .r-inner {
        max-width: none !important;
        padding: 0 !important;
      }

      .r-name {
        margin-top: 6px !important;
        font-size: 28px !important;
      }

      .r-head {
        padding-bottom: 16px !important;
      }

      .r-summary {
        margin-top: 10px !important;
        font-size: 12.5px !important;
        line-height: 1.7 !important;
      }

      .r-contact-inline {
        margin-top: 10px !important;
        font-size: 11px !important;
      }

      .r-h2 {
        padding-bottom: 8px !important;
        font-size: 17px !important;
      }

      .r-job-role {
        font-size: 14px !important;
      }

      .r-job-company,
      .r-period,
      .r-skill-row dt {
        font-size: 11px !important;
      }

      .r-bullets {
        gap: 2px !important;
        margin-top: 8px !important;
        font-size: 12px !important;
        line-height: 1.6 !important;
      }

      .r-chips li {
        padding: 2px 8px !important;
        font-size: 11px !important;
      }

      .r-project-name {
        font-size: 13px !important;
      }

      .r-project-desc {
        font-size: 11px !important;
        line-height: 1.6 !important;
      }

      .r-project-link,
      .r-project-meta {
        font-size: 9.5px !important;
      }

      .r-projects {
        gap: 8px !important;
        margin-top: 12px !important;
      }

      .r-now {
        display: none !important;
      }

      .r-contact-inline {
        display: flex !important;
        opacity: 1 !important;
      }

      .r-section {
        margin-top: 20px !important;
      }

      .r-job,
      .r-skill-row {
        grid-template-columns: 140px 1fr !important;
        gap: 18px !important;
        padding: 10px 0 !important;
      }

      .r-job,
      .r-project {
        break-inside: avoid;
      }

      .r-projects {
        grid-template-columns: 1fr 1fr !important;
      }

      .r-project {
        padding: 12px !important;
        background: none !important;
        color: inherit !important;
      }

      a {
        color: inherit !important;
        text-decoration: none !important;
      }
    }
  }
</style>

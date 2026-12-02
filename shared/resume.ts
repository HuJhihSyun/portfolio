// 履歷頁（/resume）的內容：工作經歷、技能、專案、學歷、語言。
// 來源：CakeResume 公開履歷（www.cake.me/cj654vmp），職稱與任職期間以首頁 Skills & Journey 時間軸（較新）為準。
// 地址、生日、性別等個資不放在公開網站上；聯絡方式沿用 shared/profile.ts（首頁 Contact 已公開的資訊）。

export interface ResumeExperience {
  role: string
  roleEn: string
  company: string
  companyEn: string
  url?: string // 公司官網
  period: string
  current?: boolean
  highlights: string[] // 工作內容；空陣列時只顯示職稱與期間
}

export interface ResumeProject {
  name: string
  year?: string
  tags: string[]
  description: string
  url?: string
}

export interface ResumeSkillGroup {
  label: string
  items: string[]
}

export const RESUME = {
  updatedAt: '2026-12-02',
  location: 'Taiwan',
  // 首頁 Profile 的中文版
  summary:
    '資深前端工程師暨網頁設計師，具 5 年以上 Vue 生態系（Vue / Nuxt）與高流量電商平台的開發經驗。擅長結合設計與程式，以 GSAP、D3.js 打造沉浸式的互動體驗，並在網站效能（LCP / CLS）優化與可擴充的前端架構上，從概念到上線都有完整的實務經驗。',

  experience: [
    {
      role: '資深前端工程師',
      roleEn: 'Senior Front-End Engineer',
      company: '露天市集國際資訊股份有限公司',
      companyEn: 'Ruten',
      url: 'https://www.ruten.com.tw/',
      period: '2025.02 — Present',
      current: true,
      highlights: [] // TODO: 待補工作內容
    },
    {
      role: '前端工程師',
      roleEn: 'Front-End Engineer',
      company: '哲煜科技股份有限公司',
      companyEn: 'JoinX Technology',
      url: 'https://joinx.co/',
      period: '2022.12 — 2025.01',
      highlights: [
        '以 JavaScript、TypeScript 搭配 Vue 2、Vue 3 與 Angular，負責網站的建置與維護',
        '使用 Tailwind CSS、Bootstrap、SCSS 進行響應式切版',
        '與 Laravel 後端工程師協作，串接後端 API',
        '以 Git、Sourcetree 進行版本控制與團隊協作'
      ]
    },
    {
      role: '前端工程師、網頁設計師',
      roleEn: 'Front-End Engineer & Web Designer',
      company: '正平整合行銷股份有限公司',
      companyEn: 'AccessUs Integrated Marketing',
      url: 'https://www.accessus.biz/zh',
      period: '2018.09 — 2022.07',
      highlights: [
        '負責 RWD 網站切版，以及 Landing Page、互動式網站的建置與維護',
        '以 JavaScript、jQuery、Vue 2、GSAP 開發網站動畫與互動特效',
        '使用 Figma 進行網站設計，並與設計師溝通協作',
        '與 Laravel 後端工程師進行前後端協作',
        '以 Photoshop、Illustrator 製作展場活動與社群媒體視覺'
      ]
    },
    {
      role: '網頁設計助理',
      roleEn: 'Web Design Assistant',
      company: '宏捷資訊股份有限公司',
      companyEn: 'Hongjie Information',
      period: '2017.09 — 2018.08',
      highlights: [
        '以 Photoshop、Illustrator 進行網站平面設計',
        '使用 HTML、SCSS、jQuery 進行靜態網頁切版',
        '調整網頁內容與相關程式，進行 SEO 優化',
        '操作 Google Ads 廣告投放與關鍵字設定'
      ]
    }
  ] satisfies ResumeExperience[],

  skills: [
    { label: 'Languages', items: ['HTML5', 'CSS3 / SCSS', 'JavaScript', 'TypeScript'] },
    { label: 'Frameworks', items: ['Vue 2 / Vue 3', 'Nuxt', 'Angular', 'jQuery'] },
    { label: 'Styling & Motion', items: ['Tailwind CSS', 'Bootstrap', 'GSAP', 'D3.js'] },
    { label: 'Design', items: ['Figma', 'Photoshop', 'Illustrator'] },
    { label: 'Tooling', items: ['Git', 'Sourcetree', 'Vite', 'ESLint / Prettier'] }
  ] satisfies ResumeSkillGroup[],

  projects: [
    {
      name: '萬里蟹線上特展',
      year: '2021',
      tags: ['GSAP', 'Vue', 'RWD'],
      description:
        '以 GSAP ScrollTrigger 製作視差捲動，讓各區塊依序浮現，用說故事的方式完整呈現捕蟹過程；製作雙層輪播的品牌歷年畫廊，並以 Vue 開發即時計分的知識問答。',
      url: 'https://wanlicrab-10th.tw/'
    },
    {
      name: 'Aruba Central 互動式網站',
      tags: ['Vue', 'Laravel', 'Game'],
      description:
        '以 Vue 製作闖關遊戲：即時比對答案、回饋說明、記錄玩家名稱與作答時間；與後端協作完成排行榜，並以 localStorage 判斷重複登入、開啟隱藏關卡。',
      url: 'https://aruba.accessus.cloud/date/1014'
    },
    {
      name: 'Autodesk 創新高峰會',
      year: '2021',
      tags: ['Figma', 'GSAP', 'UI/UX'],
      description:
        '以 Figma 設計日式風格的活動網站，左右參差的區塊排列呈現活潑多元的節奏；以 JavaScript 製作互動效果與活動倒數，GSAP 製作視差捲動。',
      url: 'https://accessus.cloud/autodesk/Autodesk-Converge-Taiwan/index.html'
    },
    {
      name: 'BIM Awards 數位應用創新獎',
      year: '2021',
      tags: ['Figma', 'GSAP', 'JavaScript'],
      description:
        '以 Figma 規劃網站視覺，製作各階段的倒數標示與互動效果，搭配 GSAP 視差捲動與評審委員介紹的輪播跑馬燈。',
      url: 'https://expert-resource-center.tw/autodesk/bim-awards-2021/'
    },
    {
      name: '伊甸基金會線上畫廊',
      tags: ['Figma', 'GSAP', 'PM'],
      description:
        '負責客戶窗口、需求對焦、時程管理與工作分配；以 Figma 設計畫廊風格的網站視覺，GSAP 視差捲動點綴畫面，並與後端協作完成開發。',
      url: 'https://wanfuartgallery.eden.org.tw/'
    },
    {
      name: 'NTT DATA 站上雲端 想像未來',
      year: '2020',
      tags: ['Illustrator', 'AOS', 'RWD'],
      description:
        '以 Illustrator 進行網頁視覺設計並優化 UI/UX；因應緊急需求，三天內完成 RWD 切版、視覺呈現與互動效果。',
      url: 'https://www.vip.accessus.biz/2020nttdata/index.html'
    }
  ] satisfies ResumeProject[],

  education: [
    { school: '輔仁大學', schoolEn: 'Fu Jen Catholic University', degree: '中國文學系 學士', period: '2011 — 2015' }
  ],

  languages: [
    { label: '中文', level: '母語' },
    { label: 'English', level: '中階' }
  ]
}

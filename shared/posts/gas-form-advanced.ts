import type { Post } from './types'

/**
 * Google Apps Script 表單收集系列（2/2）：進階篇。
 * 改寫自 Medium 原文的「補充：GET 獲取資料表」，並補上原文沒有的安全性：
 * doGet 以指令碼屬性中的金鑰保護、從 Nuxt 伺服器端讀取、防機器人與欄位清理、用量限制。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

export const GAS_DO_GET = `// 試算表標題 → JSON 的鍵（標題是中文，回傳給前端時換成英文鍵比較好用）
const HEADER_KEYS = {
  '時間': 'time',
  '姓名': 'name',
  '公司': 'company',
  '產業': 'industry',
  '職稱': 'title',
  '電子郵件': 'email',
  '行動電話': 'mobile',
  '地址': 'address'
}

// SPREADSHEET_ID 與 json() 沿用基礎篇在同一份檔案裡的定義
function doGet(e) {
  if (!isAuthorized(e)) return json({ ok: false, error: 'unauthorized' })

  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0]
  const values = sheet.getDataRange().getDisplayValues() // 含標題列的所有資料
  const headers = values[0]

  const data = values.slice(1).map((row) => {
    const item = {}
    headers.forEach((header, index) => {
      item[HEADER_KEYS[header] || header] = row[index] // 沒列在對照表的欄位保留原標題
    })
    return item
  })

  return json({ ok: true, data: data })
}

// 金鑰存在「指令碼屬性」，不寫在程式碼裡
function isAuthorized(e) {
  const key = PropertiesService.getScriptProperties().getProperty('API_KEY')
  return Boolean(key) && e.parameter.key === key
}`

export const GAS_DO_POST_SAFE = `// 取代基礎篇的 doPost 與 FIELDS（SPREADSHEET_ID、json() 維持不變）
const FIELDS = ['name', 'company', 'industry', 'title', 'email', 'mobile', 'address']
const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/

function doPost(e) {
  const params = e.parameter

  // 1. 陷阱欄位有值 = 機器人：假裝成功，但不寫入
  if (params.website) return json({ ok: true })

  // 2. 清理並驗證欄位
  const values = FIELDS.map((key) => clean(params[key]))
  const email = values[FIELDS.indexOf('email')]
  if (!values[FIELDS.indexOf('name')] || !EMAIL.test(email)) {
    return json({ ok: false, error: 'invalid' })
  }

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0]
    const time = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy/MM/dd HH:mm:ss')
    const row = [time].concat(values)
    const range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length)
    range.setNumberFormat('@')
    range.setValues([row])
    return json({ ok: true })
  } catch (error) {
    return json({ ok: false, error: 'server' }) // 不把內部錯誤細節回傳給前端
  } finally {
    lock.releaseLock()
  }
}

// 去掉前後空白、限制長度；開頭是 = + - @ 的內容前面加上 '，避免被試算表當成公式
function clean(value) {
  const text = String(value || '').trim().slice(0, 500)
  return /^[=+\\-@]/.test(text) ? "'" + text : text
}`

export const NUXT_SERVER_ROUTE = `// server/api/submissions.get.ts
export default defineEventHandler(async () => {
  const { gasUrl, gasKey } = useRuntimeConfig()

  const result = await $fetch<{ ok: boolean; data?: Record<string, string>[] }>(gasUrl, {
    query: { key: gasKey }
  })

  if (!result.ok) {
    throw createError({ statusCode: 502, statusMessage: 'Failed to load submissions' })
  }
  return result.data
})`

export const NUXT_RUNTIME_CONFIG = `// nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    // 只在伺服器端可讀取；實際值由環境變數 NUXT_GAS_URL / NUXT_GAS_KEY 覆寫
    gasUrl: '',
    gasKey: ''
  }
})`

export const gasFormAdvancedPost: Post = {
  id: 'post-0007',
  slug: 'gas-form-advanced',
  title: 'Google Apps Script 表單進階篇：讀取資料、保護個資與防止垃圾送出',
  excerpt:
    '表單能寫進試算表之後，正式上線前還有幾件事：用 doGet 把資料讀出來做成簡易後台，並以金鑰保護名單不被任何人讀走；從 Nuxt 伺服器端呼叫、用陷阱欄位擋機器人、清理欄位避免公式注入，以及 GAS 的用量限制。',
  category: 'frontend',
  tags: ['Google Apps Script', 'Nuxt', 'Security', 'Form'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2025-12-12T13:00:00+08:00',
  updatedAt: '2026-12-01T10:00:00+08:00',
  cover: { src: '/images/posts/gas-form/cover.webp', alt: 'Google Apps Script 串接 Google 試算表的示意圖' },
  status: 'draft', // 暫不發佈：改回 'published' 後，列表、系列導覽與內文連結會自動出現
  level: 3, // 中階
  series: { key: 'gas-form', title: 'Google Apps Script 表單收集', part: 2 },
  content: {
    time: 1796094000000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '<a href="/articles/gas-form-basic">基礎篇</a>完成了「表單送出 → 寫進試算表」的流程。這篇處理兩件事：一是把收集到的資料讀出來，做成網站上的簡易後台；二是正式上線前一定要補上的安全措施。後者特別重要，因為收進來的往往是姓名、電話、Email 這類個人資料。'
        }
      },
      {
        id: 'h-need',
        type: 'header',
        data: { text: '先想清楚：真的需要用 API 讀資料嗎？', level: 2 }
      },
      {
        id: 'need-1',
        type: 'paragraph',
        data: {
          text: '資料已經在試算表裡，多數情況下直接<b>把試算表共用給工作人員</b>就夠了：權限由 Google 帳號控管，誰能看、誰能編輯一目了然，也不用寫任何程式。只有在需要把資料呈現在自己網站的後台、或要和其他系統整合時，才需要寫 <code>doGet</code>。'
        }
      },
      {
        id: 'need-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['做法', '適合', '權限控管'],
            ['共用試算表', '工作人員查看、篩選、匯出名單', 'Google 帳號，最簡單也最安全'],
            ['Looker Studio 報表', '需要圖表、統計數字給主管看', 'Google 帳號'],
            ['用 <code>doGet</code> 做自己的後台', '要整合進網站，或需要客製化的介面', '要自己處理（本篇說明）']
          ]
        }
      },
      {
        id: 'h-doget',
        type: 'header',
        data: { text: '用 doGet 回傳資料', level: 2 }
      },
      {
        id: 'doget-1',
        type: 'paragraph',
        data: {
          text: '在同一份 Apps Script 裡加上 <code>doGet</code>。GAS 會依請求的方法自動決定執行哪個函式：<code>POST</code> 請求執行 <code>doPost(e)</code>，<code>GET</code> 請求執行 <code>doGet(e)</code>，所以兩者共用同一個網址，不需要另外部署。'
        }
      },
      {
        id: 'doget-code',
        type: 'code',
        data: { language: 'js', filename: 'Apps Script：加在程式碼.gs', code: GAS_DO_GET }
      },
      {
        id: 'doget-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b><code>getDataRange()</code></b> 會選取所有有資料的範圍，第一列是標題，之後每列是一筆資料。用 <code>values[0]</code> 取標題、<code>values.slice(1)</code> 取資料列。',
            '<b>用 <code>getDisplayValues()</code> 而不是 <code>getValues()</code></b>：<code>getValues()</code> 會回傳試算表內部的值，日期變成 Date 物件、數字可能失去格式；<code>getDisplayValues()</code> 回傳畫面上看到的文字，轉成 JSON 時最不容易出錯。',
            '<b>標題對照表 <code>HEADER_KEYS</code></b>：試算表的標題是中文，直接當成 JSON 的鍵，前端就得寫 <code>item[\'電子郵件\']</code>。對照表把它們換成英文鍵；沒列在表裡的欄位保留原標題，之後新增欄位也不會讓程式出錯。',
            '<b>空試算表也能正常回傳</b>：只有標題列時，<code>values.slice(1)</code> 是空陣列，回傳的就是 <code>{ ok: true, data: [] }</code>，不需要另外判斷。'
          ]
        }
      },
      {
        id: 'h-key',
        type: 'header',
        data: { text: '別讓名單變成公開資料', level: 2 }
      },
      {
        id: 'key-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '沒有保護的 doGet，等於把整份名單公開在網路上',
          message:
            '基礎篇把存取權設成了「所有人」，這代表任何人只要知道網址，就能呼叫 <code>doGet</code> 拿到所有填表者的姓名、電話與 Email。而這個網址就寫在前端程式裡，打開開發者工具就看得到。這不只是資安問題，也可能違反個人資料保護的相關法規。'
        }
      },
      {
        id: 'key-1',
        type: 'paragraph',
        data: {
          text: '解法是替 <code>doGet</code> 加上一把<b>金鑰</b>：只有帶著正確金鑰的請求才回傳資料。上方程式的 <code>isAuthorized</code> 就是在做這件事。金鑰不寫在程式碼裡，而是存在 Apps Script 的<b>指令碼屬性</b>：點選左側齒輪「專案設定」，捲到最下方的「指令碼屬性」，新增一個名稱為 <code>API_KEY</code> 的屬性，值填入一串夠長的隨機字串。'
        }
      },
      {
        id: 'key-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>為什麼不直接寫在程式碼裡</b>：程式碼可能被分享給協作者、貼到文章或版本控制裡。指令碼屬性和程式碼分開保存，要更換金鑰時也不必修改程式、重新部署。',
            '<b>隨機字串怎麼產生</b>：在瀏覽器主控台執行 <code>crypto.randomUUID()</code>，就能得到一組不易猜到的字串。',
            '<b>金鑰絕對不能放在前端</b>：前端程式碼對所有人公開，金鑰放進去就失去意義。讀取資料的請求必須從伺服器端發出，見下一段。'
          ]
        }
      },
      {
        id: 'h-server',
        type: 'header',
        data: { text: '從 Nuxt 伺服器端讀取', level: 2 }
      },
      {
        id: 'server-1',
        type: 'paragraph',
        data: {
          text: '以 Nuxt 為例，把 GAS 網址與金鑰放進 <code>runtimeConfig</code>。寫在 <code>runtimeConfig</code> 最外層（不是 <code>public</code> 底下）的值只有伺服器端讀得到，不會出現在送到瀏覽器的程式裡：'
        }
      },
      {
        id: 'server-config',
        type: 'code',
        data: { language: 'ts', filename: 'nuxt.config.ts', code: NUXT_RUNTIME_CONFIG }
      },
      {
        id: 'server-2',
        type: 'paragraph',
        data: {
          text: '實際的值寫在專案根目錄的 <code>.env</code>（<code>NUXT_GAS_URL=...</code>、<code>NUXT_GAS_KEY=...</code>），並確認 <code>.env</code> 已列在 <code>.gitignore</code> 裡、不會被提交。接著建立一支伺服器端 API，由它帶著金鑰向 GAS 取資料：'
        }
      },
      {
        id: 'server-code',
        type: 'code',
        data: { language: 'ts', filename: 'server/api/submissions.get.ts', code: NUXT_SERVER_ROUTE }
      },
      {
        id: 'server-3',
        type: 'paragraph',
        data: {
          text: '前端的後台頁面改成呼叫自己網站的 <code>/api/submissions</code>，金鑰從頭到尾只存在伺服器上。要注意的是，<code>/api/submissions</code> 本身同樣是公開網址，任何人都能呼叫，所以它必須放在<b>需要登入的後台</b>後面，例如搭配 Nuxt 的伺服器端中介層檢查登入狀態，否則只是把問題從 GAS 搬到了自己的網站上。'
        }
      },
      {
        id: 'h-spam',
        type: 'header',
        data: { text: '防止機器人與垃圾資料', level: 2 }
      },
      {
        id: 'spam-1',
        type: 'paragraph',
        data: {
          text: '<code>doPost</code> 同樣是任何人都能呼叫的網址，公開表單上線後，很快就會有自動化程式來灌垃圾資料。小型專案不必一開始就導入驗證碼，先做好兩件成本很低的事：<b>陷阱欄位</b>與<b>伺服器端驗證</b>。'
        }
      },
      {
        id: 'spam-html',
        type: 'code',
        data: {
          language: 'html',
          filename: 'HTML：加在表單裡的陷阱欄位',
          code: `<!-- 真人看不到、不會填；自動填表的機器人常會填上 -->
<input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />

<style>
  .hp {
    position: absolute;
    left: -9999px;
  }
</style>`
        }
      },
      {
        id: 'spam-2',
        type: 'paragraph',
        data: {
          text: '這種做法叫做 <b>honeypot</b>（蜜罐）：欄位移到畫面外，真人看不到也不會填；<code>tabindex="-1"</code> 讓鍵盤使用者不會跳到它，<code>aria-hidden</code> 讓螢幕閱讀器略過它。很多機器人會把找到的欄位全部填上，只要這個欄位有值，就可以判定不是真人。接著把 <code>doPost</code> 換成加強版：'
        }
      },
      {
        id: 'spam-code',
        type: 'code',
        data: { language: 'js', filename: 'Apps Script：加強版 doPost', code: GAS_DO_POST_SAFE }
      },
      {
        id: 'spam-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b>機器人假裝成功</b>：偵測到陷阱欄位有值時回傳 <code>ok: true</code> 但不寫入。若回傳錯誤，對方可能會調整程式再試；讓它以為成功了，反而不容易被繞過。',
            '<b>伺服器端驗證</b>：前端的 <code>required</code>、<code>type="email"</code> 只是方便使用者的提示，直接呼叫網址就能繞過，所以必填與格式要在 <code>doPost</code> 裡再檢查一次。',
            '<b>限制長度</b>：<code>slice(0, 500)</code> 避免有人塞進超長的內容。',
            '<b>避免公式注入</b>：試算表會把 <code>=</code>、<code>+</code>、<code>-</code>、<code>@</code> 開頭的內容當成公式執行。有心人可以填入 <code>=HYPERLINK(...)</code> 之類的內容，在工作人員打開試算表時產生惡意連結。在這類內容前面加上單引號 <code>\'</code>，試算表就會把它當成純文字，單引號本身不會顯示在儲存格裡。',
            '<b>不回傳內部錯誤</b>：錯誤訊息可能透露程式結構或試算表資訊，回傳給前端的只需要一個簡單的錯誤代碼，詳細內容可以到「執行作業」查看。'
          ]
        }
      },
      {
        id: 'spam-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '垃圾資料還是很多的話',
          message:
            '可以加上 Google reCAPTCHA 或 Cloudflare Turnstile 這類驗證服務：前端取得驗證 token 一起送出，<code>doPost</code> 再用 <code>UrlFetchApp</code> 向驗證服務確認 token 是否有效。設定較繁瑣，建議等真的遇到大量垃圾資料再導入。'
        }
      },
      {
        id: 'h-quota',
        type: 'header',
        data: { text: '用量限制', level: 2 }
      },
      {
        id: 'quota-1',
        type: 'paragraph',
        data: {
          text: 'GAS 是免費服務，相對地有用量限制，例如單次執行時間上限 6 分鐘、同一帳號同時執行的數量也有上限，詳細數字以 <a href="https://developers.google.com/apps-script/guides/services/quotas" target="_blank" rel="noopener">Google 官方的配額說明</a>為準。一般的活動報名、聯絡表單遠遠用不到上限，但若預期會在短時間內湧入大量送出（例如直播導流、限時搶購），請改用正式的後端或表單服務。'
        }
      },
      {
        id: 'h-checklist',
        type: 'header',
        data: { text: '上線前檢查清單', level: 2 }
      },
      {
        id: 'checklist',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<code>doGet</code> 有金鑰保護，金鑰存在指令碼屬性，且只從伺服器端帶出。',
            '讀取資料的後台頁面與 API 需要登入才能使用。',
            '表單有陷阱欄位，<code>doPost</code> 會驗證必填欄位、Email 格式與長度。',
            '寫入前清理欄位內容，避免公式注入。',
            '修改程式後已「建立新版本」重新部署，並用正式網址實際送出一筆測試資料。',
            '表單旁附上隱私權說明：收集哪些資料、用途是什麼、保存多久。'
          ]
        }
      },
      {
        id: 'h-summary',
        type: 'header',
        data: { text: '總結', level: 2 }
      },
      {
        id: 'summary-1',
        type: 'paragraph',
        data: {
          text: 'Google Apps Script 讓前端工程師不必架設伺服器，就能替網站加上表單、甚至一個簡易後台，很適合預算有限的活動頁與個人網站。但「不用寫後端」不代表「不用想後端的事」：網址是公開的、資料是別人的個資，驗證、權限與保密都還是我們的責任。把這篇的檢查清單做完，這套輕量方案就能放心地用在正式專案上。'
        }
      }
    ]
  }
}

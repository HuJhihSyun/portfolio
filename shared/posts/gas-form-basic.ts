import type { Post } from './types'

/**
 * Google Apps Script 表單收集系列（1/2）：基礎篇。
 * 改寫自 2025.12 發表於 Medium 的〈前端也能製作的簡易表單搜集：Google Apps Script 與試算表〉，
 * 沿用原文的 openById 指定試算表（getActiveSpreadsheet 作為補充），改為 LockService、一次寫入整列，並補上 CORS 與部署設定的原因。
 * 讀者：會寫 HTML 表單、用過 axios 或 fetch 的前端初學者，第一次需要「把資料存起來」但沒有後端。
 * 圖片在 public/images/posts/gas-form/（含試算表 ID、部署網址的截圖已模糊處理）。
 * 程式碼用樣板字串撰寫；內容刻意不用 JS 的樣板字串（反引號），避免跳脫。
 */

const IMG = '/images/posts/gas-form'

export const GAS_DO_POST = `// 要寫入的試算表 ID（網址 /d/ 與 /edit 之間的那段）
const SPREADSHEET_ID = '你的試算表ID'

// 欄位順序要和試算表第一列一致（第一欄「時間」由程式自動填入）
const FIELDS = ['name', 'company', 'industry', 'title', 'email', 'mobile', 'address']

function doPost(e) {
  // 同一時間只讓一個請求寫入，避免兩筆資料搶到同一列
  const lock = LockService.getScriptLock()
  lock.waitLock(10000) // 最多等 10 秒

  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0] // 第一個工作表
    const params = e.parameter

    // 送出時間由伺服器產生，不相信前端傳來的時間
    const time = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy/MM/dd HH:mm:ss')
    const row = [time].concat(FIELDS.map((key) => params[key] || ''))

    // 一次寫入整列，並設為純文字格式（保留 0 開頭的電話號碼）
    const range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length)
    range.setNumberFormat('@')
    range.setValues([row])

    return json({ ok: true })
  } catch (error) {
    return json({ ok: false, error: String(error) })
  } finally {
    lock.releaseLock()
  }
}

// 回傳 JSON，前端可以用 response.json() 讀取
function json(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON)
}`

export const GAS_FORM_HTML = `<form id="signup" class="form">
  <input name="name" placeholder="姓名" required />
  <input name="company" placeholder="公司" />
  <input name="email" type="email" placeholder="電子郵件" required />
  <input name="mobile" type="tel" placeholder="行動電話" />
  <button type="submit">送出</button>
  <p class="status" aria-live="polite"></p>
</form>`

export const GAS_FORM_JS = `import axios from 'axios' // 先安裝：npm install axios

const GAS_URL = 'https://script.google.com/macros/s/你的部署作業ID/exec'

const form = document.querySelector('#signup')
const button = form.querySelector('button')
const status = form.querySelector('.status')
let isLoading = false

async function handleSubmit(event) {
  event.preventDefault()
  if (isLoading) return // 送出中就不再處理，避免同一筆資料寫入好幾次

  // 此處可放置欄位驗證

  // 把表單欄位整理成物件：{ name: '…', company: '…', email: '…', mobile: '…' }
  const formData = Object.fromEntries(new FormData(form))

  try {
    isLoading = true
    button.disabled = true
    status.textContent = '送出中…'

    const { data } = await axios.post(GAS_URL, formData, {
      // 關鍵設定：以表單格式送出，才不會被 CORS 擋下（原因見下一段）
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    // GAS 的程式就算出錯，HTTP 狀態仍是 200，所以要再檢查 doPost 回傳的 ok
    if (!data.ok) throw new Error(data.error)

    form.reset()
    status.textContent = '已送出，謝謝你的填寫！'
    // 此處可放置送出成功後的動作，例如導向感謝頁
  } catch (error) {
    console.error('表單提交失敗：', error)
    status.textContent = '送出失敗，請稍後再試。'
  } finally {
    isLoading = false
    button.disabled = false
  }
}

form.addEventListener('submit', handleSubmit)`

export const gasFormBasicPost: Post = {
  id: 'post-0006',
  slug: 'gas-form-basic',
  title: '不用後端也能收表單：用 Google Apps Script 把資料寫進試算表',
  excerpt:
    '活動頁、作品集或一頁式網站需要表單，卻沒有後端可以串接？用 Google Apps Script 把試算表變成一支簡易 API：從撰寫 doPost、部署成網頁應用程式，到前端送出一次說明。',
  category: 'frontend',
  tags: ['Google Apps Script', 'Google Sheets', 'JavaScript', 'Form'],
  author: { name: 'Jhih-Syun Hu' },
  publishedAt: '2025-12-12T12:00:00+08:00',
  updatedAt: '2026-12-01T10:00:00+08:00',
  cover: { src: `${IMG}/cover.webp`, alt: 'Google Apps Script 串接 Google 試算表的示意圖' },
  status: 'published',
  level: 2, // 初階：會寫表單、會發送 API 請求
  series: { key: 'gas-form', title: 'Google Apps Script 表單收集', part: 1 },
  content: {
    time: 1796090400000,
    version: '2.30.0',
    blocks: [
      {
        id: 'intro-1',
        type: 'paragraph',
        data: {
          text: '前端工程師接案時很常遇到這種需求：活動 Landing Page 完成，客戶希望加個報名表單；自己的履歷或作品集，少了聯絡表單不免可惜；一頁式銷售頁更少不了名單收集。但表單送出的資料總要有地方存，過去只能另外找後端工程師寫 API 或後台，光是這筆費用就常讓小型專案打退堂鼓。'
        }
      },
      {
        id: 'intro-2',
        type: 'paragraph',
        data: {
          text: '如果需求單純「把填寫的資料記錄起來，讓不會程式的人也能查看」，<b>Google Apps Script（GAS）</b>搭配 Google 試算表就很適合：GAS 可以把一段程式部署成網址，前端把表單送到這該網址，程式再把資料寫進試算表的新一列。不用架伺服器或資料庫，也不用額外費用。'
        }
      },
      {
        id: 'intro-cover',
        type: 'image',
        data: {
          file: { url: `${IMG}/cover.webp`, width: 1400, height: 764 },
          caption: '前端表單 → Google Apps Script → Google 試算表',
          alt: 'Google Apps Script 串接 Google 試算表的示意圖'
        }
      },
      {
        id: 'h-when',
        type: 'header',
        data: { text: '適合與不適合的情境', level: 2 }
      },
      {
        id: 'when-1',
        type: 'paragraph',
        data: { text: '本做法的定位為輕量的資料收集，動手之前先確認需求是否符合：' }
      },
      {
        id: 'when-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['適合', '不適合'],
            ['活動報名、聯絡表單、問卷、名單收集', '需要登入、付款或會員系統'],
            ['流量不大，數百到數千筆的規模', '短時間湧入大量送出，例如搶票、限時搶購'],
            ['行銷或客服人員想直接在試算表查看、篩選資料', '需要複雜的商業邏輯或即時回應'],
            ['預算或時程不允許另外開發後端', '涉及身分證號、病歷等高度敏感資料']
          ]
        }
      },
      {
        id: 'h-flow',
        type: 'header',
        data: { text: '整體架構', level: 2 }
      },
      {
        id: 'flow-list',
        type: 'list',
        data: {
          style: 'ordered',
          items: [
            '使用者在網頁填寫表單、按下送出，前端把資料 <code>POST</code> 到 GAS 的網址。',
            'GAS 收到請求後自動執行寫好的 <code>doPost(e)</code> 函式，表單欄位會放在 <code>e.parameter</code> 裡。',
            '<code>doPost</code> 把資料整理成一列，寫進試算表最後一列的下方。',
            '回傳 <code>{ ok: true }</code> 的 JSON，前端依結果顯示成功或失敗訊息。'
          ]
        }
      },
      {
        id: 'h-sheet',
        type: 'header',
        data: { text: '建立試算表與 Apps Script', level: 2 }
      },
      {
        id: 'sheet-1',
        type: 'paragraph',
        data: {
          text: '新增一份 Google 試算表，在<b>第一列填入欄位名稱</b>，之後每一筆送出的資料會依序寫在下面。除了表單本身的欄位，建議在最前面加一欄「時間」，記錄每筆資料的送出時間，之後要統計或追蹤都很方便。試算表與工作表的名稱可以自由命名，不影響後續的程式。'
        }
      },
      {
        id: 'sheet-img',
        type: 'image',
        data: {
          file: { url: `${IMG}/01-create-sheet.webp`, width: 1200, height: 675 },
          caption: '建立試算表，第一列填入欄位名稱',
          alt: '從 Google 應用程式選單開啟試算表、建立新試算表，並在第一列輸入時間、姓名、公司等欄位名稱'
        }
      },
      {
        id: 'sheet-2',
        type: 'paragraph',
        data: {
          text: '接著從上方選單點選「擴充功能 → Apps Script」，會開啟一個新的 Apps Script 專案，接下來的程式就寫在這裡。'
        }
      },
      {
        id: 'sheet-img-2',
        type: 'image',
        data: {
          file: { url: `${IMG}/02-open-apps-script.webp`, width: 1200, height: 345 },
          caption: '擴充功能 → Apps Script',
          alt: '在試算表的擴充功能選單點選 Apps Script，開啟新的 Apps Script 專案'
        }
      },
      {
        id: 'h-dopost',
        type: 'header',
        data: { text: '撰寫 doPost：把資料寫進試算表', level: 2 }
      },
      {
        id: 'dopost-1',
        type: 'paragraph',
        data: {
          text: '把編輯器裡預設的 <code>myFunction</code> 刪掉，貼上以下程式：<code>SPREADSHEET_ID</code> 換成自己的試算表 ID；<code>FIELDS</code> 依照試算表欄位調整，順序必須和第一列一致，時間欄位除外。'
        }
      },
      {
        id: 'dopost-code',
        type: 'code',
        data: { language: 'js', filename: 'Apps Script：程式碼.gs', code: GAS_DO_POST }
      },
      {
        id: 'dopost-id',
        type: 'paragraph',
        data: {
          text: '<b><code>openById</code> 指定要寫入的試算表</b>：試算表 ID 位於網址的 <code>/d/</code> 與 <code>/edit</code> 之間，複製後貼進 <code>SPREADSHEET_ID</code>。用 ID 明確指定，一看就知道資料會寫到哪一份，Apps Script 專案不論是從試算表裡開啟、還是在 script.google.com 另外建立，都能正常運作。接著用 <code>getSheets()[0]</code> 取得第一個工作表頁籤。'
        }
      },
      {
        id: 'dopost-img-id',
        type: 'image',
        data: {
          file: { url: `${IMG}/03-spreadsheet-id.jpg`, width: 1400, height: 319 },
          caption: '試算表 ID 位於網址的 /d/ 與 /edit 之間',
          alt: '瀏覽器網址列中，試算表網址 /d/ 之後、/edit 之前的一段字串即為試算表 ID'
        }
      },
      {
        id: 'dopost-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            "<b>用 <code>FIELDS</code> 陣列對應欄位</b>：每個表單欄位的 <code>name</code> 屬性，就是 <code>e.parameter</code> 裡的鍵。用陣列依序取值，新增或調整欄位時只需改這一行，不必替每個欄位各寫一個變數。沒填的欄位用 <code>|| ''</code> 補成空字串，避免寫入 <code>undefined</code>。",
            "<b>時間在伺服器產生</b>：使用者電腦的時鐘可能不準，前端送來的值也可能被竄改過。<code>Utilities.formatDate</code> 搭配 <code>'Asia/Taipei'</code> 時區，產生固定格式的字串。",
            '<b><code>LockService</code> 避免資料互相覆蓋</b>：如果兩個人幾乎同時送出，兩個請求可能讀到同一個 <code>getLastRow()</code>，結果寫進同一列，後面那筆會蓋掉前面那筆。透過此行程式碼，同時間只有一個請求能寫入，其他請求排隊等待。',
            '<b>一次寫入整列</b>：<code>getRange(列, 欄, 列數, 欄數)</code> 選取新的一整列，<code>setValues</code> 一次寫入。若逐格呼叫 <code>setValue</code>，每次都是一趟對試算表的請求，欄位多的時候恐怕變慢。',
            "<b><code>setNumberFormat('@')</code> 保留開頭的 0</b>：試算表會把「0912345678」自動當成數字，開頭的 0 就不見了。<code>'@'</code> 代表純文字格式，寫入前先設定，電話、郵遞區號都會照原樣保存。",
            '<b>回傳 JSON</b>：<code>ContentService</code> 讓 GAS 回傳文字內容，設定成 JSON 格式後，前端就能用 <code>response.json()</code> 判斷成功與否。'
          ]
        }
      },
      {
        id: 'dopost-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '可否用更簡單的 appendRow？',
          message:
            '<code>sheet.appendRow(row)</code> 一行就能把資料加在最後一列，且本身就能避免同時寫入的問題。缺點是無法在寫入前設定格式，0 開頭的電話會被轉成數字。假如表單沒有這類欄位，或已經手動把那幾欄設成純文字，用 <code>appendRow</code> 就足夠。'
        }
      },
      {
        id: 'dopost-sheet-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '工作表也可以依名稱指定',
          message:
            "<code>getSheetByName('工作表1')</code> 可以依頁籤名稱指定工作表，試算表裡有多頁籤時很方便。缺點是頁籤一旦被改名程式就找不到，所以只有一個頁籤時用 <code>getSheets()[0]</code> 取第一個即可。"
        }
      },
      {
        id: 'dopost-active',
        type: 'warning',
        data: {
          tone: 'note',
          title: '補充：從試算表裡開啟的專案，也可以不填 ID',
          message:
            '從「擴充功能 → Apps Script」開啟的專案稱為<b>容器繫結指令碼</b>，它和該試算表已綁定、屬於那份，程式裡可以改用 <code>SpreadsheetApp.getActiveSpreadsheet()</code> 取得它所屬的試算表，省去填寫 ID。即使多份試算表時也不會搞混，因為每份試算表各自開啟的專案是分開的，各自部署、各自有一組網址。<br><br>' +
            '但這只適用於容器繫結指令碼：在 script.google.com 另外建立的獨立專案沒有所屬的試算表，<code>getActiveSpreadsheet()</code> 會得到 <code>null</code>。若希望同支程式寫入多份試算表就非得用 ID 指定。'
        }
      },
      {
        id: 'h-deploy',
        type: 'header',
        data: { text: '部署成網頁應用程式', level: 2 }
      },
      {
        id: 'deploy-1',
        type: 'paragraph',
        data: {
          text: '程式寫好後，要部署才會產生可以呼叫的網址。點選右上角「部署 → 新增部署作業」，在「選取類型」的齒輪選單中選擇「網頁應用程式」：'
        }
      },
      {
        id: 'deploy-img-1',
        type: 'image',
        data: {
          file: { url: `${IMG}/05-new-deployment.webp`, width: 1176, height: 400 },
          caption: '部署 → 新增部署作業 → 網頁應用程式',
          alt: '點選部署按鈕中的新增部署作業，在選取類型選單中選擇網頁應用程式'
        }
      },
      {
        id: 'deploy-2',
        type: 'paragraph',
        data: { text: '接著填寫部署設定，其中兩個選項決定了這支 API 能不能正常運作：' }
      },
      {
        id: 'deploy-img-2',
        type: 'image',
        data: {
          file: { url: `${IMG}/06-deploy-settings.webp`, width: 755, height: 591 },
          caption: '執行身分選「我」，存取權選「所有人」',
          alt: '新增部署作業視窗：說明欄填寫專案名稱，執行身分選擇我，誰可以存取選擇所有人'
        }
      },
      {
        id: 'deploy-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['設定', '選擇', '原因'],
            ['說明', '自由填寫', '方便日後在「管理部署作業」辨認'],
            ['執行身分', '我', '程式用自己帳號權限寫入試算表，填表的訪客不需有試算表的權限'],
            [
              '誰可以存取',
              '所有人',
              '訪客不必登入 Google 帳號就能發送表單；<br>若選其他選項，未登入的訪客會被導向登入頁'
            ]
          ]
        }
      },
      {
        id: 'deploy-3',
        type: 'paragraph',
        data: {
          text: '首次部署時，Google 會要求授權這個專案存取你的試算表，並可能出現「Google 尚未驗證這個應用程式」的警告。點選「進階 → 前往（專案名稱）」繼續授權即可。部署完成後會得到一組以 <code>/exec</code> 結尾的網址，此即前端要呼叫的 API 網址。'
        }
      },
      {
        id: 'deploy-img-3',
        type: 'image',
        data: {
          file: { url: `${IMG}/07-deploy-url.jpg`, width: 754, height: 418 },
          caption: '部署完成後取得網頁應用程式的網址',
          alt: '部署完成畫面，顯示部署作業 ID 與網頁應用程式網址，下方有複製按鈕'
        }
      },
      {
        id: 'deploy-warning',
        type: 'warning',
        data: {
          tone: 'warning',
          title: '此網址任何人皆可呼叫',
          message:
            '存取權設成「所有人」，代表只要知道網址，誰都可以送資料進去，而網址寫在前端程式裡，打開開發者工具就看得到。正式上線前，建議加上欄位驗證與防機器人機制，日後補充說明。'
        }
      },
      {
        id: 'h-front',
        type: 'header',
        data: { text: '前端送出表單', level: 2 }
      },
      {
        id: 'front-1',
        type: 'paragraph',
        data: {
          text: '表單每個欄位的 <code>name</code> 要和 Apps Script 裡 <code>FIELDS</code> 的值相同，GAS 才拿得到對應的資料：'
        }
      },
      {
        id: 'front-html',
        type: 'code',
        data: { language: 'html', filename: 'HTML', code: GAS_FORM_HTML }
      },
      {
        id: 'front-js',
        type: 'code',
        data: { language: 'js', filename: 'JS', code: GAS_FORM_JS }
      },
      {
        id: 'front-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '<b><code>Object.fromEntries(new FormData(form))</code></b>：<code>FormData</code> 一次讀出表單裡所有欄位，再用 <code>Object.fromEntries</code> 轉成一般物件，不必逐一寫 <code>name: form.name.value</code>。之後新增欄位，只要在 HTML 加 <code>input</code> 即可。',
            "<b><code>'Content-Type': 'application/x-www-form-urlencoded'</code></b>：axios 預設會把物件轉成 JSON 送出，但 JSON 會被 CORS 擋下。設定這個標頭後，axios 會自動把物件轉成 <code>name=…&amp;email=…</code> 的表單格式。為什麼一定要是這個格式，下一段說明。",
            '<b>檢查 <code>data.ok</code></b>：axios 只有在 HTTP 狀態碼是錯誤時才會進入 <code>catch</code>，但 GAS 的程式出錯時仍會回傳 200，所以要依照 <code>doPost</code> 回傳的 <code>ok</code> 判斷是否真的寫入成功。',
            '<b><code>isLoading</code> 與停用按鈕</b>：GAS 回應通常要一到數秒，使用者等不及很可能多按幾次。送出期間用 <code>isLoading</code> 擋掉重複送出，同時停用按鈕，讓使用者知道正在處理。',
            '<b><code>aria-live="polite"</code></b>：狀態文字改變時，螢幕閱讀器會念出「送出中」、「已送出」，看不到畫面的使用者也知道結果。'
          ]
        }
      },
      {
        id: 'h-cors',
        type: 'header',
        data: { text: '為什麼會被 CORS 擋下？', level: 2 }
      },
      {
        id: 'cors-1',
        type: 'paragraph',
        data: {
          text: '串接 GAS 最常踩到的坑，是請求被瀏覽器的 CORS(跨來源資源共用)擋下。原因在於瀏覽器把跨網域請求分成兩種：<b>簡單請求</b>會直接送出；其他請求則會先送 <code>OPTIONS</code> 的<b>預檢請求</b>，詢問伺服器是否允許。問題是 GAS 的網頁應用程式不會回應 <code>OPTIONS</code> 預檢，凡觸發預檢，請求就必定失敗。'
        }
      },
      {
        id: 'cors-2',
        type: 'paragraph',
        data: { text: '會不會觸發預檢，關鍵在於 <code>Content-Type</code>：' }
      },
      {
        id: 'cors-table',
        type: 'table',
        data: {
          withHeadings: true,
          content: [
            ['Content-Type', '會觸發預檢嗎', 'GAS 的 e.parameter 讀得到嗎'],
            ['<code>application/json</code>', '會', '讀不到'],
            ['<code>application/x-www-form-urlencoded</code>', '不會', '讀得到（本篇的做法）'],
            ['<code>text/plain</code>', '不會', '讀不到，要自己 <code>JSON.parse(e.postData.contents)</code>']
          ]
        }
      },
      {
        id: 'cors-3',
        type: 'paragraph',
        data: {
          text: '把 <code>Content-Type</code> 設成 <code>application/x-www-form-urlencoded</code> 一舉兩得：它是簡單請求，不會觸發預檢；GAS 也會自動把內容解析進 <code>e.parameter</code>。'
        }
      },
      {
        id: 'cors-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '在 Vue 專案裡送出',
          message:
            '以上 <code>handleSubmit</code> 可直接搬進 Vue 元件：表單綁定 <code>@submit.prevent="handleSubmit"</code>，<code>isLoading</code> 與狀態文字改成 <code>ref</code>，按鈕綁定 <code>:disabled="isLoading"</code>，表單模板與資料綁定後，不必再用 <code>querySelector</code> 抓元素。'
        }
      },
      {
        id: 'h-redeploy',
        type: 'header',
        data: { text: '修改程式後記得建立新版本', level: 2 }
      },
      {
        id: 'redeploy-1',
        type: 'paragraph',
        data: {
          text: '部署後的網址執行的是「部署當下的版本」。之後修改了程式，只按儲存是不會生效的，必須重新部署：點選「部署 → 管理部署作業」，按右上角的鉛筆圖示編輯，在「版本」下拉選單選擇<b>「建立新版本」</b>，再按部署。這樣網址不會改變，前端也不用跟著修改。'
        }
      },
      {
        id: 'redeploy-img',
        type: 'image',
        data: {
          file: { url: `${IMG}/08-new-version.webp`, width: 755, height: 591 },
          caption: '管理部署作業 → 編輯 → 版本選擇「建立新版本」',
          alt: '管理部署作業視窗，版本下拉選單選擇建立新版本，網址維持不變'
        }
      },
      {
        id: 'redeploy-tip',
        type: 'warning',
        data: {
          tone: 'tip',
          title: '開發時用測試部署，不用每次建立版本',
          message:
            '「部署 → 測試部署作業」會提供以 <code>/dev</code> 結尾的網址，改完存檔就能直接測試。不過這組網址只有登入、且有專案編輯權限的帳號能使用，只適合自己測試，正式網站仍然要用 <code>/exec</code> 的網址。'
        }
      },
      {
        id: 'h-check',
        type: 'header',
        data: { text: '送不出去時的檢查清單', level: 2 }
      },
      {
        id: 'check-list',
        type: 'list',
        data: {
          style: 'unordered',
          items: [
            '主控台出現 CORS 錯誤：檢查是否手動設定了 <code>Content-Type: application/json</code>。',
            '資料有寫入但欄位是空的：表單欄位的 <code>name</code> 和 <code>FIELDS</code> 不一致，或大小寫不同。',
            '已修改程式卻沒有效果：忘了「建立新版本」重新部署。',
            '想看錯誤訊息：在 Apps Script 左側的「執行作業」可以查看每次執行的紀錄與錯誤。'
          ]
        }
      },
      {
        id: 'next',
        type: 'paragraph',
        data: {
          text: '到這裡，表單送出的資料就會逐一匯入試算表裡，行銷或客服皆可直接查看、篩選、匯出。下一篇<a href="/articles/gas-form-advanced">進階篇</a>會說明如何用 <code>doGet</code> 把資料讀出來做成簡易後台，以及正式上線前一定要處理的事：保護名單個資、防止機器人灌資料與用量限制。'
        }
      }
    ]
  }
}

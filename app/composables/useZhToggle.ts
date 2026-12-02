import { ref } from 'vue'

/**
 * 首頁中文副摘要的顯示控制（搭配 .zh-fade 樣式，見 assets/css/main.css）：
 * 英文標題或段落以 useTextScramble 解碼，showAfter 收到 setText 回傳的 Promise，解碼完成後才把 shown 設為 true（淡入）；
 * hide 在英文開始解散、區塊退場時呼叫，立即淡出。
 * 解碼中途被捲走時，舊的 Promise 以 token 判斷作廢，避免離開該區塊後中文才冒出來。
 */
export const useZhToggle = () => {
  const shown = ref(false)
  let token = 0

  const showAfter = (decoded: Promise<unknown>) => {
    const current = ++token
    decoded.then(() => {
      if (current === token) shown.value = true
    })
  }

  const hide = () => {
    token++
    shown.value = false
  }

  return { shown, showAfter, hide }
}

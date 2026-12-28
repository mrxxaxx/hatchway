import { IN_FNOS, signedOut } from './host'
import { ask } from './hosts'
import { closeMenu } from './menu'
import { clearAll } from './tabs'

const CHECK_INTERVAL = 10000
const GATEWAY_CACHE_MS = 75000
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

// 没登录时网关对任何地址都回 200 和这句话。连不上、应用在重启都不算退出，按 unsure 算
async function signedIn(unsure = true) {
  try {
    const r = await fetch(`${location.pathname.replace(/\/+$/, '')}/token`, { cache: 'no-store' })
    if (r.status === 401 || r.status === 403 || (await r.text()).trim() === 'invalid token') return false
    return r.ok || unsure
  } catch { return unsure }
}
async function whoami() {
  try { return (await ask('whoami'))('user')[0]?.[0] ?? '' } catch { return '' }
}

const SIGN_IN_MARK = 'fnos-Secret'
const marked = () => { try { return localStorage.getItem(SIGN_IN_MARK) !== null } catch { return false } }
let markSeen = false
let signedOutSince = 0
const GATEWAY_OK = 'hatchway-ok'

export function confirmSignedIn() {
  try {
    if (marked()) sessionStorage.removeItem(GATEWAY_OK)
    else if (!IN_FNOS && localStorage.getItem('fnos-RSAPub') !== null && !sessionStorage.getItem(GATEWAY_OK)) {
      markSeen = true
      signedOutSince = Date.now()
      signedOut.value = true
    }
  } catch {}
  return !signedOut.value
}

function leave() {
  closeMenu()
  signedOutSince = Date.now()
  signedOut.value = true
  clearAll()
}
const back = async () => (!markSeen || marked()) && await signedIn(false)
let user = '', busy = false
async function check(who: boolean) {
  if (busy) return
  busy = true
  try {
    if (signedOut.value) {
      if (await back()) location.reload()
      else if (!marked() && Date.now() - signedOutSince > GATEWAY_CACHE_MS && await signedIn(false)) {
        try { sessionStorage.setItem(GATEWAY_OK, '1') } catch { return }
        location.reload()
      }
      return
    }
    markSeen ||= marked()
    if (!(await signedIn()) && (await wait(2000), !(await signedIn()))) { leave(); return }
    if (!who) return
    const now = await whoami()
    if (user && now && now !== user) leave()
    user ||= now
  } finally { busy = false }
}

export function watchLogin() {
  check(true)
  setInterval(() => check(false), CHECK_INTERVAL)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(true) })
  window.addEventListener('storage', async (e) => {
    if (e.key !== SIGN_IN_MARK && e.key !== null) return
    if (signedOut.value) { check(false); return }
    if (e.newValue !== null) { check(true); return }
    if (!markSeen) return
    await wait(500)
    if (!marked() && !signedOut.value) leave()
  })
}
// 去 fnOS 登录页，登录后回到这里。redirect_uri 是 fnOS 自己的页面在用的，官方文档没写；
// 万一以后失效，也只是登录后停在桌面
export async function signIn() {
  if (await back()) location.reload()
  else location.href = `/login?redirect_uri=${encodeURIComponent(location.pathname + location.search)}`
}

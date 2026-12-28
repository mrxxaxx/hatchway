import { cfg } from './config'
import { signedOut } from './host'
import { panes } from './tabs'

const STORE = 'hatchway-active'
let last = Date.now(), lastSaved = 0

function touch() {
  last = Date.now()
  if (last - lastSaved < 5000) return
  lastSaved = last
  try { localStorage.setItem(STORE, String(last)) } catch {}
}
export function watchUse(win: Window) {
  for (const type of ['keydown', 'pointerdown', 'pointermove', 'wheel']) win.addEventListener(type, touch, { capture: true, passive: true })
}
function lastUse(now: number) {
  let other = 0
  try { other = Number(localStorage.getItem(STORE)) || 0 } catch {}
  return Math.max(last, other > now ? 0 : other)
}

function check() {
  if (!cfg.idle || signedOut.value) return
  const now = Date.now(), used = lastUse(now)
  for (const pane of panes.value) {
    if (!pane.connected || !pane.promptSince || pane.hasJobs || now - Math.max(used, pane.promptSince) < cfg.idle * 60000) continue
    pane.idledOut = true
    pane.disconnect?.()
  }
}
export function watchIdle() {
  watchUse(window)
  setInterval(check, 30000)
  document.addEventListener('visibilitychange', check)
}

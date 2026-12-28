import { ref } from 'vue'
import { phone } from './host'
import { step, terms } from './tabs'

export const swipeOffset = ref(0)

export const SWIPE_DISTANCE = 56
const SYSTEM_GESTURE_EDGE = 24
const LONG_PRESS_MS = 400

export function watchSwipe(win: Window) {
  let from: { x: number; y: number; at: number } | undefined, sideways = false
  const reset = () => {
    from = undefined
    sideways = false
    swipeOffset.value = 0
  }
  const on = (type: 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel', run: (e: TouchEvent) => void) =>
    win.addEventListener(type, run, { capture: true, passive: false })

  on('touchstart', (e) => {
    reset()
    const t = e.touches[0]
    if (!phone.value || e.touches.length > 1 || terms.value.length < 2) return
    if (t.clientX < SYSTEM_GESTURE_EDGE || t.clientX > win.innerWidth - SYSTEM_GESTURE_EDGE) return
    from = { x: t.clientX, y: t.clientY, at: e.timeStamp }
  })
  on('touchmove', (e) => {
    if (!from) return
    if (e.touches.length > 1) { reset(); return }
    const x = e.touches[0].clientX - from.x, y = e.touches[0].clientY - from.y
    if (!sideways) {
      if (Math.hypot(x, y) < 10) return
      if (Math.abs(x) < Math.abs(y) * 1.5 || e.timeStamp - from.at > LONG_PRESS_MS) { from = undefined; return }
      sideways = true
    }
    e.preventDefault()
    e.stopImmediatePropagation()
    swipeOffset.value = x
  })
  on('touchend', (e) => {
    const x = swipeOffset.value, moved = sideways
    reset()
    if (!moved) return
    e.preventDefault()
    if (Math.abs(x) >= SWIPE_DISTANCE) step(x < 0 ? 1 : -1)
  })
  on('touchcancel', reset)
}

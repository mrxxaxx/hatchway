import { ref, shallowRef } from 'vue'
import { TrimApp } from '@trimjs/web-app'

export const MAC = /Mac|iPhone|iPad/.test(navigator.platform)
export const IN_FNOS = window.parent !== window

export const signedOut = ref(false)

// 有些安卓手机谎称有鼠标（hover:hover），所以还要看指针粗细。和样式里一致
const small = matchMedia('((hover:none) or (pointer:coarse)) and ((max-width:700px) or (max-device-width:500px) or (max-device-height:500px))')
export const phone = ref(small.matches)
small.addEventListener('change', () => { phone.value = small.matches })
const roomy = matchMedia('(min-width:701px)')
export const wide = ref(roomy.matches)
roomy.addEventListener('change', () => { wide.value = roomy.matches })
const pointer = matchMedia('(hover:hover) and (pointer:fine)')
export const mouse = ref(pointer.matches)
pointer.addEventListener('change', () => { mouse.value = pointer.matches })

const dark = matchMedia('(prefers-color-scheme: dark)')
export const isDark = ref(dark.matches)
export const sdk = shallowRef<TrimApp>()

export async function followHost() {
  let hosted = false
  dark.addEventListener('change', () => { if (!hosted) isDark.value = dark.matches })
  try {
    const app = new TrimApp()
    await app.ready()
    if (app.isStandaloneWeb) return
    sdk.value = app
    const sync = async () => { isDark.value = (await app.getPlatformConfig()).theme === 'dark' }
    await sync()
    hosted = true
    const again = () => { sync().catch(() => {}) }
    if (app.isWeb) await app.$on('os/theme', again)
    else {
      dark.addEventListener('change', again)
      document.addEventListener('visibilitychange', () => { if (!document.hidden) again() })
    }
  } catch {}
}

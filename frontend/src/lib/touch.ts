import { reactive } from 'vue'
import { mouse } from './host'
import { active } from './tabs'

export const mods = reactive({ ctrl: false, alt: false })
const release = () => { mods.ctrl = mods.alt = false }

// 系统键盘打的字不一定有按键事件（安卓的输入法只给文字），所以在发给 ttyd 之前改（见 terminal.ts）
export function modify(text: string) {
  if ((!mods.ctrl && !mods.alt) || text.length !== 1) return text
  let c = text
  if (mods.ctrl) {
    if (c >= '@' && c <= '~') c = String.fromCharCode(c.charCodeAt(0) & 31)
    else if (c === ' ') c = '\0'
    else if (c === '/') c = '\x1f'
  }
  if (mods.alt) c = `\x1b${c}`
  release()
  return c
}

export interface Key {
  name: string
  label?: string
  text?: string
  code?: string
  num?: number
  mod?: 'ctrl' | 'alt'
}
export const KEYS: Key[] = [
  { name: 'Esc', text: '\x1b' }, { name: 'Tab', text: '\t' }, { name: 'Ctrl', mod: 'ctrl' }, { name: 'Alt', mod: 'alt' },
  { name: '←', label: '左', code: 'D' }, { name: '↑', label: '上', code: 'A' }, { name: '↓', label: '下', code: 'B' }, { name: '→', label: '右', code: 'C' },
  { name: '/', text: '/' }, { name: '-', text: '-' }, { name: '|', text: '|' }, { name: '~', text: '~' },
  { name: 'Home', code: 'H' }, { name: 'End', code: 'F' }, { name: 'PgUp', num: 5 }, { name: 'PgDn', num: 6 },
]
export const repeats = (key: Key) => !!(key.code || key.num)

export function press(key: Key) {
  const term = active.value?.term
  if (!term) return
  if (key.mod) { mods[key.mod] = !mods[key.mod]; return }
  if (key.text) { term.input(key.text); return }
  const m = 1 + (mods.alt ? 2 : 0) + (mods.ctrl ? 4 : 0)
  release()
  if (key.num) term.input(m > 1 ? `\x1b[${key.num};${m}~` : `\x1b[${key.num}~`)
  else if (m > 1) term.input(`\x1b[1;${m}${key.code}`)
  else term.input(`\x1b${term.modes.applicationCursorKeysMode ? 'O' : '['}${key.code}`)
}

export function watchKeyboard() {
  const view = window.visualViewport
  if (!view) return
  const fit = () => {
    if (mouse.value || Math.abs(view.scale - 1) > 0.01) return
    document.documentElement.style.setProperty('--h', `${view.height}px`)
    window.scrollTo(0, 0)
  }
  view.addEventListener('resize', fit)
  view.addEventListener('scroll', fit)
}

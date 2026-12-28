import { computed, reactive } from 'vue'
import { IN_FNOS } from './host'
import { THEMES } from './themes'

export interface Config {
  theme: string
  fontFamily: string
  fontSize: number
  lineHeight: number
  padding: number
  cursorStyle: 'block' | 'bar' | 'underline'
  cursorBlink: boolean
  scrollback: number
  autoCopy: boolean
  confirmClose: boolean
  onExit: 'close' | 'keep'
  idle: number
  titleMode: 'auto' | 'fixed'
  tabName: string
  newDir: 'same' | 'home'
  keys: Record<string, string>
  layout: 'auto' | 'side' | 'top'
  sideWidth: number
  sideOpen: boolean
  shell: string
}

export const DEFAULTS: Readonly<Config> = {
  theme: 'fnOS', fontFamily: '', fontSize: 14, lineHeight: 1.2, padding: 12, cursorStyle: 'block', cursorBlink: true,
  scrollback: 10000, autoCopy: false, confirmClose: true, onExit: 'close', idle: 30, titleMode: 'auto', tabName: '', newDir: 'same',
  keys: {}, layout: 'auto', sideWidth: 240, sideOpen: true, shell: '',
}
const STORE = 'hatchway'

function load(): Config {
  const out: Record<string, unknown> = { ...DEFAULTS }
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '{}')
    for (const [k, v] of Object.entries(DEFAULTS)) if (typeof saved[k] === typeof v) out[k] = saved[k]
  } catch {}
  if (!((out.theme as string) in THEMES)) out.theme = DEFAULTS.theme
  out.keys = Object.fromEntries(Object.entries(out.keys || {}).filter(([, v]) => typeof v === 'string'))
  return out as unknown as Config
}

export const cfg = reactive(load())
window.addEventListener('storage', (e) => { if (e.key === STORE || e.key === null) Object.assign(cfg, load()) })

function save() {
  try { localStorage.setItem(STORE, JSON.stringify(cfg)) } catch {}
}
export function set<K extends keyof Config>(key: K, value: Config[K]) {
  (cfg as Config)[key] = value
  save()
}
export function reset() {
  Object.assign(cfg, DEFAULTS, { keys: {} })
  save()
}

export const side = computed(() => (cfg.layout === 'auto' ? !IN_FNOS : cfg.layout === 'side'))

const FONT ='"Cascadia Mono", Consolas, "SF Mono", Menlo, "DejaVu Sans Mono", "Liberation Mono", monospace'
export const family = computed(() => (cfg.fontFamily ? `"${cfg.fontFamily.replace(/["\\]/g, '')}", ${FONT}` : FONT))

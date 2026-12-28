import { reactive } from 'vue'
import { cfg, DEFAULTS, set } from './config'
import { canRead, copy, paste } from './clipboard'
import { openFind, seek } from './find'
import { IN_FNOS, MAC, signedOut } from './host'
import { togglePalette } from './palette'
import { again, paletteOpen, canHide, closeCurrent, pendingClose, current, renamingTab, goto, move, near, openHosts, openInBrowser, hidden, openSettings, shown, single, toggleSide, turn } from './tabs'
import type { Term } from '../types'

interface Action {
  name: string
  key: string
  mac: string
  run?: (n: number) => void
  when?: () => boolean
  term?: (term: Term) => void
  scroll?: true
}
const zoom = (n: number) => set('fontSize', Math.min(40, Math.max(8, cfg.fontSize + n)))
const isSplit = () => shown.value.length > 1
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen().catch(() => {})
}

export const GROUPS: Record<string, Record<string, Action>> = {
  '剪贴板': {
    copy: { name: '复制', key: 'Ctrl+Shift+KeyC', mac: 'Meta+KeyC' },
    paste: { name: '粘贴', key: 'Ctrl+Shift+KeyV', mac: 'Meta+KeyV' },
    all: { name: '全选', key: 'Ctrl+Shift+KeyA', mac: 'Meta+KeyA', term: (t) => t.selectAll() },
  },
  '标签': {
    open: { name: '新建或切换终端', key: 'Alt+Shift+KeyT', mac: 'Alt+Shift+KeyT', run: togglePalette },
    here: { name: '再开一个一样的', key: 'Alt+Shift+KeyD', mac: 'Alt+Shift+KeyD', run: () => again() },
    ...(IN_FNOS ? { browser: { name: '在浏览器标签页中打开', key: 'Alt+Shift+KeyO', mac: 'Alt+Shift+KeyO', run: openInBrowser } } : {}),
    ssh: { name: 'SSH 主机', key: 'Alt+Shift+KeyS', mac: 'Alt+Shift+KeyS', run: openHosts },
    close: { name: '关闭当前终端', key: 'Alt+Shift+KeyW', mac: 'Alt+Shift+KeyW', run: closeCurrent },
    next: { name: '下一个标签', key: 'Alt+Shift+ArrowRight', mac: 'Alt+Shift+ArrowRight', run: () => turn(1) },
    prev: { name: '上一个标签', key: 'Alt+Shift+ArrowLeft', mac: 'Alt+Shift+ArrowLeft', run: () => turn(-1) },
    nth: { name: '切换到第几个标签', key: 'Alt+Digit1', mac: 'Meta+Digit1', run: goto },
    right: { name: '标签往后移', key: 'Alt+Shift+PageDown', mac: 'Alt+Shift+PageDown', run: () => move(1) },
    left: { name: '标签往前移', key: 'Alt+Shift+PageUp', mac: 'Alt+Shift+PageUp', run: () => move(-1) },
    rename: { name: '重命名标签', key: '', mac: '', run: () => { if (!single.value && !hidden.value && !current.value!.page) renamingTab.value = current.value } },
  },
  '分屏': {
    splitright: { name: '向右分屏', key: 'Alt+Shift+Equal', mac: 'Alt+Shift+Equal', run: () => again('row') },
    splitdown: { name: '向下分屏', key: 'Alt+Shift+Minus', mac: 'Alt+Shift+Minus', run: () => again('col') },
    goleft: { name: '到左边一格', key: 'Alt+ArrowLeft', mac: 'Alt+ArrowLeft', when: isSplit, run: () => near('row', -1) },
    goright: { name: '到右边一格', key: 'Alt+ArrowRight', mac: 'Alt+ArrowRight', when: isSplit, run: () => near('row', 1) },
    goup: { name: '到上面一格', key: 'Alt+ArrowUp', mac: 'Alt+ArrowUp', when: isSplit, run: () => near('col', -1) },
    godown: { name: '到下面一格', key: 'Alt+ArrowDown', mac: 'Alt+ArrowDown', when: isSplit, run: () => near('col', 1) },
  },
  '查找': {
    find: { name: '查找', key: 'Ctrl+Shift+KeyF', mac: 'Meta+KeyF', run: openFind },
    after: { name: '下一个结果', key: 'Ctrl+Shift+KeyG', mac: 'Meta+KeyG', run: () => seek(1) },
    before: { name: '上一个结果', key: 'Ctrl+Shift+KeyH', mac: 'Shift+Meta+KeyG', run: () => seek(-1) },
  },
  '滚动': {
    pageup: { name: '向上翻页', key: 'Shift+PageUp', mac: 'Shift+PageUp', scroll: true, term: (t) => t.scrollPages(-1) },
    pagedown: { name: '向下翻页', key: 'Shift+PageDown', mac: 'Shift+PageDown', scroll: true, term: (t) => t.scrollPages(1) },
    lineup: { name: '向上一行', key: 'Ctrl+Shift+ArrowUp', mac: 'Ctrl+Shift+ArrowUp', scroll: true, term: (t) => t.scrollLines(-1) },
    linedown: { name: '向下一行', key: 'Ctrl+Shift+ArrowDown', mac: 'Ctrl+Shift+ArrowDown', scroll: true, term: (t) => t.scrollLines(1) },
    top: { name: '到最上面', key: 'Shift+Home', mac: 'Shift+Home', scroll: true, term: (t) => t.scrollToTop() },
    bottom: { name: '到最下面', key: 'Shift+End', mac: 'Shift+End', scroll: true, term: (t) => t.scrollToBottom() },
    clear: { name: '清空历史输出', key: 'Ctrl+Shift+KeyK', mac: 'Meta+KeyK', term: (t) => t.clear() },
    reset: { name: '重置终端', key: '', mac: '', term: (t) => t.reset() },
  },
  '显示': {
    bigger: { name: '放大字号', key: 'Ctrl+Equal', mac: 'Meta+Equal', run: () => zoom(1) },
    smaller: { name: '缩小字号', key: 'Ctrl+Minus', mac: 'Meta+Minus', run: () => zoom(-1) },
    normal: { name: '恢复默认字号', key: 'Ctrl+Digit0', mac: 'Meta+Digit0', run: () => set('fontSize', DEFAULTS.fontSize) },
    ...(document.fullscreenEnabled ? { full: { name: '全屏', key: 'F11', mac: 'Ctrl+Meta+KeyF', run: fullscreen } } : {}),
    sidebar: { name: '收起或显示侧栏', key: 'Alt+Shift+KeyB', mac: 'Alt+Shift+KeyB', when: () => canHide.value, run: toggleSide },
    settings: { name: '设置', key: 'Ctrl+Comma', mac: 'Meta+Comma', run: openSettings },
  },
}
const ACTIONS: Record<string, Action> = Object.assign({}, ...Object.values(GROUPS))
const IDS = Object.keys(ACTIONS)
const PASTES = MAC ? ['Meta+KeyV'] : ['Ctrl+KeyV', 'Ctrl+Shift+KeyV', 'Shift+Insert']
const RESERVED = /^(Ctrl|Ctrl\+Shift|Meta|Shift\+Meta)\+(Key[TNW]|Tab)$/

const defaultKey = (id: string) => ACTIONS[id][MAC ? 'mac' : 'key']
const keyOf = (id: string) => cfg.keys[id] ?? defaultKey(id)

function combo(e: KeyboardEvent) {
  const code = ({ NumpadAdd: 'Equal', NumpadSubtract: 'Minus', Numpad0: 'Digit0' } as Record<string, string>)[e.code] || e.code
  if (!code || /^(Control|Shift|Alt|Meta|OS)/.test(code) || e.isComposing) return ''
  return [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Meta', code].filter(Boolean).join('+')
}
const SIGNS: Record<string, string> = {
  Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', Backquote: '`',
  Minus: '-', Equal: '=', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: '空格',
  Meta: MAC ? 'Cmd' : 'Win', Alt: MAC ? 'Option' : 'Alt',
}
const caps = (keys: string) => (keys ? keys.split('+').map((k) => SIGNS[k] || k.replace(/^(Key|Digit)/, '')) : [])
const show = (keys: string) => caps(keys).join('+')
export const capsOf = (id: string) => caps(keyOf(id)).map((k) => (id === 'nth' && k === '1' ? '1…9' : k))
export const hint = (id: string) => capsOf(id).join('+')
export const pasteHint = () => (canRead || PASTES.includes(keyOf('paste')) ? hint('paste') : show(PASTES.at(-1)!))

const first = (keys: string) => keys.replace(/Digit[1-9]$/, 'Digit1')
const bound = (id: string, keys: string) => keyOf(id) === (id === 'nth' ? first(keys) : keys)

export function listen(win: Window, tab?: { term?: Term } & Parameters<typeof copy>[0]) {
  win.addEventListener('keydown', (e) => {
    if (signedOut.value) return
    if (recorder.id) { record(e); return }
    const pressed = combo(e)
    if (!pressed) return
    let id = IDS.find((k) => bound(k, pressed))
    if (!id && !MAC && pressed === 'Ctrl+Insert') id = 'copy'
    if (!id) return
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation() }
    const term = tab?.term

    if (id === 'copy' || id === 'paste') {
      if (!tab || !term) return
      if (id === 'paste') {
        if (PASTES.includes(pressed)) { e.stopImmediatePropagation(); return }
        stop()
        paste(tab)
        return
      }
      if (pressed !== 'Ctrl+Shift+KeyC' && !term.hasSelection()) return
      stop()
      copy(tab)
      if (pressed === 'Ctrl+KeyC') term.clearSelection()
      return
    }

    const action = ACTIONS[id]
    if (pendingClose.value || (paletteOpen.value && id !== 'open')) { stop(); return }
    if (action.when && !action.when()) return
    if (action.term) {
      if (!term) return
      if (action.scroll && term.buffer.active.type === 'alternate') return
      stop()
      action.term(term)
    } else {
      stop()
      action.run!(Number(pressed.at(-1)))
    }
  }, true)
}

export const recorder = reactive({ id: '', noteId: '', note: '' })

function say(id = '', note = '') { recorder.noteId = id; recorder.note = note }
export function startRecord(id: string) {
  recorder.id = id
  say(id, '按下新的组合键；Esc 取消，退格键清除')
}
export function stopRecord() {
  recorder.id = ''
  say()
}
export function restore(id: string) {
  const used = clash(id, defaultKey(id))
  if (used) { say(id, used); return }
  const { [id]: _, ...rest } = cfg.keys
  set('keys', rest)
  say()
}

function clash(id: string, value: string) {
  if (!value) return ''
  const other = IDS.find((k) => k !== id && (bound(k, value) || (id === 'nth' && first(keyOf(k)) === value)))
  return other ? `${show(value)} 已经用于“${ACTIONS[other].name}”` : ''
}
function problem(id: string, value: string) {
  if (id === 'nth' && !value.endsWith('+Digit1')) return '要用 Ctrl 或 Alt 加一个数字，按 1 就行'
  if (!/Ctrl|Alt|Meta|^(Shift\+)?F\d+$|^Shift\+(Page|Home|End|Arrow|Insert)/.test(value)) return '要带上 Ctrl 或 Alt，否则会影响打字'
  if (!MAC && ((value === 'Shift+Insert' && id !== 'paste') || (value === 'Ctrl+Insert' && id !== 'copy'))) return `${show(value)} 固定用于复制粘贴`
  if (RESERVED.test(value)) return `${show(value)} 被浏览器占用，网页用不了`
  if (value === 'Ctrl+KeyC' && id !== 'copy') return 'Ctrl+C 要留给中断程序，只能设成复制'
  if (id === 'paste' && !canRead && !PASTES.includes(value)) return `用 HTTP 打开时，粘贴只能选 ${PASTES.map(show).join('、')}`
  return clash(id, value)
}
function record(e: KeyboardEvent) {
  e.preventDefault()
  e.stopImmediatePropagation()
  const { id } = recorder
  const value = id === 'nth' ? first(combo(e)) : combo(e)
  if (!value) return
  if (value === 'Escape') { stopRecord(); return }
  const clear = value === 'Backspace' || value === 'Delete'
  const wrong = clear ? '' : problem(id, value)
  if (wrong) { say(id, `${wrong}，换一个试试`); return }
  set('keys', { ...cfg.keys, [id]: clear ? '' : value })
  stopRecord()
}

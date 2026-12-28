import { watch } from 'vue'

const OSC_DIR = 7, OSC_SSH_STATE = 7337, OSC_JOBS = 7338
import { cfg, family } from './config'
import { decode } from './fail'
import { isSelecting } from './find'
import { refresh } from './hosts'
import { watchUse } from './idle'
import { closeMenu, termMenu } from './menu'
import { home } from './recent'
import { listen } from './shortcuts'
import { watchSwipe } from './swipe'
import { active, dropPane, EDIT, focus, panes, setTitle, touched, type Pane } from './tabs'
import { palette, xtermTheme } from './themes'
import { modify } from './touch'

const byWin = (win: Window) => panes.value.find((p) => p.frame?.contentWindow === win)

export function paint(el: HTMLElement) {
  const { background, foreground } = palette(cfg.theme)
  el.style.setProperty('--tbg', background)
  el.style.setProperty('--tfg', foreground)
  el.style.setProperty('--pad', `${cfg.padding}px`)
}

const options = () => ({
  fontSize: cfg.fontSize, lineHeight: cfg.lineHeight, cursorStyle: cfg.cursorStyle, cursorBlink: cfg.cursorBlink,
  scrollback: cfg.scrollback, fontFamily: family.value, theme: xtermTheme(cfg.theme),
})
function configure(pane: Pane) {
  if (!pane.term) return
  paint(pane.frame!.contentDocument!.documentElement)
  Object.assign(pane.term.options, options())
  pane.term.fit()
}

export function install() {
  watch(() => [options(), cfg.padding], () => panes.value.forEach(configure))

  window.hatchway = {
    autoCopy: () => cfg.autoCopy && !isSelecting(),
    modify,
    prepare: (win) => paint(win.document.documentElement),
    ready(win) {
      const pane = byWin(win)
      if (!pane) return
      const term = pane.term = win.term
      term.textarea!.setAttribute('writingsuggestions', 'false')
      term.onTitleChange((title) => setTitle(pane, title))
      term.parser.registerOscHandler(OSC_DIR, (data) => {
        const m = /^file:\/\/([^/]*)(\/.*)$/.exec(data)
        if (!m || pane.ssh) return true
        const first = !pane.host
        pane.host ||= m[1]
        if (m[1] === pane.host) try { pane.dir = decodeURIComponent(m[2]) } catch {}
        if (first && (!pane.arg || pane.arg.endsWith('|'))) home.value ||= pane.dir
        return true
      })
      if (!pane.ssh) term.parser.registerOscHandler(OSC_JOBS, (data) => { pane.hasJobs = data !== '0'; return true })
      if (pane.ssh) term.parser.registerOscHandler(OSC_SSH_STATE, (data) => {
        const [what, text = '', more = ''] = data.split(';')
        pane.trustPrompt = what === 'trust' ? decode(text) : ''
        pane.failReason = what === 'fail' ? decode(text) : ''
        if (what === 'fail' || what === 'lost') pane.hostKeyChanged = more === 'renew'
        pane.connectionLost = what === 'lost'
        return true
      })
      pane.disconnect = () => win.hang()
      pane.pressEnter = () => term.textarea!.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true }))
      watchUse(win)
      watchSwipe(win)
      listen(win, pane)
      win.addEventListener('focus', () => touched(pane))
      win.addEventListener('pointerdown', () => { closeMenu(); touched(pane) }, true)
      win.addEventListener('contextmenu', (e) => {
        if (term.modes.mouseTrackingMode !== 'none' && !e.shiftKey) return
        e.preventDefault()
        e.stopImmediatePropagation()
        touched(pane)
        const box = pane.frame!.getBoundingClientRect()
        termMenu(pane, box.left + e.clientX, box.top + e.clientY)
      }, true)
      configure(pane)
      if (pane === active.value && document.activeElement === document.body) focus()
    },
    opened(win) {
      const pane = byWin(win)
      if (!pane) return
      pane.connected = true
      pane.idledOut = false
    },
    closed(win, code, ms) {
      const pane = byWin(win)
      if (!pane) return
      pane.connected = false
      pane.trustPrompt = pane.failReason = ''
      pane.connectionLost = false
      pane.promptSince = 0
      pane.hasJobs = true
      if (pane.idledOut) {
        setTimeout(() => { for (const el of pane.term?.element?.children ?? []) if (el.textContent === '按回车重新打开') el.remove() })
        return
      }
      if (pane.arg === EDIT) refresh()
      if (code === 1000 && ms > 1500 && cfg.onExit === 'close') setTimeout(() => dropPane(pane))
    },
  }
}

import type { Bridge, TermWindow } from './types'

export function startTerminal(shell: Bridge) {
  const win = window as unknown as TermWindow
  const text = (id: string) => document.getElementById(id)!.textContent
  const css = document.createElement('style')
  const js = document.createElement('script')
  css.textContent = `${text('ttyd-css')}
html,body{background:var(--tbg)}
#terminal-container .terminal{padding:var(--pad,12px);height:calc(100% - 2*var(--pad,12px))}
.xterm .xterm-viewport{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--tfg) 30%,transparent) transparent}
@media (hover:none),(pointer:coarse){
body{touch-action:pan-y pinch-zoom}
.xterm .xterm-helper-textarea{font-size:16px}}`
  js.textContent = text('ttyd-js')
  for (const el of document.querySelectorAll('style')) el.remove()
  document.body.replaceChildren()
  document.head.append(css)

  const Native = window.WebSocket
  window.WebSocket = class extends Native {
    constructor(url: string | URL, protocols?: string | string[]) {
      super(url, protocols)
      const since = Date.now()
      win.hang = () => this.close(1000)
      this.addEventListener('open', () => shell.opened(win))
      this.addEventListener('close', (e) => shell.closed(win, e.code, Date.now() - since))
    }
    send(data: string | ArrayBufferLike | Blob | ArrayBufferView<ArrayBuffer>) {
      if (data instanceof Uint8Array && data.length === 2 && data[0] === 48) {
        const c = String.fromCharCode(data[1]), text = shell.modify(c)
        if (text !== c) data = Uint8Array.from(`0${text}`, (ch) => ch.charCodeAt(0))
      }
      super.send(data as Uint8Array<ArrayBuffer>)
    }
  }
  // ttyd 一选中文字就 execCommand('copy')。没开“选中即复制”时让它抛错，ttyd 会捕获并跳过
  const exec = document.execCommand.bind(document)
  win.copyNow = () => exec('copy')
  document.execCommand = (cmd, ...rest) => {
    if (cmd === 'copy' && !shell.autoCopy()) throw new Error('autoCopy off')
    return exec(cmd, ...rest)
  }

  shell.prepare(win)
  document.body.append(js)
  const wait = setInterval(() => {
    if (!win.term?.element) return
    clearInterval(wait)
    shell.ready(win)
  }, 30)
}

import { computed, reactive } from 'vue'
import { encodeArg, openHosts, panes, type Pane } from './tabs'

const FIELDS = ['addr', 'user', 'port', 'key', 'jump', 'group', 'color', 'cmd'] as const
export type Fields = Record<'name' | (typeof FIELDS)[number], string>
export interface Host extends Fields {
  target: string
  kind: 'own' | 'home' | ''
  saved: boolean
}
export interface Known {
  raw: string
  name: string
  type: string
  print: string
}
export const hosts = reactive({
  list: [] as Host[],
  known: [] as Known[],
  keys: [] as string[],
  state: 'loading' as 'loading' | 'ok' | 'error',
})
export const COLORS: Record<string, [name: string, value: string]> = {
  '': ['灰', '#6b7280'], blue: ['蓝', '#0066ff'], green: ['绿', '#2ebd59'], orange: ['橙', '#f59e0b'], red: ['红', '#e5484d'], purple: ['紫', '#8b5cf6'],
}
export const paintOf = (color: string) => (COLORS[color] ?? COLORS[''])[1]
export const colorOf = (pane?: Pane) => {
  const color = pane?.ssh && hosts.list.find((h) => h.name === pane.ssh)?.color
  return color ? paintOf(color) : ''
}
export const connected = computed(() => new Set(panes.value.filter((p) => p.ssh && p.connected && !p.trustPrompt && !p.failReason && !p.connectionLost).map((p) => p.ssh)))

const base64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)))

export async function ask(arg: string, secret = '') {
  const base = location.pathname.replace(/\/+$/, '')
  const { token } = await (await fetch(`${base}/token`)).json()
  const ws = new WebSocket(`${location.origin.replace(/^http/, 'ws')}${base}/ws?${encodeArg(arg)}`, ['tty'])
  ws.binaryType = 'arraybuffer'
  const OUTPUT = '0'.charCodeAt(0)
  const utf8 = new TextDecoder(), send = (s: string) => ws.send(new TextEncoder().encode(s))
  let text = ''
  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => ws.close(), 15000)
    ws.onopen = () => send(JSON.stringify({ AuthToken: token, columns: 500, rows: 50 }))
    ws.onmessage = ({ data }) => {
      const bytes = new Uint8Array(data as ArrayBuffer)
      if (bytes[0] !== OUTPUT) return
      text += utf8.decode(bytes.subarray(1), { stream: true })
      if (secret && /^password\r*\n/m.test(text)) { send(`0${base64(secret)}\n`); secret = '' }
      if (/^done\r*\n/m.test(text)) ws.close()
    }
    ws.onclose = () => { clearTimeout(timer); resolve() }
  })
  const lines = text.split(/\r*\n/)
  if (!lines.includes('done')) throw new Error('列表不完整')
  const rows = lines.map((l) => l.split('\t'))
  return (kind: string) => rows.filter((r) => r[0] === kind).map((r) => r.slice(1))
}
async function fetchHosts(arg: string, secret?: string) {
  const get = await ask(arg, secret)
  const saved = new Set(get('saved').map((r) => r[0]))
  hosts.list = get('host').map(([name, target = '', kind = '', ...rest]) => ({
    name, target, kind: kind as Host['kind'], saved: kind !== 'home' && saved.has(name),
    ...Object.fromEntries(FIELDS.map((f, i) => [f, rest[i] ?? ''])) as Omit<Fields, 'name'>,
  }))
  hosts.keys = get('key').map((r) => r[0])
  hosts.known = get('known').map(([raw, type = '', print = '', name = '']) => ({ raw, type, print, name }))
  hosts.state = 'ok'
  return get('error')[0]?.[0] ?? ''
}

const SCRIPT_ONLY_SHELLS = ['sh', 'rbash', 'dash']
export const shellName = (path: string) => path.split('/').pop()!
export const shells = reactive({ system: '', list: [] as string[] })
export const everydayShells = computed(() => shells.list.filter((s) => !SCRIPT_ONLY_SHELLS.includes(shellName(s))))
export async function loadShells() {
  try {
    const get = await ask('shell-list')
    Object.assign(shells, { system: get('system')[0]?.[0] ?? '', list: get('shell').map((r) => r[0]) })
  } catch {}
}

let running: Promise<void> | undefined
export function refresh() {
  running ??= fetchHosts('ssh-list')
    .then(() => {}, () => { if (hosts.state !== 'ok') hosts.state = 'error' })
    .finally(() => { running = undefined })
  return running
}
async function change(arg: string, secret?: string) {
  await running
  try { return await fetchHosts(arg, secret) } catch { return '没有改成，请重试' }
}
export async function saveHost(old: string, f: Fields, secret: string, forget: boolean) {
  const cmd = f.cmd.trim(), parts = [old, f.name, ...FIELDS.slice(0, -1).map((k) => f[k])].map((s) => s.trim())
  if (/\p{Cc}/u.test(parts.join('') + cmd + secret)) return '不能有换行之类的控制字符'
  if (parts.some((s) => s.includes('|'))) return '除了命令，其他地方不能有 |'
  const wrong = await change(`ssh-save:${[secret ? '+' : forget ? '-' : '=', ...parts, cmd].join('|')}`, secret)
  const name = parts[1]
  if (!wrong && old && old !== name) for (const p of panes.value) if (p.arg === `ssh:${old}`) Object.assign(p, { arg: `ssh:${name}`, ssh: name, label: name })
  return wrong
}
export const deleteHost = (name: string) => change(`ssh-delete:${name}`)
export const forgetKey = (k: Known) => change(`ssh-forget:${k.print}|${k.raw}`)

const DIRECT = /^([\w.][^\s@:/"'\\]*)@(\[[\da-f:.]+\]|\w[\w.-]*)(?::([1-9]\d{0,4}))?$/i
export const isDirect = (s: string) => DIRECT.test(s)

export const form = reactive({ open: false, host: undefined as Host | undefined, from: undefined as Partial<Host> | undefined })
export function openForm(host?: Host) {
  const copy = host?.kind === 'home'
  Object.assign(form, { open: true, host: copy ? undefined : host, from: copy ? host : undefined })
}
export const formTitle = () => (form.host ? '修改主机' : form.from?.kind === 'home' ? '复制到应用里' : '添加主机')
export const closeForm = () => { form.open = false }
export function editHostOf(pane: Pane) {
  openHosts()
  const host = hosts.list.find((h) => h.name === pane.ssh), m = DIRECT.exec(pane.ssh)
  if (host) openForm(host)
  else if (m) Object.assign(form, { open: true, host: undefined, from: { name: m[2].replace(/[[\]]/g, ''), addr: m[2].replace(/[[\]]/g, ''), user: m[1], port: m[3] ?? '' } })
}

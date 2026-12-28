import { computed, nextTick, ref, shallowReactive, shallowRef, watch } from 'vue'
import { cfg, set, side } from './config'
import { mouse, phone, sdk, wide } from './host'
import { remember } from './recent'
import type { Term } from '../types'

export interface Pane {
  readonly id: number
  readonly arg: string
  readonly ssh: string
  readonly shell: string
  readonly label: string
  rawTitle: string
  localUser: string
  host: string
  dir: string
  connected: boolean
  trustPrompt: string
  failReason: string
  hostKeyChanged: boolean
  connectionLost: boolean
  promptSince: number
  hasJobs: boolean
  idledOut: boolean
  disconnect?: () => void
  pressEnter?: () => void
  frame?: HTMLIFrameElement
  term?: Term
}
export type Way = 'row' | 'col'
export interface Split {
  readonly id: number
  readonly way: Way
  ratio: number
  a: Tree
  b: Tree
}
type Tree = Pane | Split
export interface Tab {
  readonly id: number
  readonly page: '' | 'host' | 'set'
  name: string
  root?: Tree
  pane?: Pane
}

export function encodeArg(arg: string) {
  const bytes = [...new TextEncoder().encode(arg)].map((b) => `%${b.toString(16).padStart(2, '0')}`)
  const parts: string[] = []
  for (let i = 0; i < bytes.length; i += 200) parts.push(`arg=${bytes.slice(i, i + 200).join('')}`)
  return parts.join('&')
}

let count = 0
export const tabs = shallowReactive<Tab[]>([])
export const current = shallowRef<Tab>()
export const active = computed(() => current.value?.pane)
export const renamingTab = shallowRef<Tab>()
export const paletteOpen = ref(false)
export const textSheet = ref<'' | 'select' | 'paste'>('')
export const phoneListOpen = ref(false)
export function closeList() {
  phoneListOpen.value = false
  renamingTab.value = undefined
  focus()
}
export function closeSheet() {
  textSheet.value = ''
  focus()
}
export const single = computed(() => mouse.value && tabs.length < 2 && !tabs[0]?.page && !(side.value && wide.value))
export const canHide = computed(() => side.value && wide.value && mouse.value && !current.value?.page)
export const hidden = computed(() => canHide.value && !cfg.sideOpen)
export function toggleSide() {
  set('sideOpen', !cfg.sideOpen)
  focus()
}

const isSplit = (t: Tree): t is Split => 'way' in t
export const leaves = (t?: Tree): Pane[] => (!t ? [] : isSplit(t) ? [...leaves(t.a), ...leaves(t.b)] : [t])
// iframe 在页面里一挪位置就会重新加载，所以全部平铺、按创建顺序渲染，标签重排和分屏都只改样式
export const panes = computed(() => tabs.flatMap((t) => leaves(t.root)).sort((a, b) => a.id - b.id))
export const tabOf = (pane: Pane) => tabs.find((t) => leaves(t.root).includes(pane))

export interface Box { left: number; top: number; width: number; height: number }
const FULL: Box = { left: 0, top: 0, width: 100, height: 100 }
const areas = computed(() => {
  const at = new Map<Tree, Box>()
  const walk = (t: Tree, box: Box) => {
    at.set(t, box)
    if (!isSplit(t)) return
    const [pos, size] = t.way === 'row' ? ['left', 'width'] as const : ['top', 'height'] as const
    const first = box[size] * t.ratio / 100
    walk(t.a, { ...box, [size]: first })
    walk(t.b, { ...box, [pos]: box[pos] + first, [size]: box[size] - first })
  }
  for (const t of tabs) if (t.root) walk(t.root, FULL)
  return at
})
export const boxOf = (t: Tree) => (phone.value ? FULL : areas.value.get(t) ?? FULL)
export const shown = computed(() => (phone.value ? [active.value].filter((p) => !!p) : leaves(current.value?.root)))
export const splits = computed(() => (phone.value ? [] : [...areas.value.keys()].filter(isSplit).filter((s) => leaves(s).every((p) => shown.value.includes(p)))))

function addTab(part: Partial<Tab>) {
  const tab = shallowReactive<Tab>({ id: ++count, page: '', name: '', ...part })
  tabs.push(tab)
  activate(tab)
}
function swap(t: Tree, from: Tree, to: Tree): Tree {
  if (t === from) return to
  if (isSplit(t)) {
    t.a = swap(t.a, from, to)
    t.b = swap(t.b, from, to)
  }
  return t
}
function start(part: Partial<Pane>, way?: Way) {
  const pane = shallowReactive<Pane>({ id: ++count, arg: '', ssh: '', shell: '', label: '终端', rawTitle: '', localUser: '', host: '', dir: '', connected: false, trustPrompt: '', failReason: '', hostKeyChanged: false, connectionLost: false, promptSince: 0, hasJobs: true, idledOut: false, ...part })
  const tab = current.value
  if (!way || !tab?.pane || phone.value) { addTab({ root: pane, pane }); return }
  tab.root = swap(tab.root!, tab.pane, shallowReactive<Split>({ id: ++count, way, ratio: 50, a: tab.pane, b: pane }))
  tab.pane = pane
  nextTick(focus)
}
export function open(dir = '', way?: Way, shell = cfg.shell) {
  if (dir) remember('dir', dir)
  start({ arg: shell ? `shell:${shell}|${dir}` : dir, shell }, way)
}
export function connect(ssh: string, way?: Way) {
  remember('ssh', ssh)
  start({ arg: `ssh:${ssh}`, ssh, label: ssh }, way)
}
export function connectTo(where: string, way?: Way) {
  remember('to', where)
  start({ arg: `ssh-to:${where}`, ssh: where, label: where }, way)
}
export const EDIT = 'ssh-edit'
export function editHosts() {
  const pane = panes.value.find((p) => p.arg === EDIT && p.connected)
  if (pane) select(pane)
  else start({ arg: EDIT, label: 'SSH 配置文件' })
}
export const startDir = () => (cfg.newDir === 'same' ? active.value?.dir ?? '' : '')
export function again(way?: Way, pane = active.value) {
  if (!pane) return
  if (pane.ssh) start({ arg: pane.arg, ssh: pane.ssh, label: pane.ssh }, way)
  else open(pane.dir, way, pane.arg === EDIT ? cfg.shell : pane.shell)
}
export function openInBrowser() {
  const { dir = '', ssh = '', arg = '' } = active.value ?? {}
  // 直接输入地址连的不带过去：地址里只认已有的主机，免得别人发个链接就能让人连到陌生地方
  const query: Record<string, string> | undefined = arg.startsWith('ssh:') ? { ssh } : dir ? { dir } : undefined
  window.open(location.pathname + (query ? `?${new URLSearchParams(query)}` : ''), '_blank')
}
export function openFirst() {
  const query = new URLSearchParams(location.search), ssh = query.get('ssh')
  if (ssh) connect(ssh)
  else open(query.get('dir') ?? '')
  history.replaceState(null, '', location.pathname)
}
function openPage(page: 'host' | 'set') {
  const tab = tabs.find((t) => t.page === page)
  if (tab) activate(tab)
  else addTab({ page })
}
export const openHosts = () => openPage('host')
export const openSettings = () => openPage('set')

export function focus() {
  if (paletteOpen.value || pendingClose.value || textSheet.value || (phoneListOpen.value && phone.value)) return
  if (active.value?.trustPrompt) return
  active.value?.frame?.contentWindow?.focus()
  active.value?.term?.focus()
}
export function activate(tab: Tab) {
  if (phone.value) for (const t of tabs.filter((t) => t.page && t !== tab)) tabs.splice(tabs.indexOf(t), 1)
  current.value = tab
  if (tab.page) window.focus()
  nextTick(focus)
}
export function select(pane: Pane) {
  const tab = tabOf(pane)
  if (!tab) return
  tab.pane = pane
  activate(tab)
}
export function touched(pane: Pane) {
  if (shown.value.includes(pane)) current.value!.pane = pane
}
export function turn(n: number) {
  activate(tabs[(tabs.indexOf(current.value!) + n + tabs.length) % tabs.length])
}
export function goto(n: number) {
  const tab = n === 9 ? tabs.at(-1) : tabs[n - 1]
  if (tab) activate(tab)
}
export function move(n: number) {
  const from = tabs.indexOf(current.value!), to = from + n
  if (to >= 0 && to < tabs.length) tabs.splice(to, 0, tabs.splice(from, 1)[0])
}
export function near(way: Way, n: 1 | -1) {
  const from = active.value
  if (!from) return
  const [pos, size, side, len] = way === 'row' ? ['left', 'width', 'top', 'height'] as const : ['top', 'height', 'left', 'width'] as const
  const me = boxOf(from), edge = n > 0 ? me[pos] + me[size] : me[pos]
  const next = shown.value.find((p) => {
    const b = boxOf(p)
    return p !== from && Math.abs((n > 0 ? b[pos] : b[pos] + b[size]) - edge) < 0.01 && b[side] <= me[side] + 0.01 && b[side] + b[len] > me[side] + 0.01
  })
  if (next) select(next)
}

export const terms = computed(() => tabs.flatMap((t) => leaves(t.root)))
export const numberOf = (pane: Pane) => (terms.value.length > 1 ? terms.value.indexOf(pane) + 1 : 0)
export const slideDirection = ref(0)
let settle: number | undefined
export function step(n: number) {
  const all = terms.value, i = active.value ? all.indexOf(active.value) : -1
  if (all.length < 2 || i < 0) return
  select(all[(i + n + all.length) % all.length])
  slideDirection.value = n
  clearTimeout(settle)
  settle = window.setTimeout(() => { slideDirection.value = 0 }, 300)
}
let last: Tab | undefined
watch(current, (_, old) => { if (old && !old.page) last = old })
export function back() {
  const tab = last && tabs.includes(last) ? last : tabs.find((t) => !t.page)
  if (tab) activate(tab)
  else open()
}

interface Closing {
  readonly title: string
  readonly list: string[]
  readonly panes: Pane[]
  readonly run: () => void
}
export const pendingClose = shallowRef<Closing>()
function doing(pane: Pane) {
  if (!pane.connected || pane.trustPrompt || pane.failReason || pane.connectionLost) return ''
  if (pane.ssh) return `和 ${pane.ssh} 的连接还开着，关闭会断开它`
  if (pane.arg === EDIT) return '正在编辑 SSH 配置文件，没保存的修改会丢失'
  if (pane.promptSince) return pane.hasJobs ? `“${paneNames(pane).short}”里可能还有后台任务，关闭会结束它` : ''
  const name = pane.rawTitle.length > 60 ? `${pane.rawTitle.slice(0, 60)}…` : pane.rawTitle
  return pane.localUser && name && !AT.test(pane.rawTitle) ? `“${name}”还在运行，关闭会结束它` : `“${paneNames(pane).short}”里可能还有程序在运行，关闭会结束它`
}
function ask(title: string, all: Pane[], run: () => void) {
  const busy = cfg.confirmClose ? all.filter(doing) : []
  if (busy.length) pendingClose.value = { title, list: busy.map(doing), panes: busy, run }
  else run()
}
export function answer(yes: boolean) {
  const run = pendingClose.value?.run
  pendingClose.value = undefined
  if (yes) run?.()
  nextTick(focus)
}
watch(panes, (now) => { if (pendingClose.value && !pendingClose.value.panes.some((p) => now.includes(p))) answer(false) })
export const shouldConfirm = () => !leaving && cfg.confirmClose && panes.value.some(doing)

const lastPage = () => tabs.length === 1 && !sdk.value
export function close(tab: Tab) {
  const all = leaves(tab.root)
  if (lastPage()) drop(tab)
  else ask(all.length > 1 ? '关闭这个标签？' : '关闭这个终端？', all, () => drop(tab))
}
export function closePane(pane: Pane) {
  if (lastPage() && tabs[0].root === pane) dropPane(pane)
  else ask('关闭这个终端？', [pane], () => dropPane(pane))
}
export function closeCurrent() {
  if (active.value) closePane(active.value)
  else close(current.value!)
}
export function closeOthers(tab: Tab) {
  const others = tabs.filter((t) => t !== tab)
  ask('关闭其他标签？', others.flatMap((t) => leaves(t.root)), () => others.forEach(drop))
}
function drop(tab: Tab) {
  const i = tabs.indexOf(tab)
  if (i < 0) return
  if (tabs.length === 1) { quit(); return }
  tabs.splice(i, 1)
  if (tab === current.value) activate(tabs[Math.min(i, tabs.length - 1)])
}
export function dropPane(pane: Pane) {
  const tab = tabOf(pane)
  if (!tab) return
  if (tab.root === pane) { drop(tab); return }
  const parent = [...areas.value.keys()].find((t): t is Split => isSplit(t) && (t.a === pane || t.b === pane))!
  const rest = parent.a === pane ? parent.b : parent.a
  tab.root = swap(tab.root!, parent, rest)
  if (tab.pane !== pane) return
  tab.pane = leaves(rest)[0]
  if (tab === current.value) nextTick(focus)
}
export function clearAll() {
  paletteOpen.value = false
  renamingTab.value = undefined
  pendingClose.value = undefined
  textSheet.value = ''
  phoneListOpen.value = false
  tabs.length = 0
  current.value = undefined
}

let leaving = false
function quit() {
  if (!sdk.value) { window.close(); return }
  leaving = true
  sdk.value.close().catch(() => {})
  setTimeout(() => { leaving = false }, 1000)
}

const AT = /^([^\s@]+@([^\s:]+)):\s*(.+)$/
export function setTitle(pane: Pane, title: string) {
  const who = AT.exec(title)?.[1] ?? ''
  if (!pane.ssh) pane.localUser ||= who
  pane.promptSince = who && who === pane.localUser ? Date.now() : 0
  if (!title) return
  pane.rawTitle = title
}
export function paneNames(pane: Pane) {
  let short = pane.rawTitle, hover = pane.rawTitle
  const at = AT.exec(pane.rawTitle)
  if (at) {
    const [, who, host, dir] = at
    short = dir.split('/').filter(Boolean).pop() || '/'
    if (who === pane.localUser) hover = dir
    else if (!pane.ssh) short = `${host}: ${short}`
  }
  if (pane.ssh && short) short = `${pane.ssh}: ${short}`
  const fixed = cfg.titleMode === 'fixed' && !pane.ssh && pane.arg !== EDIT ? cfg.tabName || '终端' : ''
  return { short: fixed || short || pane.label, title: fixed || hover || pane.label, hover }
}
export function names(tab: Tab) {
  if (!tab.pane) {
    const name = tab.page === 'host' ? '主机' : '设置'
    return { short: name, title: name, hover: '' }
  }
  const auto = paneNames(tab.pane)
  return tab.name ? { ...auto, short: tab.name, title: tab.name } : auto
}
export function labelOf(pane: Pane) {
  const tab = tabOf(pane), auto = paneNames(pane)
  return (tab?.root === pane && tab.name) || (pane.ssh ? auto.short : auto.title)
}
export function stateOf(pane: Pane) {
  const kind = pane.ssh ? 'SSH' : '本机'
  let state = ''
  if (pane.trustPrompt) state = '等你确认指纹'
  else if (pane.failReason) state = '没连上'
  else if (pane.connectionLost || pane.idledOut) state = '已断开'
  else if (!pane.connected) state = pane.rawTitle ? '已断开' : '正在连接'
  else if (pane.ssh) state = '已连接'
  else if (pane.arg === EDIT) state = '正在编辑'
  else if (pane.promptSince) state = pane.hasJobs ? '有后台任务' : '空闲'
  else if (pane.localUser && !AT.test(pane.rawTitle)) state = '正在运行'
  return state ? `${kind} · ${state}` : kind
}
export const headline = computed(() => (current.value && (single.value || hidden.value) ? names(current.value).title : '终端'))
export const lastOne = computed(() => tabs.length < 2 && !tabs[0]?.page)

import { computed, ref } from 'vue'
import { cfg } from './config'
import { colorOf, everydayShells, hosts, isDirect, loadShells, paintOf, refresh, shellName, shells, type Host } from './hosts'
import { home, recent } from './recent'
import { active, paletteOpen, connect, connectTo, focus, open, paneNames, panes, select, shown, startDir, type Way } from './tabs'

export interface Row {
  id: string
  icon: 'term' | 'host' | 'dir'
  color?: string
  name: string
  note: string
  shells?: string[]
  run: (way?: Way, shell?: string) => void
  jump?: true
}

export const query = ref('')
const text = computed(() => query.value.trim())
const hit = (...parts: string[]) => parts.join(' ').toLowerCase().includes(text.value.toLowerCase())

const localRows = computed((): Row[] => {
  const mine = cfg.shell || shells.system, dir = startDir()
  const run = (way?: Way, shell?: string) => open(startDir(), way, shell)
  const others = shells.list.filter((s) => shellName(s) !== shellName(mine))
  if (!text.value || hit('本地终端', shellName(mine))) {
    return [{ id: 'local', icon: 'term', name: '本地终端', note: [shellName(mine), dir].filter(Boolean).join(' · '), shells: everydayShells.value.filter((s) => shellName(s) !== shellName(mine)), run }]
  }
  return others.filter((s) => hit(shellName(s))).map((s) => ({ id: s, icon: 'term', name: `本地终端 ${shellName(s)}`, note: dir, run: (way) => run(way, s) }))
})
const typedRows = computed((): Row[] => {
  const at = text.value
  if (isDirect(at)) return [{ id: 'to', icon: 'host', color: paintOf(''), name: `连接 ${at}`, note: '', run: (way) => connectTo(at, way) }]
  if (/^(\/|~(\/|$))/.test(at)) return [{ id: 'dir', icon: 'dir', name: `在 ${at} 打开终端`, note: '', run: (way) => open(at, way) }]
  return []
})
const openRows = computed(() => panes.value.filter((p) => !shown.value.includes(p)).map((p): Row => {
  const { short, hover } = paneNames(p)
  return { id: `pane${p.id}`, icon: p.ssh ? 'host' : 'term', color: p.ssh && (colorOf(p) || paintOf('')), name: short, note: hover === short ? '' : hover, run: () => select(p), jump: true }
}).filter((r) => hit(r.name, r.note)))

const hostRow = (h: Host): Row => ({ id: `host ${h.name}`, icon: 'host', color: paintOf(h.color), name: h.name, note: [h.target, h.group].filter(Boolean).join(' · '), run: (way) => connect(h.name, way) })
const recentRows = computed(() => recent.value.flatMap((p): Row[] => {
  if (panes.value.some((x) => (p.kind === 'dir' ? !x.ssh && x.dir === p.at : x.ssh === p.at))) return []
  if (p.kind === 'ssh') return hosts.list.filter((h) => h.name === p.at).map(hostRow)
  if (p.kind === 'to') return [{ id: `to ${p.at}`, icon: 'host', color: paintOf(''), name: p.at, note: '', run: (way) => connectTo(p.at, way) }]
  return p.at === home.value ? [] : [{ id: `dir ${p.at}`, icon: 'dir', name: p.at, note: '', run: (way) => open(p.at, way) }]
}).filter((r) => hit(r.name, r.note)).slice(0, 5))
const hostRows = computed(() => hosts.list.map(hostRow).filter((r) => hit(r.name, r.note) && !recentRows.value.some((x) => x.id === r.id)))

export const sections = computed(() => [
  { name: '', rows: [...typedRows.value, ...localRows.value] },
  { name: '已打开', rows: openRows.value },
  { name: '最近', rows: recentRows.value },
  { name: 'SSH 主机', rows: hostRows.value },
].filter((s) => s.rows.length))
export const canSplit = computed(() => !!active.value)

export function openPalette() {
  query.value = ''
  paletteOpen.value = true
  refresh()
  if (!shells.system) loadShells()
}
export function closePalette() {
  paletteOpen.value = false
  focus()
}
export const togglePalette = () => (paletteOpen.value ? closePalette() : openPalette())

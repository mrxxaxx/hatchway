import { reactive, watch } from 'vue'
import type { IBufferLine } from '@xterm/xterm'
import { active, focus } from './tabs'
import type { Term } from '../types'

type Match = [row: number, index: number]

export const find = reactive({ open: false, query: '', count: '' })
let match: Match | null = null
let selecting = false
export const isSelecting = () => selecting

watch(active, (pane) => {
  match = null
  if (!pane) find.open = false
}, { flush: 'sync' })

function matches(term: Term, q: string) {
  const out: Match[] = [], buf = term.buffer.active
  for (let row = 0; row < buf.length; row++) {
    const s = buf.getLine(row)!.translateToString(true).toLowerCase()
    for (let i = s.indexOf(q); i >= 0; i = s.indexOf(q, i + q.length)) out.push([row, i])
  }
  return out
}
function column(line: IBufferLine, index: number) {
  let n = 0
  for (let x = 0; x < line.length; x++) {
    const cell = line.getCell(x)!
    if (!cell.getWidth()) continue
    if (n >= index) return x
    n += cell.getChars().length || 1
  }
  return line.length
}

export function step(dir: number) {
  const term = active.value?.term, q = find.query.toLowerCase()
  if (!term) return
  const all = q ? matches(term, q) : []
  if (!all.length) {
    match = null
    term.clearSelection()
    find.count = q ? '无结果' : ''
    return
  }
  let i = all.length - 1
  if (match) {
    const [row, at] = match
    const cmp = ([r, c]: Match) => r - row || c - at
    if (dir > 0) i = Math.max(0, all.findIndex((m) => cmp(m) > 0))
    else {
      const k = dir < 0 ? all.findLastIndex((m) => cmp(m) < 0) : all.findIndex((m) => cmp(m) >= 0)
      if (k >= 0) i = k
    }
  }
  match = all[i]
  const [row, at] = match, line = term.buffer.active.getLine(row)!, from = column(line, at)
  selecting = true
  term.select(from, row, column(line, at + q.length) - from)
  selecting = false
  term.scrollToLine(Math.max(0, row - Math.floor(term.rows / 2)))
  find.count = `${i + 1}/${all.length}`
}

export function search(query: string) {
  find.query = query
  match = null
  step(0)
}
export function openFind() {
  if (!active.value?.term) return
  match = null
  find.count = ''
  find.open = true
  focusers.forEach((f) => f())
}
export function closeFind() {
  find.open = false
  focus()
}
export function seek(n: number) {
  if (find.open) step(n)
  else openFind()
}
export const focusers = new Set<() => void>()

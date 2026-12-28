import { ref } from 'vue'

export type Place = { kind: 'ssh' | 'to' | 'dir'; at: string }
const STORE = 'hatchway-recent', MAX = 8

function load(): Place[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '[]')
    return Array.isArray(saved) ? saved.filter((p) => ['ssh', 'to', 'dir'].includes(p?.kind) && typeof p.at === 'string') : []
  } catch { return [] }
}
export const recent = ref(load())
window.addEventListener('storage', (e) => { if (e.key === STORE || e.key === null) recent.value = load() })
export const home = ref('')

function save(list: Place[]) {
  recent.value = list
  try { localStorage.setItem(STORE, JSON.stringify(list)) } catch {}
}
export function remember(kind: Place['kind'], at: string) {
  save([{ kind, at }, ...recent.value.filter((p) => p.kind !== kind || p.at !== at)].slice(0, MAX))
}
export const forgetAll = () => save([])

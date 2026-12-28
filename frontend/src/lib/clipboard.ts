import { focus, type Pane } from './tabs'
import type { TermWindow } from '../types'

export const canRead = !!navigator.clipboard?.readText

export function copy(pane: Pane) {
  const text = pane.term?.getSelection()
  if (!text) return
  const win = pane.frame!.contentWindow as TermWindow
  const box = win.document.createElement('textarea')
  box.value = text
  box.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  win.document.body.append(box)
  win.focus()
  box.select()
  try { win.copyNow() } finally { box.remove(); focus() }
}

export async function paste(pane: Pane) {
  try { pane.term?.paste(await navigator.clipboard.readText()) } catch {}
  focus()
}

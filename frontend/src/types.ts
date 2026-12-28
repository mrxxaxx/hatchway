import type { Terminal } from '@xterm/xterm'

export type Term = Terminal & { fit(): void }

export type TermWindow = Window & typeof globalThis & { term: Term; copyNow(): boolean; hang(): void }

export interface Bridge {
  autoCopy(): boolean
  modify(text: string): string
  prepare(win: TermWindow): void
  ready(win: TermWindow): void
  opened(win: TermWindow): void
  closed(win: TermWindow, code: number, ms: number): void
}

declare global {
  interface Window {
    hatchway?: Bridge
  }
}

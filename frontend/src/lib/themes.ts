import type { ITheme } from '@xterm/xterm'
import { isDark } from './host'

const FN = {
  light: '#ffffff #1c1f23 #1c1f23 #d9363e #008026 #a85800 #0066ff #8a3ffc #007f8c #6b7075 #85898e #3c4046',
  dark: '#1f2021 #e6e7e8 #3a3c3e #f76965 #27c346 #ff9a2e #5c9dff #b794ff #37d4cf #d0d2d4 #85898e #ffffff',
}
export const THEMES: Record<string, string> = {
  'fnOS': '',
  'One Dark': '#282c34 #abb2bf #3f4451 #e06c75 #98c379 #e5c07b #61afef #c678dd #56b6c2 #d7dae0 #7f848e #ffffff',
  'Dracula': '#282a36 #f8f8f2 #21222c #ff5555 #50fa7b #f1fa8c #bd93f9 #ff79c6 #8be9fd #f8f8f2 #6272a4 #ffffff',
  'Tokyo Night': '#1a1b26 #c0caf5 #15161e #f7768e #9ece6a #e0af68 #7aa2f7 #bb9af7 #7dcfff #a9b1d6 #565f89 #c0caf5',
  'Nord': '#2e3440 #d8dee9 #3b4252 #bf616a #a3be8c #ebcb8b #81a1c1 #b48ead #88c0d0 #e5e9f0 #7b88a1 #eceff4',
  'Gruvbox Dark': '#282828 #ebdbb2 #3c3836 #fb4934 #b8bb26 #fabd2f #83a598 #d3869b #8ec07c #a89984 #928374 #ebdbb2',
  'Catppuccin Mocha': '#1e1e2e #cdd6f4 #45475a #f38ba8 #a6e3a1 #f9e2af #89b4fa #f5c2e7 #94e2d5 #bac2de #7f849c #cdd6f4',
  'Solarized Light': '#fdf6e3 #586e75 #073642 #dc322f #859900 #b58900 #268bd2 #d33682 #2aa198 #93a1a1 #839496 #073642',
  'Catppuccin Latte': '#eff1f5 #4c4f69 #5c5f77 #d20f39 #40a02b #df8e1d #1e66f5 #ea76cb #179299 #8c8fa1 #7c7f93 #4c4f69',
}

export function palette(name: string) {
  const [background, foreground, black, red, green, yellow, blue, magenta, cyan, white, brightBlack, brightWhite] =
    (THEMES[name] || FN[isDark.value ? 'dark' : 'light']).split(' ')
  return { background, foreground, black, red, green, yellow, blue, magenta, cyan, white, brightBlack, brightWhite }
}

export function xtermTheme(name: string): ITheme {
  const p = palette(name)
  return {
    ...p, cursor: p.foreground, cursorAccent: p.background, selectionBackground: `${p.foreground}40`,
    brightRed: p.red, brightGreen: p.green, brightYellow: p.yellow, brightBlue: p.blue, brightMagenta: p.magenta, brightCyan: p.cyan,
  }
}

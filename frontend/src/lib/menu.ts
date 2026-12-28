import { shallowRef } from 'vue'
import { copy, canRead, paste } from './clipboard'
import { openFind } from './find'
import { IN_FNOS, mouse, phone } from './host'
import { editHostOf } from './hosts'
import { openPalette } from './palette'
import { hint, pasteHint } from './shortcuts'
import { active, again, canHide, close, closeOthers, closePane, openInBrowser, current, renamingTab, focus, hidden, lastOne, phoneListOpen, openHosts, openSettings, textSheet, shown, tabs, toggleSide, type Pane, type Tab } from './tabs'

export interface Item {
  name: string
  key?: string
  run?: () => void
  why?: string
}
export const menu = shallowRef<{ groups: Item[][]; x: number; y: number }>()
export const closeMenu = () => { menu.value = undefined }

const findItem = (): Item => ({ name: '查找', key: hint('find'), run: openFind })
const openItem = (): Item => ({ name: '新建…', key: hint('open'), run: openPalette })
const browserItem = (): Item[] => (IN_FNOS ? [{ name: '在浏览器标签页中打开', key: hint('browser'), run: openInBrowser }] : [])
const pagesGroup = (): Item[] => [{ name: '主机', key: hint('ssh'), run: openHosts }, { name: '设置', key: hint('settings'), run: openSettings }]
const againName = (pane: Pane) => (pane.ssh ? '再连接一个' : '在这个目录新建终端')

const touchGroup = (pane: Pane): Item[] => [
  { name: '选择文字', run: () => { textSheet.value = 'select' } },
  { name: '粘贴', run: canRead ? () => { paste(pane) } : () => { textSheet.value = 'paste' } },
]

export function termMenu(pane: Pane, x: number, y: number) {
  const term = pane.term!, split = shown.value.length > 1
  menu.value = { x, y, groups: [
    !mouse.value ? touchGroup(pane) : [
      { name: '复制', key: hint('copy'), run: term.hasSelection() ? () => copy(pane) : undefined },
      { name: '粘贴', key: pasteHint(), run: canRead ? () => { paste(pane) } : undefined, why: canRead ? undefined : '用 HTTP 打开时，浏览器不让网页读剪贴板，请用快捷键粘贴' },
      { name: '全选', key: hint('all'), run: () => { term.selectAll(); focus() } },
    ],
    [
      findItem(),
      { name: '清屏', key: 'Ctrl+L', run: () => { term.input('\x0c'); focus() } },
      { name: '清空历史输出', key: hint('clear'), run: () => { term.clear(); focus() } },
    ],
    [openItem(), { name: againName(pane), key: hint('here'), run: () => again() }, ...browserItem()],
    ...(phone.value ? [] : [[
      { name: '向右分屏', key: hint('splitright'), run: () => again('row') },
      { name: '向下分屏', key: hint('splitdown'), run: () => again('col') },
    ]]),
    ...(split || tabs.length > 1 ? [[{ name: split ? '关闭这一格' : '关闭', key: hint('close'), run: () => closePane(pane) }]] : []),
    [
      ...(canHide.value ? [{ name: hidden.value ? '显示侧栏' : '收起侧栏', key: hint('sidebar'), run: toggleSide }] : []),
      ...pagesGroup(),
    ],
  ] }
}

export function moreMenu(x: number, y: number) {
  const pane = active.value
  if (phone.value && pane) {
    const rename = () => { renamingTab.value = current.value; phoneListOpen.value = true }
    menu.value = { x, y, groups: [
      pane.term ? [...touchGroup(pane), findItem()] : [],
      [
        { name: againName(pane), run: () => again() },
        ...(pane.arg.startsWith('ssh-to:') ? [{ name: '存成主机', run: () => editHostOf(pane) }] : []),
        ...(current.value!.root === pane ? [{ name: '重命名', run: rename }] : []),
        ...browserItem(),
      ],
      pagesGroup(),
    ].filter((g) => g.length) }
    return
  }
  menu.value = { x, y, groups: [...(pane?.term && !mouse.value ? [touchGroup(pane)] : []), [openItem(), ...browserItem()], [findItem()], pagesGroup()] }
}

export function tabMenu(tab: Tab, x: number, y: number) {
  const on = tab === current.value, pane = tab.pane
  const split = !!pane && tab.root !== pane
  menu.value = { x, y, groups: [
    ...(!pane ? [] : [
      [
        { name: againName(pane), key: on ? hint('here') : '', run: pane.ssh || pane.dir ? () => again(undefined, pane) : undefined },
        ...(pane.arg.startsWith('ssh-to:') ? [{ name: '存成主机', run: () => editHostOf(pane) }] : []),
      ],
      [
        { name: '重命名', key: '双击', run: () => { renamingTab.value = tab } },
        { name: '恢复自动名称', run: tab.name ? () => { tab.name = '' } : undefined },
      ],
    ]),
    ...(lastOne.value ? [] : [[
      { name: '关闭', key: on && !split ? hint('close') : '', run: () => close(tab) },
      { name: '关闭其他', run: () => closeOthers(tab) },
    ]]),
  ] }
}

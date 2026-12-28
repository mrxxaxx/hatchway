<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import Icon from './Icon.vue'
import TabItem from './TabItem.vue'
import { cfg, DEFAULTS, set } from '../lib/config'
import { IN_FNOS } from '../lib/host'
import { closeMenu, menu, moreMenu } from '../lib/menu'
import { openPalette } from '../lib/palette'
import { hint } from '../lib/shortcuts'
import { canHide, close, current, focus, openHosts, openInBrowser, openSettings, tabs, toggleSide } from '../lib/tabs'

const more = useTemplateRef<HTMLButtonElement>('more')
function toggleMore() {
  if (menu.value) { closeMenu(); return }
  const r = more.value!.getBoundingClientRect()
  moreMenu(r.left - 20, r.bottom + 6)
}
function drag(e: PointerEvent) {
  const grip = e.currentTarget as HTMLElement, bar = grip.parentElement!, app = bar.parentElement!
  const off = bar.getBoundingClientRect().right - e.clientX
  e.preventDefault()
  grip.setPointerCapture(e.pointerId)
  app.classList.add('drag')
  const move = (m: PointerEvent) => {
    cfg.sideWidth = Math.round(Math.max(160, Math.min(480, app.clientWidth / 2, m.clientX + off - app.getBoundingClientRect().left)))
  }
  grip.addEventListener('pointermove', move)
  grip.addEventListener('lostpointercapture', () => {
    grip.removeEventListener('pointermove', move)
    app.classList.remove('drag')
    set('sideWidth', cfg.sideWidth)
    focus()
  }, { once: true })
}
const PAGES = [
  { page: 'host', id: 'servers', name: '主机', icon: 'host', open: openHosts },
  { page: 'set', id: 'gear', name: '设置', icon: 'settings', open: openSettings },
] as const
const pages = computed(() => PAGES.map((p) => ({ ...p, tab: tabs.find((t) => t.page === p.page), on: current.value?.page === p.page })))
</script>

<template>
  <div class="bar">
    <div class="tabs" role="tablist" aria-label="已打开的终端">
      <TabItem v-for="tab in tabs" :key="tab.id" :tab="tab" />
    </div>
    <button id="add" class="ico" :title="`新建或切换${hint('open') && `（${hint('open')}）`}`" aria-label="新建或切换终端" @click="openPalette"><Icon name="plus" /></button>
    <button id="more" ref="more" class="ico top" title="更多" aria-label="更多" @click="toggleMore"><Icon name="more" /></button>
    <button v-if="canHide" id="fold" class="ico rail" :title="`收起侧栏${hint('sidebar') && `（${hint('sidebar')}）`}，右键菜单里可以再显示`" aria-label="收起侧栏" @click="toggleSide"><Icon name="side" /></button>
    <div class="gap top"></div>
    <button v-if="IN_FNOS" id="pop" class="ico top" title="在浏览器标签页中打开" aria-label="在浏览器标签页中打开" @click="openInBrowser"><Icon name="pop" /></button>
    <div class="rail lab">终端</div>
    <div id="foot" class="rail">
      <div v-for="p in pages" :key="p.id" class="tab" :class="{ on: p.on }">
        <button :id="p.id" :aria-pressed="p.on" @click="p.open"><Icon :name="p.icon" /><span>{{ p.name }}</span></button>
        <button v-if="p.tab" title="关闭" :aria-label="`关闭${p.name}`" @click="close(p.tab)">×</button>
      </div>
    </div>
    <div class="grip rail" role="separator" title="拖动调整宽度，双击恢复默认" @pointerdown="drag" @dblclick="set('sideWidth', DEFAULTS.sideWidth)"></div>
  </div>
</template>

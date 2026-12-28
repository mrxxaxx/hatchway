<script setup lang="ts">
import { computed } from 'vue'
import FailPage from './FailPage.vue'
import TermFrame from './TermFrame.vue'
import TrustPage from './TrustPage.vue'
import { colorOf } from '../lib/hosts'
import { active, boxOf, closePane, focus, panes, select, shown, splits, type Pane, type Split } from '../lib/tabs'

const LOST_BAR_HEIGHT = 52
const many = computed(() => shown.value.length > 1)
const at = (t: Pane | Split) => {
  const { left, top, width, height } = boxOf(t)
  return { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }
}
function frameStyle(pane: Pane) {
  const color = shown.value.includes(pane) && many.value ? colorOf(pane) : ''
  return { ...at(pane), ...((pane.connectionLost || pane.idledOut) && { height: `calc(${boxOf(pane).height}% - ${LOST_BAR_HEIGHT}px)` }), ...(color && { borderLeft: `3px solid ${color}` }) }
}
function lostStyle(pane: Pane) {
  const { top, height } = boxOf(pane)
  return { ...at(pane), top: `calc(${top + height}% - ${LOST_BAR_HEIGHT}px)`, height: `${LOST_BAR_HEIGHT}px` }
}
function lineStyle(s: Split) {
  const box = boxOf(s), style = at(s)
  return s.way === 'row' ? { ...style, left: `${box.left + box.width * s.ratio / 100}%`, width: '0' } : { ...style, top: `${box.top + box.height * s.ratio / 100}%`, height: '0' }
}

function drag(s: Split, e: PointerEvent) {
  const line = e.currentTarget as HTMLElement, area = line.parentElement!, all = area.getBoundingClientRect(), box = boxOf(s)
  e.preventDefault()
  line.setPointerCapture(e.pointerId)
  area.classList.add('drag')
  const move = (m: PointerEvent) => {
    const n = s.way === 'row'
      ? ((m.clientX - all.left) / all.width * 100 - box.left) / box.width
      : ((m.clientY - all.top) / all.height * 100 - box.top) / box.height
    s.ratio = Math.min(90, Math.max(10, n * 100))
  }
  line.addEventListener('pointermove', move)
  line.addEventListener('lostpointercapture', () => {
    line.removeEventListener('pointermove', move)
    area.classList.remove('drag')
    focus()
  }, { once: true })
}
function retry(pane: Pane) {
  if (pane.idledOut) pane.pressEnter?.()
  else pane.term?.input('\r')
  select(pane)
}
</script>

<template>
  <TermFrame v-for="pane in panes" :key="pane.id" :pane="pane" :class="{ on: shown.includes(pane), off: many && pane !== active }" :style="frameStyle(pane)" />
  <template v-for="pane in shown" :key="pane.id">
    <TrustPage v-if="pane.trustPrompt" :key="pane.trustPrompt" class="on" :pane="pane" :style="at(pane)" @pointerdown="select(pane)" />
    <FailPage v-else-if="pane.failReason" class="on" :pane="pane" :style="at(pane)" @pointerdown="select(pane)" />
    <div v-else-if="pane.connectionLost || pane.idledOut" class="lost on" role="alert" :style="lostStyle(pane)">
      <span>{{ pane.idledOut ? '闲置太久，已断开' : `和 ${pane.ssh} 的连接断了` }}</span>
      <button data-close @click="closePane(pane)">关闭</button>
      <button class="ok" data-retry @click="retry(pane)">{{ pane.idledOut ? '重新打开' : '重试' }}</button>
    </div>
  </template>
  <div v-for="s in splits" :key="s.id" class="line on" :class="`line-${s.way}`" role="separator" title="拖动调整大小，双击平分" :style="lineStyle(s)" @pointerdown="drag(s, $event)" @dblclick="s.ratio = 50"></div>
  <div v-if="many && active" class="ring on" :style="at(active)"></div>
</template>

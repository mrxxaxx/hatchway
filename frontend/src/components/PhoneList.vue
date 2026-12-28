<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'
import Icon from './Icon.vue'
import PhoneName from './PhoneName.vue'
import RenameBox from './RenameBox.vue'
import { colorOf } from '../lib/hosts'
import { openPalette } from '../lib/palette'
import { active, closeList, closePane, renamingTab, labelOf, phoneListOpen, numberOf, openHosts, openSettings, select, stateOf, tabOf, terms } from '../lib/tabs'

const rows = useTemplateRef<HTMLDivElement>('rows')
onMounted(() => {
  window.focus()
  rows.value!.querySelector('.on')?.scrollIntoView({ block: 'nearest' })
})
function go(open: () => void) {
  phoneListOpen.value = false
  open()
}

const dy = ref(0)
let from: number | undefined
function down(e: PointerEvent) {
  from = e.clientY
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
const drag = (e: PointerEvent) => { if (from !== undefined) dy.value = Math.max(0, e.clientY - from) }
function up() {
  const far = dy.value > 60
  from = undefined
  dy.value = 0
  if (far) closeList()
}
</script>

<template>
  <div id="plist" @click.self="closeList">
    <section role="dialog" aria-label="已打开的终端" :style="dy ? { transform: `translateY(${dy}px)`, transition: 'none' } : {}">
      <div class="grab" @pointerdown="down" @pointermove="drag" @pointerup="up" @pointercancel="up"></div>
      <div ref="rows" class="rows">
        <div v-for="pane in terms" :key="pane.id" class="term" :class="{ on: pane === active }">
          <button :aria-current="pane === active" @click="go(() => select(pane))">
            <i v-if="colorOf(pane)" class="mark" :style="{ background: colorOf(pane) }"></i>
            <span><PhoneName :pane="pane" /><small>{{ stateOf(pane) }}</small></span>
          </button>
          <button v-if="terms.length > 1" class="ico" :aria-label="`关闭 终端 ${numberOf(pane)}（${labelOf(pane)}）`" @click="closePane(pane)"><Icon name="close" /></button>
          <RenameBox v-if="renamingTab && pane === active && renamingTab === tabOf(pane)" :tab="renamingTab" />
        </div>
      </div>
      <footer>
        <button class="ok" data-new @click="go(openPalette)"><Icon name="plus" />新建终端</button>
        <button data-hosts @click="go(openHosts)">主机</button>
        <button data-settings @click="go(openSettings)">设置</button>
      </footer>
    </section>
  </div>
</template>

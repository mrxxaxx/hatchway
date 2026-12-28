<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import Icon from './Icon.vue'
import PhoneName from './PhoneName.vue'
import { closeForm, form, formTitle, openForm } from '../lib/hosts'
import { closeMenu, menu, moreMenu } from '../lib/menu'
import { SWIPE_DISTANCE, swipeOffset as dx } from '../lib/swipe'
import { active, back, current, phoneListOpen, step, terms } from '../lib/tabs'

const more = useTemplateRef<HTMLButtonElement>('more')
const adding = computed(() => current.value?.page === 'host' && form.open)
const title = computed(() => (adding.value ? formTitle() : current.value?.page === 'host' ? '主机' : '设置'))
const leave = () => { if (adding.value) closeForm(); else back() }

function toggleMore() {
  if (menu.value) { closeMenu(); return }
  const r = more.value!.getBoundingClientRect()
  moreMenu(r.right, r.bottom + 4)
}

let from: number | undefined, slid = false
function down(e: PointerEvent) {
  slid = false
  from = e.isPrimary && terms.value.length > 1 ? e.clientX : undefined
}
function drag(e: PointerEvent) {
  if (from === undefined || !e.isPrimary) return
  const d = e.clientX - from
  if (Math.abs(d) > 10) slid = true
  dx.value = slid ? d : 0
}
function cancel() {
  from = undefined
  dx.value = 0
}
function up() {
  const d = dx.value
  cancel()
  setTimeout(() => { slid = false })
  if (Math.abs(d) >= SWIPE_DISTANCE) step(d < 0 ? 1 : -1)
}
const list = () => { if (!slid) phoneListOpen.value = true }
</script>

<template>
  <div v-if="current?.page" class="pbar">
    <button id="back" class="ico" title="返回" aria-label="返回" @click="leave"><Icon name="back" /></button>
    <h1>{{ title }}</h1>
    <button v-if="current.page === 'host' && !adding" id="newhost" @click="openForm()">添加</button>
  </div>
  <div v-else class="pbar" @mousedown.prevent @pointerdown="down" @pointermove="drag" @pointerup="up" @pointercancel="cancel" @pointerleave="cancel">
    <button v-if="active" id="cur" aria-haspopup="dialog" title="切换终端" @click="list">
      <span :style="dx ? { transform: `translateX(${dx * 0.4}px)`, opacity: Math.abs(dx) >= SWIPE_DISTANCE ? 0.45 : 1 } : {}">
        <PhoneName :pane="active" />
      </span>
    </button>
    <button id="num" class="ico" aria-haspopup="dialog" :aria-label="`打开了 ${terms.length} 个终端`" @click="list"><i>{{ terms.length }}</i></button>
    <button id="more" ref="more" class="ico" aria-label="更多" @click="toggleMore"><Icon name="dots" /></button>
  </div>
</template>

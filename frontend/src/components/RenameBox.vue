<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { renamingTab, focus, names, type Tab } from '../lib/tabs'

const { tab } = defineProps<{ tab: Tab }>()
const box = useTemplateRef<HTMLInputElement>('box')
const before = names(tab).short

function end(save: boolean) {
  if (renamingTab.value !== tab) return
  renamingTab.value = undefined
  const name = box.value!.value.trim()
  if (save && name !== before) tab.name = name
}
function key(e: KeyboardEvent) {
  if (e.isComposing || (e.key !== 'Enter' && e.key !== 'Escape')) return
  e.stopPropagation()
  end(e.key === 'Enter')
  focus()
}
onMounted(() => {
  window.focus()
  box.value!.select()
  box.value!.focus()
})
</script>

<template>
  <input ref="box" :value="before" maxlength="60" aria-label="标签名称，留空恢复自动" @blur="end(true)" @keydown="key">
</template>

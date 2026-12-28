<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'
import Icon from './Icon.vue'
import { active, closeSheet, textSheet } from '../lib/tabs'

const MAX_LINES = 3000
const mode = textSheet.value
const pane = active.value
const text = ref('')
const view = useTemplateRef<HTMLElement>('view')
const box = useTemplateRef<HTMLTextAreaElement>('box')

function output() {
  const buf = pane?.term?.buffer.active
  if (!buf) return ''
  const lines: string[] = []
  for (let i = Math.max(0, buf.length - MAX_LINES); i < buf.length; i++) {
    const line = buf.getLine(i)!
    const part = line.translateToString(!buf.getLine(i + 1)?.isWrapped)
    if (line.isWrapped && lines.length) lines[lines.length - 1] += part
    else lines.push(part)
  }
  return lines.join('\n').trimEnd()
}
if (mode === 'select') text.value = output()

onMounted(() => {
  window.focus()
  if (mode === 'select') view.value!.scrollTop = view.value!.scrollHeight
  else box.value!.focus()
})
function send() {
  if (text.value) pane?.term?.paste(text.value)
  closeSheet()
}
</script>

<template>
  <section id="sheet" role="dialog" :aria-label="mode === 'select' ? '选择文字' : '粘贴'" @keydown.esc.stop="closeSheet">
    <header>
      <button class="ico" title="返回" aria-label="返回" data-back @click="closeSheet"><Icon name="back" /></button>
      <b>{{ mode === 'select' ? '长按选择文字' : '粘贴' }}</b>
      <button v-if="mode === 'paste'" class="ok" data-send :disabled="!text" @click="send">发到终端</button>
    </header>
    <pre v-if="mode === 'select'" ref="view">{{ text }}</pre>
    <textarea v-else ref="box" v-model="text" placeholder="长按这里，选“粘贴”" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { cfg, family } from '../../lib/config'
import { palette } from '../../lib/themes'

type Part = [text: string, color?: string]
const PREVIEW_HEIGHT = 156

const colors = computed(() => palette(cfg.theme))
const lines = computed<Part[][]>(() => {
  const { red, green, yellow, blue, cyan } = colors.value
  const prompt: Part[] = [['admin@nas', green], [':'], ['~', blue], ['$ ']]
  return [
    [...prompt, ['ls']],
    [['docker', blue], ['  '], ['sync.sh', green], ['  '], ['photos', cyan], ['  notes.md']],
    [...prompt, ['./sync.sh']],
    [['警告', yellow], ['：跳过 3 个文件  '], ['失败', red], ['：0']],
    prompt,
  ]
})
const cursor = computed(() => {
  const fg = colors.value.foreground
  return { block: { background: fg }, bar: { boxShadow: `inset 2px 0 ${fg}` }, underline: { boxShadow: `inset 0 -2px ${fg}` } }[cfg.cursorStyle]
})
const rowHeight = computed(() => Math.ceil(cfg.fontSize * cfg.lineHeight * 1.17))
const rows = computed(() => Math.max(1, Math.floor((PREVIEW_HEIGHT - 2 - 2 * cfg.padding) / rowHeight.value)))
const shown = computed(() => lines.value.slice(-rows.value))
const box = computed(() => ({
  fontFamily: family.value, fontSize: `${cfg.fontSize}px`, lineHeight: `${rowHeight.value}px`, padding: `${cfg.padding}px`, minHeight: `${PREVIEW_HEIGHT}px`,
}))
</script>

<template>
  <div id="preview" class="preview" aria-hidden="true" :style="box">
    <div v-for="(parts, y) in shown" :key="lines.length - shown.length + y" :style="{ height: `${rowHeight}px` }"><span v-for="([text, color], x) in parts" :key="x" :style="{ color }">{{ text }}</span><u v-if="y === shown.length - 1" :class="{ blink: cfg.cursorBlink }" :style="cursor">&nbsp;</u></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { encodeArg, type Pane } from '../lib/tabs'

const { pane } = defineProps<{ pane: Pane }>()
const el = useTemplateRef<HTMLIFrameElement>('el')

// 前两个参数是 ttyd 自己的选项；同时让地址和外壳不同，否则浏览器会拦下“页面嵌自己”
const src = `${location.pathname}?disableLeaveAlert=true&disableResizeOverlay=true${pane.arg && `&${encodeArg(pane.arg)}`}`

onMounted(() => { pane.frame = el.value! })
</script>

<template>
  <iframe ref="el" title="终端" allow="clipboard-read; clipboard-write" :src="src"></iframe>
</template>

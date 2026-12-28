<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, useTemplateRef } from 'vue'
import Icon from './Icon.vue'
import { closeFind, find, focusers, search, step } from '../lib/find'

const box = useTemplateRef<HTMLInputElement>('box')
async function grab() {
  await nextTick()
  window.focus()
  box.value?.select()
  box.value?.focus()
}
onMounted(() => focusers.add(grab))
onUnmounted(() => focusers.delete(grab))
</script>

<template>
  <!-- 不用 v-model：输入法组字过程中也要跟着找 -->
  <form class="find" :hidden="!find.open" @submit.prevent="step(1)">
    <input
      id="q" ref="box" placeholder="在输出里查找" aria-label="在输出里查找" autocomplete="off" spellcheck="false"
      @input="search(($event.target as HTMLInputElement).value)" @keydown.shift.enter.prevent="step(-1)"
    ><output id="count">{{ find.count }}</output>
    <button type="button" class="ico" title="上一个（Shift+回车）" aria-label="上一个" @click="step(-1)"><Icon name="up" /></button>
    <button type="submit" class="ico" title="下一个（回车）" aria-label="下一个"><Icon name="down" /></button>
    <button id="findx" type="button" class="ico" title="关闭" aria-label="关闭查找" @click="closeFind"><Icon name="close" /></button>
  </form>
</template>

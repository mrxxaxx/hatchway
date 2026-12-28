<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { answer, pendingClose } from '../lib/tabs'

const MAX_LISTED = 5
const { title, list } = pendingClose.value!
const box = useTemplateRef<HTMLDialogElement>('box')

onMounted(() => {
  window.focus()
  box.value!.showModal()
})
</script>

<template>
  <dialog id="closebox" ref="box" aria-labelledby="closet" @cancel.prevent="answer(false)" @keydown.esc.stop.prevent="answer(false)" @pointerdown.self.prevent="answer(false)">
    <div>
      <h2 id="closet">{{ title }}</h2>
      <p v-for="(text, i) in list.slice(0, MAX_LISTED)" :key="i">{{ text }}</p>
      <p v-if="list.length > MAX_LISTED">还有 {{ list.length - MAX_LISTED }} 个</p>
      <footer>
        <button data-no @click="answer(false)">取消</button>
        <button class="ok" data-yes autofocus @click="answer(true)">关闭</button>
      </footer>
    </div>
  </dialog>
</template>

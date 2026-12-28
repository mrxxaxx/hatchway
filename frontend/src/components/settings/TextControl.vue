<script setup lang="ts">
import { cfg, set } from '../../lib/config'

const { k } = defineProps<{ k: 'fontFamily' | 'tabName' }>()
function save(e: Event) {
  const box = e.target as HTMLInputElement
  box.value = box.value.trim()
  set(k, box.value)
}
</script>

<template>
  <input class="text" :value="cfg[k]" spellcheck="false" autocomplete="off" @change="save">
</template>

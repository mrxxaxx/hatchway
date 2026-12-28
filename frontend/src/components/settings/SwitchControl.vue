<script setup lang="ts">
import { cfg, set } from '../../lib/config'

defineProps<{ k: 'cursorBlink' | 'autoCopy' | 'confirmClose' }>()
</script>

<template>
  <input class="sw" type="checkbox" :data-c="k" :checked="cfg[k]" @change="set(k, ($event.target as HTMLInputElement).checked)">
</template>

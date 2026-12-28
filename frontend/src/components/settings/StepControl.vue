<script setup lang="ts">
import { cfg, set } from '../../lib/config'

const { k, min, max, by } = defineProps<{ k: 'fontSize' | 'lineHeight' | 'padding'; name: string; min: number; max: number; by: number }>()
const go = (n: number) => set(k, Math.min(max, Math.max(min, Math.round((cfg[k] + n * by) * 10) / 10)))
</script>

<template>
  <div class="step" :data-k="k">
    <button :aria-label="`减小${name}`" @click="go(-1)">−</button><output>{{ cfg[k] }}</output><button :aria-label="`增大${name}`" @click="go(1)">+</button>
  </div>
</template>

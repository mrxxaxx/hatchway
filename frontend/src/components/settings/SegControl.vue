<script setup lang="ts" generic="K extends keyof Config">
import { cfg, set, type Config } from '../../lib/config'

defineProps<{ k: K; options: [value: Config[K], name: string][] }>()
</script>

<template>
  <div class="seg" :data-seg="k">
    <button v-for="[value, name] in options" :key="name" :value="String(value)" :aria-pressed="cfg[k] === value" @click="set(k, value)">{{ name }}</button>
  </div>
</template>

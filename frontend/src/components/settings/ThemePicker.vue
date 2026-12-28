<script setup lang="ts">
import { computed } from 'vue'
import { cfg, set } from '../../lib/config'
import { palette, THEMES } from '../../lib/themes'

const themes = computed(() => Object.keys(THEMES).map((name) => ({ name, c: palette(name) })))
</script>

<template>
  <div class="themes">
    <button v-for="{ name, c } in themes" :key="name" class="th" :data-t="name" :aria-pressed="name === cfg.theme" @click="set('theme', name)">
      <b :style="{ background: c.background, color: c.foreground }"><span :style="{ color: c.green }">admin</span>:<span :style="{ color: c.blue }">~</span>$ ls<br><span :style="{ color: c.red }">■</span> <span :style="{ color: c.yellow }">■</span> <span :style="{ color: c.blue }">■</span></b>
      <em>{{ name === 'fnOS' ? 'fnOS（跟随亮暗）' : name }}</em>
    </button>
  </div>
</template>

<script setup lang="ts">
import { onUnmounted } from 'vue'
import { KEYS, mods, press, repeats, type Key } from '../lib/touch'

let timer = 0, repeated = false
function stop() {
  clearTimeout(timer)
  timer = 0
}
function hold(key: Key) {
  stop()
  repeated = false
  if (!repeats(key)) return
  const again = () => {
    repeated = true
    press(key)
    timer = window.setTimeout(again, 70)
  }
  timer = window.setTimeout(again, 400)
}
function tap(key: Key) {
  stop()
  if (!repeated) press(key)
  repeated = false
}
onUnmounted(stop)
</script>

<template>
  <div id="keys" role="toolbar" aria-label="键盘上没有的键" @mousedown.prevent @contextmenu.prevent>
    <button
      v-for="key in KEYS" :key="key.name" tabindex="-1" :aria-label="key.label" :aria-pressed="key.mod ? mods[key.mod] : undefined"
      @pointerdown="hold(key)" @pointerup="stop" @pointercancel="stop" @pointerleave="stop" @click="tap(key)"
    >{{ key.name }}</button>
  </div>
</template>

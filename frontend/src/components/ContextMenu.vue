<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'
import { closeMenu, menu, type Item } from '../lib/menu'

const el = useTemplateRef<HTMLDivElement>('el')
const place = ref({ left: '0', top: '0' })

watch(menu, (m) => {
  const box = el.value
  if (!m || !box) return
  const { clientWidth, clientHeight } = box.parentElement!
  place.value = {
    left: `${Math.max(6, Math.min(m.x, clientWidth - box.offsetWidth - 6))}px`,
    top: `${Math.max(6, Math.min(m.y, clientHeight - box.offsetHeight - 6))}px`,
  }
}, { flush: 'post' })

function pick(item: Item) {
  closeMenu()
  item.run!()
}
</script>

<template>
  <div v-if="menu" id="menu" ref="el" class="menu" role="menu" :style="place">
    <div v-for="(items, i) in menu.groups" :key="i" role="group">
      <button v-for="item in items" :key="item.name" role="menuitem" :disabled="!item.run" :title="item.why" @click="pick(item)">{{ item.name }}<span>{{ item.key }}</span></button>
    </div>
  </div>
</template>

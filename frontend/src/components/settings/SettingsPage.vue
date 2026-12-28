<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import Icon from '../Icon.vue'
import AboutPane from './AboutPane.vue'
import ActPane from './ActPane.vue'
import KeysPane from './KeysPane.vue'
import LookPane from './LookPane.vue'
import { reset } from '../../lib/config'

const PANES = [
  { id: 'look', name: '外观', view: LookPane },
  { id: 'act', name: '交互', view: ActPane },
  { id: 'keys', name: '快捷键', view: KeysPane },
  { id: 'about', name: '关于', view: AboutPane },
] as const

const pane = ref<(typeof PANES)[number]['id']>('look')
const shown = computed(() => PANES.find((p) => p.id === pane.value)!)
const pages = useTemplateRef<HTMLDivElement>('pages')
watch(pane, async () => {
  await nextTick()
  pages.value!.scrollTop = 0
})
</script>

<template>
  <section class="settings" aria-label="设置">
    <nav role="tablist" aria-label="设置分类">
      <button v-for="p in PANES" :key="p.id" role="tab" :data-pane="p.id" :aria-selected="p.id === pane" @click="pane = p.id"><Icon :name="p.id" />{{ p.name }}</button>
      <div class="gap"></div>
      <button id="reset" @click="reset"><Icon name="undo" />恢复默认</button>
    </nav>
    <div ref="pages" class="pages">
      <h2>{{ shown.name }}</h2>
      <component :is="shown.view" />
    </div>
  </section>
</template>

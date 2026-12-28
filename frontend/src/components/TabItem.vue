<script setup lang="ts">
import { computed, onMounted, useTemplateRef, watch } from 'vue'
import Icon from './Icon.vue'
import RenameBox from './RenameBox.vue'
import { colorOf } from '../lib/hosts'
import { tabMenu } from '../lib/menu'
import { activate, close, current, renamingTab, lastOne, leaves, names, tabs, type Tab } from '../lib/tabs'

const { tab } = defineProps<{ tab: Tab }>()
const el = useTemplateRef<HTMLDivElement>('el')
const on = computed(() => tab === current.value)
const label = computed(() => names(tab))
const color = computed(() => colorOf(tab.pane))
const parts = computed(() => leaves(tab.root).length)

const show = () => { if (on.value) el.value?.scrollIntoView({ block: 'nearest', inline: 'nearest' }) }
onMounted(show)
watch(() => [on.value, tabs.indexOf(tab)], show, { flush: 'post' })
</script>

<template>
  <div
    ref="el" class="tab" :class="{ on, set: tab.page }"
    @contextmenu.prevent="tabMenu(tab, $event.clientX, $event.clientY)"
    @auxclick="$event.button === 1 && !lastOne && close(tab)"
  >
    <button role="tab" :aria-selected="on" :title="label.hover" @click="activate(tab)" @dblclick="!tab.page && (renamingTab = tab)"><i v-if="color" class="mark" :style="{ background: color }"></i><Icon class="rail" :name="tab.pane?.ssh ? 'host' : 'term'" /><span>{{ label.short }}</span></button>
    <small v-if="parts > 1" :title="`分成 ${parts} 格`">{{ parts }}</small>
    <button v-if="!lastOne" title="关闭" aria-label="关闭这个标签" @click="close(tab)">×</button>
    <RenameBox v-if="renamingTab === tab" :tab="tab" @contextmenu.stop />
  </div>
</template>

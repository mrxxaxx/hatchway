<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import Icon from './Icon.vue'
import { mouse, phone } from '../lib/host'
import { hosts } from '../lib/hosts'
import { canSplit, closePalette, query, sections, type Row } from '../lib/palette'
import { forgetAll } from '../lib/recent'
import { openHosts, openSettings } from '../lib/tabs'

const box = useTemplateRef<HTMLInputElement>('box')
const list = useTemplateRef<HTMLDivElement>('list')
const at = ref(0)
const rows = computed(() => sections.value.flatMap((s) => s.rows))
const splittable = computed(() => canSplit.value && !phone.value)
const base = (path: string) => path.split('/').pop()

onMounted(() => {
  window.focus()
  if (mouse.value) box.value!.focus()
})
watch(query, () => { at.value = 0 })
async function go(n: number) {
  if (!rows.value.length) return
  at.value = (at.value + n + rows.value.length) % rows.value.length
  await nextTick()
  list.value!.querySelector('.on')?.scrollIntoView({ block: 'nearest' })
}
function choose(row: Row | undefined, split = false, shell?: string) {
  if (!row) return
  closePalette()
  row.run(split && splittable.value ? 'row' : undefined, shell)
}
function key(e: KeyboardEvent) {
  if (e.isComposing) return
  if (e.key === 'ArrowDown') go(1)
  else if (e.key === 'ArrowUp') go(-1)
  else if (e.key === 'Enter') choose(rows.value[at.value], e.altKey)
  else return
  e.preventDefault()
}
function leave(open: () => void) {
  closePalette()
  open()
}
function clear() {
  forgetAll()
  at.value = 0
  box.value!.focus()
}
</script>

<template>
  <div class="veil" @pointerdown.self.prevent="closePalette">
    <div id="palette" role="dialog" aria-label="新建或切换终端">
      <div class="ask">
        <button v-if="phone" class="ico" title="返回" aria-label="返回" @click="closePalette"><Icon name="back" /></button>
        <!-- 不用 v-model：输入法组字过程中也要跟着筛选 -->
        <input
          ref="box" :value="query" placeholder="搜索，或输入目录、用户@地址:端口" aria-label="搜索，或输入目录、用户@地址:端口" autocomplete="off" autocapitalize="off" spellcheck="false"
          role="combobox" aria-expanded="true" aria-controls="palette-list" :aria-activedescendant="rows.length ? `row${at}` : undefined"
          @input="query = ($event.target as HTMLInputElement).value" @keydown="key"
        >
      </div>
      <div id="palette-list" ref="list" class="list" role="listbox" aria-label="可以打开的">
        <template v-for="s in sections" :key="s.name">
          <div v-if="s.name" class="sec"><span>{{ s.name }}</span><button v-if="s.name === '最近'" data-clear @click="clear">清空</button></div>
          <div
            v-for="row in s.rows" :id="`row${rows.indexOf(row)}`" :key="row.id" class="it" :class="{ on: rows.indexOf(row) === at }" :data-row="row.id" role="option" :aria-selected="rows.indexOf(row) === at"
            @click="choose(row, $event.altKey)" @pointermove="at = rows.indexOf(row)"
          >
            <i :style="row.color ? { background: row.color, color: '#fff' } : {}"><Icon :name="row.icon" /></i>
            <b>{{ row.name }}</b><small>{{ row.note }}</small>
            <button v-for="sh in row.shells" :key="sh" class="sh" :title="`用 ${base(sh)} 打开`" @click.stop="choose(row, $event.altKey, sh)">{{ base(sh) }}</button>
            <em v-if="row.jump">切换</em>
            <button v-else-if="splittable" class="ico" title="在分屏中打开（Alt+回车）" aria-label="在分屏中打开" @click.stop="choose(row, true)"><Icon name="split" /></button>
          </div>
        </template>
        <p v-if="!rows.length" class="none">没有匹配的。输入 用户@地址 可以直接连接</p>
        <p v-else-if="hosts.state === 'loading'" class="none">正在读取 SSH 主机…</p>
      </div>
      <div class="end">
        <button data-hosts @click="leave(openHosts)">管理主机</button>
        <button data-settings @click="leave(openSettings)">设置</button>
        <span v-if="splittable">回车打开，Alt+回车在分屏中打开</span>
      </div>
    </div>
  </div>
</template>

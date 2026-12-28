<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import HostForm from './HostForm.vue'
import Icon from './Icon.vue'
import KnownKeys from './KnownKeys.vue'
import { mouse } from '../lib/host'
import { connected, form, hosts, isDirect, openForm, paintOf, refresh, type Host } from '../lib/hosts'
import { connect, connectTo, current } from '../lib/tabs'

const box = useTemplateRef<HTMLInputElement>('box')
const query = ref('')
const group = ref('')
const groups = computed(() => [...new Set(hosts.list.map((h) => h.group).filter(Boolean))])
const only = computed(() => (groups.value.includes(group.value) ? group.value : ''))
const text = computed(() => query.value.trim())
const shown = computed(() => hosts.list.filter((h) => (!only.value || h.group === only.value)
  && `${h.name} ${h.target} ${h.group}`.toLowerCase().includes(text.value.toLowerCase())))
const sections = computed(() => [...groups.value, ''].map((name) => ({ name, list: shown.value.filter((h) => h.group === name) })).filter((s) => s.list.length))
const first = computed(() => sections.value[0]?.list[0])
const direct = computed(() => isDirect(text.value))

watch(() => current.value?.page === 'host', async (on) => {
  if (!on) return
  refresh()
  await nextTick()
  if (!form.open && mouse.value) box.value?.focus()
}, { immediate: true, flush: 'post' })

function go() {
  if (direct.value) connectTo(text.value)
  else if (text.value && first.value) connect(first.value.name)
  else return
  query.value = ''
}
const note = (h: Host) => [h.target, h.jump && `经 ${h.jump}`, h.kind === 'home' && '~/.ssh/config'].filter(Boolean).join(' · ')
</script>

<template>
  <section class="hosts" aria-label="主机">
    <div class="main"><div class="inner">
      <header><h2>主机</h2><button data-add @click="openForm()">＋ 添加主机</button></header>
      <form class="seek" @submit.prevent="go">
        <Icon name="find" />
        <input ref="box" v-model="query" placeholder="搜索主机，或直接输入 用户@地址:端口" aria-label="搜索主机，或直接输入 用户@地址:端口" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button class="ok" :disabled="!direct && !(text && first)">连接</button>
      </form>
      <div v-if="groups.length" class="tools">
        <button v-for="g in ['', ...groups]" :key="g" class="chip" :aria-pressed="g === only" @click="group = g">{{ g || '全部' }}</button>
      </div>
      <p v-if="direct" class="none">按回车连接 {{ text }}</p>
      <template v-for="s in sections" :key="s.name">
        <h3 v-if="groups.length">{{ s.name || '未分组' }}</h3>
        <div class="grid">
          <div v-for="h in s.list" :key="h.name" class="hostcard" :class="{ on: form.open && (form.host ?? form.from)?.name === h.name, hit: text && !direct && h === first }">
            <button :data-host="h.name" :aria-label="`连接 ${h.name}`" :title="note(h)" @click="connect(h.name)"></button>
            <span class="badge" :class="{ live: connected.has(h.name) }" :style="{ background: paintOf(h.color) }"><Icon name="host" /></span>
            <div><b>{{ h.name }}</b><small>{{ note(h) }}</small></div>
            <button class="ico" :data-edit="h.name" :title="h.kind === 'home' ? '复制到应用里' : '修改'" :aria-label="`${h.kind === 'home' ? '复制' : '修改'} ${h.name}`" @click="openForm(h)"><Icon :name="h.kind === 'home' ? 'copy' : 'edit'" /></button>
          </div>
        </div>
      </template>
      <p v-if="hosts.state === 'loading'" class="none">正在读取…</p>
      <p v-else-if="hosts.state === 'error'" class="none">没有读到主机列表 <button class="link" @click="refresh">重试</button></p>
      <p v-else-if="!hosts.list.length && !text" class="none">还没有主机。在上面输入 用户@地址 就能连，也可以先添加</p>
      <p v-else-if="!shown.length && !direct" class="none">没有匹配的主机</p>
      <KnownKeys v-if="hosts.known.length && !text" />
    </div></div>
    <HostForm v-if="form.open" :key="form.host?.name ?? form.from?.name ?? ''" />
  </section>
</template>

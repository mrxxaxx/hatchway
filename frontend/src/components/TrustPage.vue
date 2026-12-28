<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import Icon from './Icon.vue'
import { parseTrust } from '../lib/fail'
import { hosts, paintOf } from '../lib/hosts'
import { active, paletteOpen, closePane, pendingClose, select, type Pane } from '../lib/tabs'

const { pane } = defineProps<{ pane: Pane }>()
const host = computed(() => hosts.list.find((h) => h.name === pane.ssh))
const key = computed(() => parseTrust(pane.trustPrompt))
const via = computed(() => (host.value?.jump ? `正在连接 ${pane.ssh}，经过 ${host.value.jump}` : pane.ssh))
const yes = useTemplateRef<HTMLButtonElement>('yes')

watch(active, async () => {
  await nextTick()
  if (active.value !== pane || paletteOpen.value || pendingClose.value || !yes.value) return
  window.focus()
  yes.value.focus()
}, { immediate: true })
function trust() {
  pane.term?.input('\x15yes\r')
  pane.trustPrompt = ''
  pane.hostKeyChanged = false
  select(pane)
}
</script>

<template>
  <section class="fail trust" role="alertdialog" aria-labelledby="trustt">
    <div>
      <header>
        <span class="badge" :style="{ background: paintOf(host?.color ?? '') }"><Icon name="host" /></span>
        <div><b id="trustt">{{ pane.hostKeyChanged ? `确认 ${key.host || pane.ssh} 的新指纹` : `第一次连接 ${key.host || pane.ssh}` }}</b><small>{{ via }}</small></div>
      </header>
      <p>确认这是你要连的主机，再继续。信任后会记住它，下次不再问。</p>
      <pre v-if="key.print"><small>{{ key.type }} 指纹</small>
{{ key.print }}</pre>
      <pre v-else>{{ pane.trustPrompt }}</pre>
      <p v-if="key.known" class="note">这个指纹以前信任过，应该是同一台主机换了地址。</p>
      <p v-else-if="key.file" class="note">想核对的话，在那台主机上运行下面这条，看指纹是不是一样：<code>ssh-keygen -lf {{ key.file }}</code></p>
      <footer>
        <button data-close @click="closePane(pane)">取消</button>
        <button ref="yes" class="ok" data-trust @click="trust">信任并连接</button>
      </footer>
    </div>
  </section>
</template>

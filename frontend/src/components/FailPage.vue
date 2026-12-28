<script setup lang="ts">
import { computed } from 'vue'
import Icon from './Icon.vue'
import { reason } from '../lib/fail'
import { editHostOf, hosts, paintOf } from '../lib/hosts'
import { closePane, select, type Pane } from '../lib/tabs'

const { pane } = defineProps<{ pane: Pane }>()
const host = computed(() => hosts.list.find((h) => h.name === pane.ssh))
const why = computed(() => reason(pane.failReason))
const where = computed(() => [host.value?.target, host.value?.jump && `经过 ${host.value.jump}`].filter(Boolean).join('，'))
function retry() {
  pane.term?.input('\r')
  select(pane)
}
function renew() {
  pane.term?.input('\x15renew\r')
  select(pane)
}
</script>

<template>
  <section class="fail" role="alert">
    <div>
      <header>
        <span class="badge" :style="{ background: paintOf(host?.color ?? '') }"><Icon name="host" /></span>
        <div><b>连不上 {{ pane.ssh }}</b><small>{{ where }}</small></div>
      </header>
      <p v-if="why">{{ why }}</p>
      <pre>{{ pane.failReason }}</pre>
      <footer>
        <button data-close @click="closePane(pane)">关闭</button>
        <button v-if="!pane.hostKeyChanged" data-fix @click="editHostOf(pane)">{{ host?.kind === 'home' || !host ? '存到应用里再改' : '修改主机' }}</button>
        <button v-if="pane.hostKeyChanged" data-renew @click="renew">重新确认指纹</button>
        <button v-else class="ok" data-retry @click="retry">重试</button>
      </footer>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { plain } from '../lib/fail'
import { forgetKey, hosts, type Known } from '../lib/hosts'

const id = (k: Known) => `${k.print} ${k.raw}`
const sure = ref('')
const busy = ref(false)
const error = ref('')
async function remove(k: Known) {
  if (sure.value !== id(k)) { sure.value = id(k); return }
  busy.value = true
  error.value = await forgetKey(k)
  busy.value = false
  sure.value = ''
}
</script>

<template>
  <details class="known">
    <summary>已信任的指纹（{{ hosts.known.length }}）</summary>
    <p>每次连接都会核对，防止有人冒充你的主机。删掉以后，下次连接会重新问你。你自己 ~/.ssh/known_hosts 里的不列在这里，也不会改动。</p>
    <p v-if="error" class="bad" role="alert">{{ error }}</p>
    <ul>
      <li v-for="k in hosts.known" :key="id(k)">
        <div><b>{{ plain(k.name) || '以前的记录，看不出是哪台' }}</b><code>{{ k.print }} · {{ k.type }}</code></div>
        <button :class="{ sure: sure === id(k) }" :disabled="busy" :aria-label="`删除 ${plain(k.name) || k.print} 的指纹`" @click="remove(k)" @blur="sure = ''">{{ sure === id(k) ? '确定删除？' : '删除' }}</button>
      </li>
    </ul>
  </details>
</template>

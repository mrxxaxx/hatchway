<script setup lang="ts">
import { computed, onMounted, reactive, ref, useTemplateRef } from 'vue'
import Icon from './Icon.vue'
import { closeForm, COLORS, deleteHost, form, formTitle, hosts, saveHost } from '../lib/hosts'
import { connect, editHosts } from '../lib/tabs'

const { host, from } = form
const title = formTitle()
const src = host ?? from ?? {}
const { name = '', addr = '', user = '', port = '', key = '', jump = '', group = '', color = '', cmd = '' } = src
const f = reactive({ name, addr: addr || name, user, port, key, jump, group, color, cmd })
const secret = ref('')
const forget = ref(false)
const error = ref('')
const busy = ref(false)
const sure = ref(false)
const box = useTemplateRef<HTMLFormElement>('box')

const editable = !host || host.kind === 'own'
const groups = computed(() => [...new Set(hosts.list.map((h) => h.group).filter(Boolean))])
const jumps = computed(() => [...new Set([...hosts.list.map((h) => h.name).filter((n) => n !== host?.name), jump].filter(Boolean))])

onMounted(() => box.value?.querySelector<HTMLElement>('input,footer button')?.focus())

async function run(job: Promise<string>) {
  busy.value = true
  error.value = ''
  error.value = await job
  busy.value = false
  if (!error.value) closeForm()
  return !error.value
}
async function save(then = false) {
  if (!box.value!.reportValidity()) return
  f.name = f.name.trim() || f.addr.trim()
  if (await run(saveHost(host?.name ?? '', f, secret.value, forget.value)) && then) connect(f.name)
}
function remove() {
  if (sure.value) run(deleteHost(host!.name))
  else sure.value = true
}
</script>

<template>
  <form id="hostform" ref="box" aria-labelledby="hostt" autocomplete="off" @submit.prevent="save()" @keydown.esc.stop="closeForm">
    <header>
      <h2 id="hostt">{{ title }}</h2>
      <button type="button" class="ico" data-cancel title="关闭" aria-label="关闭" @click="closeForm"><Icon name="close" /></button>
    </header>
    <div class="body">
      <template v-if="editable">
        <p v-if="from?.kind === 'home'">~/.ssh/config 不会改动。名称不变时，以应用里的这台为准。</p>
        <h3>主机</h3>
        <label>名称<input v-model="f.name" name="name" maxlength="100" placeholder="留空则用地址" spellcheck="false" autocapitalize="off"></label>
        <div class="two">
          <label>地址<input v-model="f.addr" name="addr" required placeholder="IP 或域名" spellcheck="false" autocapitalize="off"></label>
          <label class="port">端口<input v-model="f.port" name="port" inputmode="numeric" maxlength="5" placeholder="22"></label>
        </div>
        <label>分组<input v-model="f.group" name="group" list="groups" maxlength="50" placeholder="不分组"></label>
        <datalist id="groups"><option v-for="g in groups" :key="g" :value="g"></option></datalist>
        <div class="colors" role="group" aria-label="颜色">
          颜色<div><button v-for="[n, v] in Object.entries(COLORS)" :key="n" type="button" :data-color="n" :title="v[0]" :aria-label="v[0]" :aria-pressed="f.color === n" :style="{ background: v[1] }" @click="f.color = n"></button></div>
        </div>
        <h3>登录</h3>
        <label>用户名<input v-model="f.user" name="user" placeholder="和这里的用户名相同" spellcheck="false" autocapitalize="off" autocomplete="off"></label>
        <label>密码<input v-model="secret" name="secret" type="password" autocomplete="new-password" :placeholder="host?.saved && !forget ? '已保存，不改就留空' : '不填则连接时再问'"></label>
        <p v-if="host?.saved && !secret">{{ forget ? '保存后清除密码' : '密码加密保存，连接时自动填写' }} <button type="button" class="link" data-forget @click="forget = !forget">{{ forget ? '撤销' : '清除密码' }}</button></p>
        <p v-else>密码加密保存，连接时自动填写</p>
        <label>密钥<input v-model="f.key" name="key" list="keys" placeholder="自动（用默认的密钥）" spellcheck="false" autocapitalize="off"></label>
        <datalist id="keys"><option v-for="k in hosts.keys" :key="k" :value="k"></option></datalist>
        <h3>更多</h3>
        <label>跳板机<select v-model="f.jump" name="jump"><option value="">不用</option><option v-for="j in jumps" :key="j">{{ j }}</option></select></label>
        <label>连上后执行<input v-model="f.cmd" name="cmd" placeholder="例如 tmux attach" spellcheck="false" autocapitalize="off"></label>
        <p>其他选项可以<button type="button" class="link" data-raw @click="editHosts">直接改配置文件</button></p>
      </template>
      <p v-else>“{{ host!.name }}”写在别的文件里，或者和别的名称写在同一行，这里改不了，要<button type="button" class="link" data-raw @click="editHosts">直接改配置文件</button>。</p>
    </div>
    <p v-if="error" class="bad" role="alert">{{ error }}</p>
    <footer v-if="editable">
      <button v-if="host" type="button" class="del" data-del :disabled="busy" @click="remove">{{ sure ? '确定删除？' : '删除' }}</button>
      <button data-save :disabled="busy">保存</button>
      <button type="button" class="ok" data-go :disabled="busy" @click="save(true)">保存并连接</button>
    </footer>
  </form>
</template>

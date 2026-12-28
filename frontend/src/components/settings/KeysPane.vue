<script setup lang="ts">
import Icon from '../Icon.vue'
import { cfg } from '../../lib/config'
import { MAC } from '../../lib/host'
import { capsOf, GROUPS, hint, recorder, restore, startRecord, stopRecord } from '../../lib/shortcuts'

const text = (id: string) => (recorder.id === id ? '请按键…' : hint(id) || '未设置')
function start(id: string, e: MouseEvent) {
  startRecord(id);
  (e.currentTarget as HTMLElement).focus()
}
function blur(id: string) { if (recorder.id === id) stopRecord() }
</script>

<template>
  <div>
    <template v-for="(actions, group) in GROUPS" :key="group">
      <h3>{{ group }}</h3>
      <div class="card">
        <div v-for="({ name }, id) in actions" :key="id" class="row" :data-key="id">
          <span>{{ name }}<small role="status">{{ recorder.noteId === id ? recorder.note : '' }}</small></span>
          <div class="gap"></div>
          <button v-if="id in cfg.keys" class="ico" title="恢复默认" :aria-label="`${name}：恢复默认`" @click="restore(id)"><Icon name="undo" /></button>
          <button class="key" :class="{ rec: recorder.id === id }" title="点击修改" :aria-label="`${name}：${text(id)}，点击修改`" @click="start(id, $event)" @blur="blur(id)">
            <template v-if="recorder.id !== id && capsOf(id).length"><kbd v-for="k in capsOf(id)" :key="k">{{ k }}</kbd></template>
            <template v-else>{{ text(id) }}</template>
          </button>
        </div>
      </div>
    </template>
    <h3>固定</h3>
    <div class="card">
      <div class="row"><span>不能改的键<small>{{ MAC ? '' : 'Ctrl+Insert 复制，Shift+Insert 粘贴；' }}Ctrl+C 中断程序，Ctrl+L 清屏；在 vim、tmux 里按住 {{ MAC ? 'Option' : 'Shift' }} 拖动可以选文字</small></span></div>
    </div>
  </div>
</template>

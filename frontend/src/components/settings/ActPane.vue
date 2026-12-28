<script setup lang="ts">
import SegControl from './SegControl.vue'
import SwitchControl from './SwitchControl.vue'
import { computed, onMounted } from 'vue'
import { cfg, set } from '../../lib/config'
import { IN_FNOS } from '../../lib/host'
import { everydayShells, loadShells, shellName, shells } from '../../lib/hosts'

const IDLES: [number, string][] = [[15, '15 分钟'], [30, '30 分钟'], [60, '1 小时'], [240, '4 小时'], [0, '不断开']]
onMounted(loadShells)
const choices = computed(() => (cfg.shell && !everydayShells.value.includes(cfg.shell) ? [...everydayShells.value, cfg.shell] : everydayShells.value))
</script>

<template>
  <div>
    <h3>打开和关闭</h3>
    <div class="card">
      <label v-if="shells.list.length" class="row"><span>默认 shell<small>只管这里新开的终端，不改系统账号；SSH 主机不受影响</small></span><select id="shell" :value="cfg.shell" @change="set('shell', ($event.target as HTMLSelectElement).value)">
        <option value="">跟随系统（{{ shellName(shells.system) }}）</option>
        <option v-for="s in choices" :key="s" :value="s">{{ shellName(s) }}{{ shells.list.includes(s) ? '' : '（没有安装）' }}</option>
      </select></label>
      <div class="row"><span>新终端打开在<small>当前目录：沿用正在看的那个终端所在的目录</small></span><SegControl k="newDir" :options="[['same', '当前目录'], ['home', '家目录']]" /></div>
      <div class="row"><span>shell 退出后<small>输入 exit 或按 Ctrl+D；分屏时只关那一格，最后一个终端关掉时连窗口一起关</small></span><SegControl k="onExit" :options="[['close', '关闭'], ['keep', '保留']]" /></div>
      <label class="row"><span>闲置后断开<small>多久没动键盘和鼠标，就断开停在提示符上的终端；有程序在跑的和 SSH 主机不断开</small></span><select id="idle" :value="cfg.idle" @change="set('idle', +($event.target as HTMLSelectElement).value)">
        <option v-for="[n, name] in IDLES" :key="n" :value="n">{{ name }}</option>
      </select></label>
      <label class="row"><span>关闭前提醒<small>有程序在跑或连着 SSH 主机时，关闭终端、关闭或刷新页面先确认{{ IN_FNOS ? '；点 fnOS 窗口右上角的 × 会直接关，拦不住' : '' }}</small></span><SwitchControl k="confirmClose" /></label>
    </div>
    <h3>选择和滚动</h3>
    <div class="card">
      <label class="row"><span>选中即复制<small>选中文字后直接放进剪贴板</small></span><SwitchControl k="autoCopy" /></label>
      <label class="row"><span>回滚行数<small>往上翻最多能看到多少行历史输出</small></span><select id="scrollback" :value="cfg.scrollback" @change="set('scrollback', +($event.target as HTMLSelectElement).value)">
        <option v-for="n in [1000, 10000, 50000]" :key="n" :value="n">{{ n.toLocaleString('en-US') }}</option>
      </select></label>
    </div>
  </div>
</template>

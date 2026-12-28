<script setup lang="ts">
import SegControl from './SegControl.vue'
import StepControl from './StepControl.vue'
import SwitchControl from './SwitchControl.vue'
import TermPreview from './TermPreview.vue'
import TextControl from './TextControl.vue'
import ThemePicker from './ThemePicker.vue'
import { cfg } from '../../lib/config'
import { phone } from '../../lib/host'

const FONTS = ['Cascadia Mono', 'JetBrains Mono', 'Fira Code', 'SF Mono', 'Menlo', 'Consolas', 'Courier New']
</script>

<template>
  <div>
    <TermPreview />
    <h3>配色方案</h3>
    <ThemePicker />
    <h3>文字</h3>
    <div class="card">
      <label class="row">字体<TextControl id="font" k="fontFamily" list="fonts" placeholder="默认" /></label>
      <datalist id="fonts"><option v-for="f in FONTS" :key="f">{{ f }}</option></datalist>
      <div class="row">字号<StepControl k="fontSize" name="字号" :min="8" :max="40" :by="1" /></div>
      <div class="row">行距<StepControl k="lineHeight" name="行距" :min="1" :max="2" :by="0.1" /></div>
      <div class="row">边距<StepControl k="padding" name="边距" :min="0" :max="40" :by="4" /></div>
    </div>
    <h3>光标</h3>
    <div class="card">
      <div class="row">形状<SegControl k="cursorStyle" :options="[['block', '方块'], ['bar', '竖线'], ['underline', '下划线']]" /></div>
      <label class="row">闪烁<SwitchControl k="cursorBlink" /></label>
    </div>
    <h3>{{ phone ? '终端名称' : '标签' }}</h3>
    <div class="card">
      <div v-if="!phone" class="row"><span>位置<small>自动：fnOS 窗口里在顶部，浏览器标签页里在侧栏。在顶部时，只有一个终端就不显示</small></span><SegControl k="layout" :options="[['auto', '自动'], ['side', '侧栏'], ['top', '顶部']]" /></div>
      <div class="row"><span>名称<small>自动：当前目录或正在执行的命令。{{ phone ? '右上角菜单里' : '双击标签' }}可以单独改名</small></span><SegControl k="titleMode" :options="[['auto', '自动'], ['fixed', '固定']]" /></div>
      <label v-if="cfg.titleMode === 'fixed'" class="row">固定名称<TextControl id="tabname" k="tabName" placeholder="终端" maxlength="60" /></label>
    </div>
  </div>
</template>

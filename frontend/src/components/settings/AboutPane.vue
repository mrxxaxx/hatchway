<script setup lang="ts">
import { mouse } from '../../lib/host'
import icon from '../../../../fpk/ICON_256.PNG?inline'
import wechat from '../../assets/wechat.png?inline'

const version = document.querySelector<HTMLMetaElement>('meta[name="version"]')?.content
const repo = 'https://github.com/mrxxaxx/hatchway'
const links = [['点个星', ''], ['反馈问题', '/issues'], ['更新日志', '/releases']]
</script>

<template>
  <div>
    <div class="card about">
      <img :src="icon" alt="" width="56" height="56">
      <div><b>终端</b><span id="version">{{ version ? `版本 ${version}` : '开发版' }}</span><small>作者 徐徐啊</small></div>
      <div class="links">
        <a v-for="[name, path] in links" :key="name" :href="repo + path" target="_blank" rel="noopener noreferrer">{{ name }}</a>
      </div>
    </div>
    <h3>赞赏</h3>
    <div class="card about">
      <img class="qr" :src="wechat" alt="微信赞赏码" width="132" height="132">
      <div>
        <b>为爱发电，电费随缘</b>
        <p>如果这个终端帮你省了点事，可以用微信扫码充点电，几块钱也是心意。</p>
        <p>留言写上“终端”，我就知道是哪个应用收到的。</p>
        <p>赞赏不会解锁任何功能，所有功能本来就都是你的。</p>
        <p v-if="!mouse" class="dim">在手机上可以长按图片保存，再用微信“扫一扫”从相册里选。</p>
      </div>
    </div>
  </div>
</template>

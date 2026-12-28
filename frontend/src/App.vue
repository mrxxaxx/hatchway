<script setup lang="ts">
import { watchEffect } from 'vue'
import CloseBox from './components/CloseBox.vue'
import ContextMenu from './components/ContextMenu.vue'
import FindBar from './components/FindBar.vue'
import HostsPage from './components/HostsPage.vue'
import KeyRow from './components/KeyRow.vue'
import PaletteBox from './components/PaletteBox.vue'
import PhoneBar from './components/PhoneBar.vue'
import PhoneList from './components/PhoneList.vue'
import TabBar from './components/TabBar.vue'
import TermArea from './components/TermArea.vue'
import TextSheet from './components/TextSheet.vue'
import SettingsPage from './components/settings/SettingsPage.vue'
import { install, paint } from './lib/bridge'
import { cfg, side } from './lib/config'
import { closeFind, find } from './lib/find'
import { IN_FNOS, followHost, isDark, mouse, signedOut, phone, sdk } from './lib/host'
import { refresh } from './lib/hosts'
import { watchIdle } from './lib/idle'
import { confirmSignedIn, signIn, watchLogin } from './lib/login'
import { closeMenu, menu } from './lib/menu'
import { closePalette } from './lib/palette'
import { listen } from './lib/shortcuts'
import { active, paletteOpen, slideDirection, closeList, pendingClose, current, headline, hidden, phoneListOpen, openFirst, textSheet, shouldConfirm, single } from './lib/tabs'
import { watchKeyboard } from './lib/touch'

const root = document.documentElement
watchEffect(() => {
  root.dataset.os = isDark.value ? 'dark' : 'light'
  paint(root)
})
watchEffect(() => {
  document.title = headline.value
  sdk.value?.setTitle(headline.value).catch(() => {})
})

install()
listen(window)
document.addEventListener('pointerdown', (e) => { if (!(e.target as Element).closest('#menu,#more')) closeMenu() })
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.isComposing) return
  if (menu.value) closeMenu()
  else if (paletteOpen.value) closePalette()
  else if (phoneListOpen.value) closeList()
  else if (find.open) closeFind()
})
window.addEventListener('beforeunload', (e) => { if (shouldConfirm()) e.preventDefault() })

if (confirmSignedIn()) {
  openFirst()
  refresh()
}
followHost()
watchLogin()
watchIdle()
watchKeyboard()
</script>

<template>
  <section v-if="signedOut" class="out" role="alert">
    <b>请先登录 fnOS</b>
    <p>登录已失效，打开过的终端都已断开</p>
    <button v-if="!IN_FNOS" @click="signIn">去登录</button>
  </section>
  <div v-else class="app" :class="{ fnos: IN_FNOS, single, 'side-tabs': !phone && !single && side && !hidden, hidden }" :style="{ '--side': `${cfg.sideWidth}px` }">
    <PhoneBar v-if="phone" />
    <TabBar v-else />
    <FindBar />
    <div class="body">
      <div class="terms" :class="{ next: slideDirection > 0, prev: slideDirection < 0 }">
        <SettingsPage :class="{ on: current?.page === 'set' }" />
        <HostsPage :class="{ on: current?.page === 'host' }" />
        <TermArea />
      </div>
      <KeyRow v-if="!mouse && active && !active.failReason && !active.trustPrompt" />
    </div>
    <Transition name="rise"><PhoneList v-if="phone && phoneListOpen" /></Transition>
    <PaletteBox v-if="paletteOpen" />
    <TextSheet v-if="textSheet" />
    <ContextMenu />
    <CloseBox v-if="pendingClose" />
  </div>
</template>

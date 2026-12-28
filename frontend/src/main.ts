import { createApp } from 'vue'
import App from './App.vue'
import { startTerminal } from './terminal'
import type { Bridge } from './types'
import './styles/app.css'

let shell: Bridge | undefined
try {
  shell = window.parent !== window ? window.parent.hatchway : undefined
} catch {}

if (shell) startTerminal(shell)
else createApp(App).mount('#root')

<script setup lang="ts">
import { labelOf, numberOf, type Pane } from '../lib/tabs'

defineProps<{ pane: Pane }>()
</script>

<template>
  <strong class="pname">
    <template v-if="numberOf(pane)">终端 {{ numberOf(pane) }}（</template><b>{{ labelOf(pane) }}</b><template v-if="numberOf(pane)">）</template>
  </strong>
</template>

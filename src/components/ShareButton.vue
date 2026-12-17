<template>
  <button ref="trigger" class="page-share-button" type="button" title="分享此页面" aria-label="分享当前页面" aria-haspopup="dialog" :aria-expanded="opened" @click="open">
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7" /></svg>
  </button>
</template>
<script setup>
import { onUnmounted, ref } from "vue";
import { openSharePanel } from "../utils/sharePanel";
const trigger = ref(null);
const opened = ref(false);
let close;
function open() {
  if (opened.value) return;
  opened.value = true;
  close = openSharePanel(trigger.value, () => { opened.value = false; });
}
onUnmounted(() => close?.());
</script>
<style>
button.page-share-button{display:inline-flex;align-items:center;justify-content:center;flex:0 0 40px;width:40px;height:40px;min-height:40px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--muted,#526258);cursor:pointer;box-shadow:none}
button.page-share-button:hover,button.page-share-button[aria-expanded="true"]{background:#dfebdf;color:#203e2b}
button.page-share-button:focus-visible{outline:2px solid #347b64;outline-offset:3px}
@media(max-width:60rem){button.page-share-button{width:44px;height:44px;min-height:44px;flex-basis:44px}}
</style>

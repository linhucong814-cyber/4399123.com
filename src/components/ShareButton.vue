<template>
  <div class="page-share">
    <button class="page-share-button" type="button" :disabled="busy" aria-label="分享当前页面" @click="share">
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7" /></svg>
      <span>分享</span>
    </button>
    <span v-if="status" class="page-share-status" role="status">{{ status }}</span>
    <div v-if="manualUrl" class="page-share-manual">
      <label>复制此链接<input :value="manualUrl" readonly aria-label="页面分享链接" @focus="$event.target.select()" /></label>
      <button type="button" aria-label="关闭分享链接" @click="manualUrl = ''">关闭</button>
    </div>
  </div>
</template>
<script setup>
import { onUnmounted, ref } from "vue";
import { sharePage, shareUrl } from "../utils/share";
const busy = ref(false);
const status = ref("");
const manualUrl = ref("");
let timer;
onUnmounted(() => clearTimeout(timer));
async function share() {
  busy.value = true;
  status.value = "";
  manualUrl.value = "";
  try {
    const result = await sharePage();
    if (result === null) manualUrl.value = shareUrl();
    else status.value = result;
    clearTimeout(timer);
    timer = setTimeout(() => { status.value = ""; }, 3500);
  } finally { busy.value = false; }
}
</script>
<style>
.page-share{position:relative;display:inline-flex;align-items:center}
.page-share-button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:6px 10px;border:1px solid var(--line,#d4dcd4);border-radius:6px;background:transparent;color:var(--ink,#161b18);font:inherit;font-size:14px;white-space:nowrap;cursor:pointer}
.page-share-button:hover{background:var(--yellow,#f3cb55)}
.page-share-button:focus-visible{outline:2px solid #246bb0;outline-offset:3px}
.page-share-button:disabled{opacity:.6;cursor:wait}
.page-share-status,.page-share-manual{position:absolute;right:0;top:calc(100% + 10px);padding:12px;border:1px solid var(--line,#d4dcd4);border-radius:8px;background:var(--bg,#f6f7f0);color:var(--ink,#161b18);box-shadow:0 4px 16px #0002;z-index:120;white-space:nowrap;font-size:14px}
.page-share-manual{width:min(300px,80vw);white-space:normal}
.page-share-manual input{display:block;width:100%;margin:8px 0;padding:8px;box-sizing:border-box;font:inherit}
@media(max-width:60rem){.page-share-button{min-height:44px}}
</style>

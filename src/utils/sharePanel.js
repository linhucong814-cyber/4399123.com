import { sharePage, shareUrl } from "./share.js";

const fallbackImage = "https://4399123.com/assets/brand/4399123-share-20261029.png";
export const shareIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7"/></svg>';
let activeClose;
let sequence = 0;
const styles = `
dialog.site-share-dialog{position:fixed;inset:auto;margin:0;box-sizing:border-box;width:360px;max-width:calc(100vw - 24px);max-height:calc(100dvh - 32px);padding:0;border:1px solid #d8e2d9;border-radius:16px;background:#fcfdf8;color:#18251e;box-shadow:0 16px 60px #18362926;font:14px/1.5 system-ui,-apple-system,sans-serif;overflow:auto;text-align:left}
dialog.site-share-dialog::backdrop{background:#14271c26}
.site-share-dialog *{box-sizing:border-box}
.site-share-dialog .share-panel-header{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 12px}
.site-share-dialog h2{margin:0;font:650 16px/1.4 system-ui,-apple-system,sans-serif;color:#18251e}
.site-share-dialog .share-panel-close{display:grid;place-items:center;min-width:36px;width:36px;min-height:36px;padding:0;border:0;border-radius:50%;background:transparent;color:#536459;font:24px/1 system-ui;cursor:pointer;box-shadow:none}
.site-share-dialog .share-panel-close:hover{background:#edf3eb}
.site-share-dialog .share-panel-body{padding:0 18px 18px}
.site-share-dialog .share-preview{overflow:hidden;border:1px solid #e0e7de;border-radius:10px;background:white}
.site-share-dialog .share-preview img{display:block;width:100%;aspect-ratio:1.903;object-fit:cover;background:#e7f2e7}
.site-share-dialog .share-preview-copy{padding:13px 14px}
.site-share-dialog .share-preview-title{margin:0 0 5px;font-size:16px;font-weight:650;line-height:1.45;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.site-share-dialog .share-preview-description{margin:0;color:#637066;font-size:13px;line-height:1.6;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.site-share-dialog .share-preview-domain{margin:9px 0 0;color:#7b857d;font-size:11px;letter-spacing:.04em}
.site-share-dialog .share-link-label{display:block;margin:16px 0 6px;font-size:12px;color:#637066}
.site-share-dialog .share-link-input{width:100%;min-height:42px;padding:9px 11px;border:1px solid #d9e2d8;border-radius:8px;color:#536459;background:#f3f6ef;font:12px/1.5 system-ui;text-overflow:ellipsis;box-shadow:none}
.site-share-dialog .share-panel-actions{display:flex;gap:10px;margin-top:14px}
.site-share-dialog .share-action{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:10px;border:1px solid #d2ded1;border-radius:8px;background:#fff;color:#233d2d;font:600 14px/1.4 system-ui;cursor:pointer;box-shadow:none}
.site-share-dialog .share-action-primary{background:#203e2b;border-color:#203e2b;color:#fff}
.site-share-dialog .share-action:hover{filter:brightness(.96)}
.site-share-dialog .share-action:disabled{opacity:.55;cursor:wait}
.site-share-dialog :is(button,input):focus-visible{outline:2px solid #347b64;outline-offset:3px}
.site-share-dialog .share-panel-status{min-height:18px;margin:10px 0 0;color:#34704b;font-size:12px}
@media(max-width:600px){dialog.site-share-dialog{left:12px!important;right:12px;top:auto!important;bottom:max(12px,env(safe-area-inset-bottom));width:auto;max-height:calc(100dvh - 24px)}.site-share-dialog .share-panel-close{min-height:44px;width:44px}.site-share-dialog .share-panel-header{padding-top:10px;padding-bottom:8px}}
`;

export function pageShareDetails() {
  return {
    title: document.title,
    description: document.head.querySelector('meta[name="description"]')?.content || "",
    image: document.head.querySelector('meta[property="og:image"]')?.content || fallbackImage,
    url: shareUrl(),
  };
}

export function openSharePanel(trigger, onClose = () => {}) {
  activeClose?.();
  const data = pageShareDetails();
  const dialog = document.createElement("dialog");
  const id = `share-panel-title-${++sequence}`;
  dialog.className = "site-share-dialog";
  dialog.setAttribute("aria-labelledby", id);
  dialog.innerHTML = `<style>${styles}</style><div class="share-panel-header"><h2 id="${id}">分享此页面</h2><button type="button" class="share-panel-close" aria-label="关闭分享面板">×</button></div><div class="share-panel-body"><div class="share-preview"><img alt="当前页面分享封面"><div class="share-preview-copy"><p class="share-preview-title"></p><p class="share-preview-description"></p><p class="share-preview-domain">4399123.com</p></div></div><label class="share-link-label" for="${id}-link">页面链接</label><input id="${id}-link" class="share-link-input" readonly><div class="share-panel-actions"><button type="button" class="share-action share-action-primary" data-action="copy">复制链接</button><button type="button" class="share-action" data-action="system">${shareIcon}系统分享</button></div><p class="share-panel-status" role="status" aria-live="polite"></p></div>`;
  dialog.querySelector(".share-preview-title").textContent = data.title.replace(/\s*\|\s*4399123$/, "");
  dialog.querySelector(".share-preview-description").textContent = data.description;
  const img = dialog.querySelector("img");
  img.src = data.image;
  img.onerror = () => { img.onerror = null; img.src = fallbackImage; };
  const input = dialog.querySelector("input");
  input.value = data.url;
  input.addEventListener("focus", () => input.select());
  const status = dialog.querySelector('[role="status"]');
  const copy = dialog.querySelector('[data-action="copy"]');
  const system = dialog.querySelector('[data-action="system"]');
  if (typeof navigator.share !== "function") system.remove();
  let disposed = false;
  function manualCopy() {
    status.textContent = "请长按或选中上方链接复制。";
    input.focus();
    input.select();
  }
  copy.onclick = async () => {
    copy.disabled = true;
    try {
      if (!navigator.clipboard?.writeText) return manualCopy();
      await navigator.clipboard.writeText(data.url);
      status.textContent = "链接已复制，可以粘贴给朋友。";
    } catch { manualCopy(); }
    finally { copy.disabled = false; }
  };
  system.onclick = async () => {
    system.disabled = true;
    status.textContent = "";
    try {
      const result = await sharePage({ title: data.title, url: data.url });
      if (result === null) manualCopy();
      else status.textContent = result;
    } finally { system.disabled = false; }
  };
  const previousOverflow = document.body.style.overflow;
  function position() {
    if (window.innerWidth <= 600) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(360, window.innerWidth - 24);
    const height = Math.min(dialog.scrollHeight, window.innerHeight - 32);
    dialog.style.left = `${Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12))}px`;
    dialog.style.top = `${Math.max(16, Math.min(rect.bottom + 10, window.innerHeight - height - 16))}px`;
  }
  function cleanup() {
    if (disposed) return;
    disposed = true;
    window.removeEventListener("resize", position);
    document.body.style.overflow = previousOverflow;
    dialog.remove();
    if (activeClose === close) activeClose = null;
    onClose();
    if (trigger.isConnected) trigger.focus({ preventScroll: true });
  }
  function close() { if (dialog.open) dialog.close(); cleanup(); }
  dialog.addEventListener("close", cleanup);
  dialog.querySelector(".share-panel-close").onclick = close;
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
  });
  document.body.append(dialog);
  dialog.showModal();
  document.body.style.overflow = "hidden";
  position();
  window.addEventListener("resize", position);
  activeClose = close;
  return close;
}

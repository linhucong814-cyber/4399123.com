import { sharePage, shareUrl } from './share-core-v1.js';
// Embedded works already have a share control in the surrounding site navigation.
if (window.top === window.self) {
  const host = document.createElement('aside');
  host.setAttribute('aria-label', '分享页面');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>:host{position:fixed;right:16px;bottom:max(16px,env(safe-area-inset-bottom));z-index:1000;font:14px system-ui;color:#17221a}button{min-height:44px;padding:8px 16px;border:1px solid #b8c9bd;border-radius:8px;background:#f4f7ee;color:#17221a;font:inherit;cursor:pointer;box-shadow:0 2px 8px #0002}button:focus-visible{outline:3px solid #2676bd;outline-offset:3px}[role=status]{display:block;background:#f4f7ee;border-radius:6px;padding:4px}input{width:240px;max-width:70vw;padding:10px;font:inherit;display:block}</style><button type="button" aria-label="分享当前页面">↗ 分享</button><span role="status"></span><input aria-label="复制页面分享链接" readonly hidden>`;
  const button = root.querySelector('button');
  const input = root.querySelector('input');
  input.style.display = 'none';
  let timer;
  button.onclick = async () => {
    button.disabled = true;
    input.style.display = 'none';
    const result = await sharePage();
    button.disabled = false;
    root.querySelector('[role=status]').textContent = result || '';
    if (result === null) { input.hidden = false; input.style.display = 'block'; input.value = shareUrl(); input.focus(); input.select(); }
    clearTimeout(timer);
    timer = setTimeout(() => { root.querySelector('[role=status]').textContent = ''; }, 3500);
  };
  document.body.append(host);
}

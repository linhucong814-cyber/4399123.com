import { openSharePanel, shareIcon } from './share-panel-v2.js';
// Embedded works use the share control in the surrounding site navigation.
if (window.top === window.self) {
  const host = document.createElement('aside');
  host.setAttribute('aria-label', '分享页面');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>:host{position:fixed;right:16px;bottom:max(16px,env(safe-area-inset-bottom));z-index:1000}button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid #d6e2d5;border-radius:50%;background:#fcfdf8;color:#385240;cursor:pointer;box-shadow:0 2px 10px #18362912}button:hover,button[aria-expanded=true]{background:#dfebdf}button:focus-visible{outline:2px solid #347b64;outline-offset:3px}</style><button type="button" title="分享此页面" aria-label="分享当前页面" aria-haspopup="dialog" aria-expanded="false">${shareIcon}</button>`;
  const button = root.querySelector('button');
  button.onclick = () => {
    button.setAttribute('aria-expanded', 'true');
    openSharePanel(button, () => button.setAttribute('aria-expanded', 'false'));
  };
  document.body.append(host);
}

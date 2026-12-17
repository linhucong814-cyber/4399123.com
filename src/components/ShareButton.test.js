// @vitest-environment jsdom
import { mount, flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ShareButton from './ShareButton.vue';
let wrapper;
beforeEach(() => {
  document.head.innerHTML = '<meta name="description" content="作品说明"><meta property="og:image" content="https://4399123.com/cover.png">';
  document.title = '测试作品 | 4399123';
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event('close')); };
  vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue() }, share: vi.fn().mockResolvedValue() });
  wrapper = mount(ShareButton, { attachTo: document.body });
});
afterEach(() => { wrapper.unmount(); vi.unstubAllGlobals(); document.body.innerHTML = ''; });
describe('share details', () => {
  it('opens a preview from an icon without immediately sending or copying', async () => {
    expect(wrapper.text()).toBe('');
    await wrapper.get('button').trigger('click');
    expect(document.querySelector('dialog').open).toBe(true);
    expect(document.querySelector('.share-preview-title').textContent).toBe('测试作品');
    expect(document.querySelector('dialog img').src).toBe('https://4399123.com/cover.png');
    expect(navigator.share).not.toHaveBeenCalled();
    expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true');
  });
  it('copies directly without invoking system sharing', async () => {
    await wrapper.get('button').trigger('click');
    document.querySelector('[data-action="copy"]').click();
    await flushPromises();
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('https://4399123.com/');
    expect(navigator.share).not.toHaveBeenCalled();
    expect(document.querySelector('[role="status"]').textContent).toContain('链接已复制');
  });
  it('offers selection if clipboard is denied', async () => {
    navigator.clipboard.writeText.mockRejectedValue(new Error('denied'));
    await wrapper.get('button').trigger('click');
    document.querySelector('[data-action="copy"]').click();
    await flushPromises();
    expect(document.activeElement).toBe(document.querySelector('dialog input'));
    expect(document.querySelector('[role="status"]').textContent).toContain('选中');
  });
  it('restores focus and scrolling after closing', async () => {
    document.body.style.overflow = 'auto';
    await wrapper.get('button').trigger('click');
    expect(document.body.style.overflow).toBe('hidden');
    document.querySelector('[aria-label="关闭分享面板"]').click();
    await flushPromises();
    expect(document.querySelector('dialog')).toBe(null);
    expect(document.body.style.overflow).toBe('auto');
    expect(document.activeElement).toBe(wrapper.get('button').element);
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('false');
    document.body.style.overflow = '';
  });
  it('handles native close and unmount cleanup', async () => {
    await wrapper.get('button').trigger('click');
    document.querySelector('dialog').close();
    await flushPromises();
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('false');
    await wrapper.get('button').trigger('click');
    wrapper.unmount();
    expect(document.querySelector('dialog')).toBe(null);
    expect(document.body.style.overflow).toBe('');
  });
  it('hides unsupported system sharing', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn() } });
    await wrapper.get('button').trigger('click');
    expect(document.querySelector('[data-action="system"]')).toBe(null);
  });
});

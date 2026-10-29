// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isShareablePath, sharePage, shareUrl } from './share';
afterEach(() => vi.unstubAllGlobals());
describe('sharing', () => {
  it('removes tracking and token queries while keeping the detail identity', () => {
    expect(shareUrl(new URL('https://4399123.com/works/demo?token=secret#settings'))).toBe('https://4399123.com/works/demo');
    expect(isShareablePath('/account/settings')).toBe(false);
    expect(isShareablePath('/vibe-coding/prompt-library/4/edit/')).toBe(false);
    expect(isShareablePath('/community/posts/4')).toBe(true);
  });
  it('uses native share with the page title and clean link', async () => {
    const share = vi.fn().mockResolvedValue();
    vi.stubGlobal('navigator', { share });
    expect(await sharePage({ title: '作品', url: 'https://4399123.com/works/demo' })).toBe('已分享');
    expect(share).toHaveBeenCalledWith({ title: '作品', url: 'https://4399123.com/works/demo' });
  });
  it('does not copy or report success when the user cancels', async () => {
    const writeText = vi.fn();
    vi.stubGlobal('navigator', { share: vi.fn().mockRejectedValue(new DOMException('', 'AbortError')), clipboard: { writeText } });
    expect(await sharePage()).toBe('');
    expect(writeText).not.toHaveBeenCalled();
  });
  it('falls back to clipboard on unsupported or denied sharing', async () => {
    const writeText = vi.fn().mockResolvedValue();
    vi.stubGlobal('navigator', { share: vi.fn().mockRejectedValue(new Error('denied')), clipboard: { writeText } });
    expect(await sharePage({ url: 'https://4399123.com/blog' })).toBe('链接已复制');
    expect(writeText).toHaveBeenCalledWith('https://4399123.com/blog');
  });
  it('requests a selectable link if clipboard is unavailable or denied', async () => {
    vi.stubGlobal('navigator', {});
    expect(await sharePage()).toBe(null);
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    expect(await sharePage()).toBe(null);
  });
});

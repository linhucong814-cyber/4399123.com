export function shareUrl(location = window.location) {
  // Share public page identity; never forward reset tokens, tracking or login redirects.
  return `https://4399123.com${location.pathname.replace(/\/index\.html$/, "/")}`;
}

export async function sharePage({ title = document.title, url = shareUrl() } = {}) {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return "已分享";
    } catch (error) {
      if (error.name === "AbortError") return "";
      // A denied system share can still use the clipboard.
    }
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return "链接已复制";
    } catch { /* Older browsers can still offer a selectable link below. */ }
  }
  return null;
}

export function isShareablePath(path) {
  return !/^\/(?:admin|account|login|register|forgot-password|reset-password|verify-email)(?:\/|$)/.test(path)
    && !/^\/vibe-coding\/(?:share(?:\/|$)|prompt-library\/(?:new|\d+\/edit)(?:\/|$))/.test(path);
}

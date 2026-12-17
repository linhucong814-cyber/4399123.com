<template>
  <nav
    class="site-nav"
    :class="{
      'site-nav--community': isCommunityRoute,
      'site-nav--home': isHomeRoute,
      'site-nav--scrolled': isPageScrolled,
    }"
    aria-label="主导航"
  >
    <div class="site-nav-shell">
      <a class="site-nav-brand site-nav-wordmark" href="/" aria-label="4399123 首页">
        <img class="site-nav-brand-logo" src="/assets/brand/4399123-domain-logo-transparent.png" alt="" width="40" height="40" />
        <span>4399123.com</span>
      </a>

      <div class="site-nav-desktop">
        <div class="site-nav-primary" aria-label="主要入口">
          <a class="site-nav-link" :class="{ 'site-nav-link--active': isHomeRoute }" href="/" :aria-current="isHomeRoute ? 'page' : undefined">首页</a>
          <a
            v-for="item in primaryItems"
            :key="item.href"
            class="site-nav-link"
            :class="{ 'site-nav-link--active': isPrimaryItemActive(item) }"
            :href="item.href"
            :aria-current="isPrimaryItemActive(item) ? 'page' : undefined"
          >
            {{ item.label }}
          </a>
        </div>

        <div class="site-nav-actions">
          <ShareButton v-if="isShareablePath(currentPath)" :key="currentPath" />
          <a v-if="!user" class="site-nav-login" :href="loginHref">登入</a>
          <div
            v-else
            ref="userMenuRoot"
            class="site-nav-menu site-nav-account-menu"
            :class="{ 'site-nav-menu--open': isUserMenuOpen }"
            @mouseenter="openUserMenu"
            @mouseleave="scheduleCloseUserMenu"
            @focusout="handleUserMenuFocusOut"
          >
            <button
              ref="userMenuTrigger"
              id="site-nav-account-trigger"
              class="site-nav-account-trigger"
              type="button"
              aria-haspopup="menu"
              :aria-expanded="isUserMenuOpen"
              aria-controls="site-nav-account-menu"
              @click="toggleUserMenu"
            >
              <span class="site-nav-account-name">{{ user.username }}</span>
              <span class="site-nav-menu-caret" aria-hidden="true">⌄</span>
            </button>
            <div
              v-show="isUserMenuOpen"
              id="site-nav-account-menu"
              class="site-nav-menu-panel site-nav-account-panel"
              role="menu"
              aria-labelledby="site-nav-account-trigger"
            >
              <a class="site-nav-menu-item" href="/account" role="menuitem">用户后台</a>
              <a class="site-nav-menu-item" href="/account/settings" role="menuitem">账户设置</a>
              <a class="site-nav-menu-item" href="/help" role="menuitem">帮助中心</a>
              <template v-if="user.isAdmin">
                <a class="site-nav-menu-item" href="/admin" role="menuitem">管理后台</a>
                <a class="site-nav-menu-item" href="/admin/vibe-coding-submissions" role="menuitem">
                  作品审核
                </a>
              </template>
            </div>
          </div>

          <a
            class="site-nav-submit"
            href="/vibe-coding/share"
            :class="{ 'site-nav-submit--active': isSubmissionRoute }"
            :aria-current="isSubmissionRoute ? 'page' : undefined"
          >
            投稿
          </a>
        </div>
      </div>

      <div class="site-nav-mobile-actions">
        <ShareButton v-if="isShareablePath(currentPath)" :key="currentPath" />
        <button
          ref="mobileMenuTrigger"
          class="site-nav-mobile-trigger"
          type="button"
          aria-haspopup="dialog"
          :aria-expanded="isMobileMenuOpen"
          aria-controls="site-nav-mobile-dialog"
          :aria-label="isMobileMenuOpen ? '关闭导航菜单' : '打开导航菜单'"
          @click="toggleMobileMenu"
        >
          <span class="site-nav-mobile-trigger-icon" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
          <span class="site-nav-mobile-trigger-text">菜单</span>
        </button>
      </div>

    </div>
  </nav>

  <Teleport to="body">
    <div v-if="isMobileMenuOpen" class="site-nav-drawer-layer">
      <button
        class="site-nav-drawer-backdrop"
        type="button"
        tabindex="-1"
        aria-label="关闭导航菜单"
        @click="closeMobileMenu"
      ></button>
      <section
        id="site-nav-mobile-dialog"
        ref="mobileDrawer"
        class="site-nav-drawer"
        role="dialog"
        tabindex="-1"
        aria-modal="true"
        aria-labelledby="site-nav-drawer-title"
      >
        <div class="site-nav-drawer-head">
          <div>
            <p class="site-nav-drawer-kicker">4399123</p>
            <h2 id="site-nav-drawer-title" class="site-nav-drawer-title">导航菜单</h2>
          </div>
          <button
            ref="mobileCloseButton"
            class="site-nav-drawer-close"
            type="button"
            aria-label="关闭导航菜单"
            @click="closeMobileMenu"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div class="site-nav-drawer-body">
          <div class="site-nav-drawer-section" aria-labelledby="site-nav-mobile-primary-title">
            <h3 id="site-nav-mobile-primary-title" class="site-nav-drawer-label">探索</h3>
            <a
              v-for="item in primaryItems"
              :key="`mobile-${item.href}`"
              class="site-nav-drawer-link site-nav-drawer-link--primary"
              :class="{ 'site-nav-drawer-link--active': isPrimaryItemActive(item) }"
              :href="item.href"
              :aria-current="isPrimaryItemActive(item) ? 'page' : undefined"
              @click="closeMobileMenu"
            >
              {{ item.label }}
            </a>
          </div>

          <div class="site-nav-drawer-section" aria-labelledby="site-nav-mobile-account-title">
            <h3 id="site-nav-mobile-account-title" class="site-nav-drawer-label">账户</h3>
            <a
              v-if="!user"
              class="site-nav-drawer-link"
              :href="loginHref"
              @click="closeMobileMenu"
            >
              登入
            </a>
            <template v-else>
              <a class="site-nav-drawer-link" href="/account" @click="closeMobileMenu">
                {{ user.username }} · 用户后台
              </a>
              <a class="site-nav-drawer-link" href="/account/settings" @click="closeMobileMenu">
                账户设置
              </a>
              <a class="site-nav-drawer-link" href="/help" @click="closeMobileMenu">帮助中心</a>
              <template v-if="user.isAdmin">
                <a class="site-nav-drawer-link" href="/admin" @click="closeMobileMenu">管理后台</a>
                <a
                  class="site-nav-drawer-link"
                  href="/admin/vibe-coding-submissions"
                  @click="closeMobileMenu"
                >
                  作品审核
                </a>
              </template>
            </template>
          </div>
        </div>

        <div class="site-nav-drawer-actions site-nav-drawer-actions--single">
          <a
            class="site-nav-drawer-submit"
            href="/vibe-coding/share"
            :aria-current="isSubmissionRoute ? 'page' : undefined"
            @click="closeMobileMenu"
          >
            投稿作品
          </a>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup>
import ShareButton from "./ShareButton.vue";
import { isShareablePath } from "../utils/share";
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import { authState, refreshAuth } from "../services/authState";

const props = defineProps({
  items: {
    type: Array,
    required: true,
  },
  currentPath: {
    type: String,
    default: "/",
  },
});

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

const user = computed(() => authState.user);
const isPageScrolled = ref(false);
const isUserMenuOpen = ref(false);
const isMobileMenuOpen = ref(false);
const userMenuRoot = ref(null);
const userMenuTrigger = ref(null);
const mobileMenuTrigger = ref(null);
const mobileDrawer = ref(null);
const mobileCloseButton = ref(null);

const primaryItems = computed(() => props.items.filter((item) => item.primary));
const currentComparablePath = computed(() => normalizePath(props.currentPath));
const isCommunityRoute = computed(
  () =>
    currentComparablePath.value === "/community" ||
    currentComparablePath.value.startsWith("/community/"),
);
const isHomeRoute = computed(() => currentComparablePath.value === "/");
const isSubmissionRoute = computed(
  () => currentComparablePath.value === "/vibe-coding/share",
);
const loginHref = computed(() => {
  const current = `${window.location.pathname}${window.location.search}`;
  if (current.startsWith("/login")) return "/login";
  if (current.startsWith("/register")) {
    const next = new URLSearchParams(window.location.search).get("next");
    return next ? `/login?next=${encodeURIComponent(next)}` : "/login";
  }
  return `/login?next=${encodeURIComponent(current)}`;
});

let userMenuCloseTimer = 0;
let previousBodyOverflow = "";
let isBodyScrollLockedByNav = false;
const menuCloseDelay = 260;

onMounted(() => {
  loadUser();
  syncPageScroll();
  window.addEventListener("scroll", syncPageScroll, { passive: true });
  document.addEventListener("pointerdown", handleDocumentPointerDown);
  document.addEventListener("keydown", handleDocumentKeydown);
});

onUnmounted(() => {
  clearUserMenuCloseTimer();
  window.removeEventListener("scroll", syncPageScroll);
  document.removeEventListener("pointerdown", handleDocumentPointerDown);
  document.removeEventListener("keydown", handleDocumentKeydown);
  unlockBodyScroll();
});

function syncPageScroll() {
  isPageScrolled.value = window.scrollY > 32;
}

function normalizePath(path) {
  if (!path || typeof path !== "string") return "/";
  const pathname = path.split(/[?#]/, 1)[0] || "/";
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

function itemPath(item) {
  if (!item?.href || item.external || !item.href.startsWith("/")) return "";
  return normalizePath(item.href);
}

function isItemActive(item) {
  const path = itemPath(item);
  return Boolean(
    path &&
      (currentComparablePath.value === path || currentComparablePath.value.startsWith(`${path}/`)),
  );
}

function isPrimaryItemActive(item) {
  if (itemPath(item) === "/works" && isSubmissionRoute.value) {
    return false;
  }
  return isItemActive(item);
}

async function loadUser() {
  try {
    await refreshAuth();
  } catch {
    // signed-out or network error: the nav falls back to the 登入 link
  }
}

function clearUserMenuCloseTimer() {
  if (!userMenuCloseTimer) return;
  window.clearTimeout(userMenuCloseTimer);
  userMenuCloseTimer = 0;
}

function openUserMenu() {
  clearUserMenuCloseTimer();
  isUserMenuOpen.value = true;
}

function toggleUserMenu() {
  clearUserMenuCloseTimer();
  const nextState = !isUserMenuOpen.value;
  isUserMenuOpen.value = nextState;
}

function scheduleCloseUserMenu() {
  clearUserMenuCloseTimer();
  userMenuCloseTimer = window.setTimeout(() => {
    isUserMenuOpen.value = false;
  }, menuCloseDelay);
}

function handleUserMenuFocusOut(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) {
    scheduleCloseUserMenu();
  }
}

function handleDocumentPointerDown(event) {
  if (isUserMenuOpen.value && !userMenuRoot.value?.contains(event.target)) {
    isUserMenuOpen.value = false;
  }
}

function handleDocumentKeydown(event) {
  if (isMobileMenuOpen.value) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMobileMenu();
      return;
    }
    if (event.key === "Tab") {
      trapMobileFocus(event);
    }
    return;
  }

  if (event.key !== "Escape") return;
  if (isUserMenuOpen.value) {
    event.preventDefault();
    isUserMenuOpen.value = false;
    nextTick(() => userMenuTrigger.value?.focus());
  }
}

function toggleMobileMenu() {
  if (isMobileMenuOpen.value) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
}

function openMobileMenu() {
  if (isMobileMenuOpen.value) return;
  isUserMenuOpen.value = false;
  isMobileMenuOpen.value = true;
  lockBodyScroll();
  nextTick(() => mobileCloseButton.value?.focus());
}

function closeMobileMenu() {
  if (!isMobileMenuOpen.value) return;
  isMobileMenuOpen.value = false;
  unlockBodyScroll();
  nextTick(() => mobileMenuTrigger.value?.focus());
}

function lockBodyScroll() {
  if (isBodyScrollLockedByNav) return;
  previousBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  isBodyScrollLockedByNav = true;
}

function unlockBodyScroll() {
  if (!isBodyScrollLockedByNav) return;
  document.body.style.overflow = previousBodyOverflow;
  previousBodyOverflow = "";
  isBodyScrollLockedByNav = false;
}

function trapMobileFocus(event) {
  const drawer = mobileDrawer.value;
  if (!drawer) return;

  const focusableElements = Array.from(drawer.querySelectorAll(focusableSelector)).filter(
    (element) => element.getClientRects().length > 0 && element.getAttribute("aria-hidden") !== "true",
  );
  if (!focusableElements.length) {
    event.preventDefault();
    drawer.focus();
    return;
  }

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  const activeElement = document.activeElement;

  if (event.shiftKey && (activeElement === firstElement || !drawer.contains(activeElement))) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && (activeElement === lastElement || !drawer.contains(activeElement))) {
    event.preventDefault();
    firstElement.focus();
  }
}
</script>

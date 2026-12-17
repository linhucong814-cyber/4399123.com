    (function () {
      const days = Array.isArray(window.DAILY_NEWS_DAYS) ? window.DAILY_NEWS_DAYS : [];
      const feed = document.getElementById("feed");
      const dateFilter = document.getElementById("date-filter");
      const searchInput = document.getElementById("search-input");
      const drawerLayer = document.getElementById("drawer-layer");
      const menuOpen = document.getElementById("menu-open");
      const menuClose = document.getElementById("menu-close");
      const menuBackdrop = document.getElementById("menu-backdrop");

      for (const day of days) {
        const opt = document.createElement("option");
        opt.value = day.date;
        opt.textContent = day.label || day.date;
        dateFilter.appendChild(opt);
      }

      function escapeHtml(value) {
        return String(value)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      function httpsSource(value) {
        try {
          const url = new URL(String(value || ""));
          return url.protocol === "https:" ? url.href : "";
        } catch {
          return "";
        }
      }

      function matchesQuery(day, query) {
        if (!query) return true;
        const hay = [
          day.label,
          day.date,
          ...(day.trends || []),
          ...((day.items || []).flatMap((item) => [item.title, item.detail, item.source || ""])),
        ]
          .join("\n")
          .toLowerCase();
        return hay.includes(query);
      }

      function render() {
        const selected = dateFilter.value;
        const query = searchInput.value.trim().toLowerCase();
        const visible = days.filter((day) => {
          if (selected !== "all" && day.date !== selected) return false;
          return matchesQuery(day, query);
        });

        if (!visible.length) {
          feed.innerHTML = '<div class="empty">没有匹配的资讯，换个日期或关键词试试。</div>';
          return;
        }

        feed.innerHTML = visible
          .map((day) => {
            const items = (day.items || [])
              .filter((item) => {
                if (!query) return true;
                const text = [item.title, item.detail, item.source || ""].join("\n").toLowerCase();
                return text.includes(query) || (day.trends || []).join("\n").toLowerCase().includes(query);
              })
              .map((item) => {
                const sourceUrl = httpsSource(item.source);
                const source = sourceUrl
                  ? '<a class="source" href="' + escapeHtml(sourceUrl) + '" target="_blank" rel="noopener noreferrer">来源</a>'
                  : "";
                return (
                  '<article class="item">' +
                  "<h3>" + escapeHtml(item.title) + "</h3>" +
                  "<p>" + escapeHtml(item.detail) + "</p>" +
                  source +
                  "</article>"
                );
              })
              .join("");

            const trends = (day.trends || []).length
              ? '<div class="trends"><h4>当天趋势</h4><ul>' +
                day.trends.map((t) => "<li>" + escapeHtml(t) + "</li>").join("") +
                "</ul></div>"
              : "";

            return (
              '<section class="day" data-date="' + escapeHtml(day.date) + '">' +
              '<div class="day-head"><h2 class="day-label">' + escapeHtml(day.label || day.date) + "</h2>" +
              '<span class="day-date">' + escapeHtml(day.date) + "</span></div>" +
              items +
              trends +
              "</section>"
            );
          })
          .join("");
      }

      function openMenu() {
        drawerLayer.hidden = false;
        drawerLayer.classList.add("open");
        menuOpen.setAttribute("aria-expanded", "true");
        document.body.style.overflow = "hidden";
        menuClose.focus();
      }
      function closeMenu() {
        drawerLayer.classList.remove("open");
        drawerLayer.hidden = true;
        menuOpen.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
        menuOpen.focus();
      }

      dateFilter.addEventListener("change", render);
      searchInput.addEventListener("input", render);
      menuOpen.addEventListener("click", openMenu);
      menuClose.addEventListener("click", closeMenu);
      menuBackdrop.addEventListener("click", closeMenu);
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && drawerLayer.classList.contains("open")) closeMenu();
      });


      const menus = Array.from(document.querySelectorAll(".site-nav-menu"));
      function closeMenus(except) {
        for (const menu of menus) {
          if (menu === except) continue;
          menu.classList.remove("site-nav-menu--open");
          const trigger = menu.querySelector(".site-nav-menu-trigger");
          const panel = menu.querySelector(".site-nav-menu-panel");
          if (trigger) trigger.setAttribute("aria-expanded", "false");
          if (panel) panel.style.display = "none";
        }
      }
      function setMenu(menu, open) {
        menu.classList.toggle("site-nav-menu--open", open);
        const trigger = menu.querySelector(".site-nav-menu-trigger");
        const panel = menu.querySelector(".site-nav-menu-panel");
        if (trigger) trigger.setAttribute("aria-expanded", open ? "true" : "false");
        if (panel) panel.style.display = open ? "" : "none";
      }
      for (const menu of menus) {
        const trigger = menu.querySelector(".site-nav-menu-trigger");
        menu.addEventListener("mouseenter", () => { closeMenus(menu); setMenu(menu, true); });
        menu.addEventListener("mouseleave", () => setMenu(menu, false));
        if (trigger) {
          trigger.addEventListener("click", () => {
            const open = trigger.getAttribute("aria-expanded") !== "true";
            closeMenus(menu);
            setMenu(menu, open);
          });
        }
      }
      document.addEventListener("click", (event) => {
        if (!event.target.closest(".site-nav-menu")) closeMenus(null);
      });

      async function sharePage() {
        const data = { title: document.title, url: location.href };
        try {
          if (navigator.share) await navigator.share(data);
          else if (navigator.clipboard) await navigator.clipboard.writeText(location.href);
        } catch (err) {}
      }
      for (const button of document.querySelectorAll(".page-share-button")) {
        button.addEventListener("click", sharePage);
      }

      render();
    })();
  
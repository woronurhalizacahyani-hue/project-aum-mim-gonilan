(() => {
  const main = document.getElementById("main");
  const sidebar = document.getElementById("nav-sidebar");
  const desktopToggle = document.getElementById("toggle-nav-sidebar");
  const mobileToggle = document.getElementById("admin-mobile-nav-toggle");
  if (!main || !sidebar || (!desktopToggle && !mobileToggle)) return;

  const mobile = window.matchMedia("(max-width: 767px)");

  function setMobileOpen(open) {
    main.classList.toggle("mobile-nav-open", open);
    sidebar.setAttribute("aria-expanded", String(open));
    if (mobileToggle) {
      mobileToggle.setAttribute("aria-expanded", String(open));
      mobileToggle.setAttribute("aria-label", open ? "Tutup menu admin" : "Buka menu admin");
    }
  }

  function syncViewport() {
    if (mobile.matches) {
      setMobileOpen(false);
    } else {
      main.classList.remove("mobile-nav-open");
      const open = main.classList.contains("shifted");
      sidebar.setAttribute("aria-expanded", String(open));
      if (desktopToggle) {
        desktopToggle.setAttribute("aria-expanded", String(open));
      }
    }
  }

  syncViewport();
  mobile.addEventListener("change", syncViewport);

  mobileToggle?.addEventListener("click", (event) => {
    if (!mobile.matches) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    setMobileOpen(!main.classList.contains("mobile-nav-open"));
  }, true);

  document.addEventListener("click", (event) => {
    if (!mobile.matches || !main.classList.contains("mobile-nav-open")) return;
    const target = event.target;
    if (target instanceof Node && (sidebar.contains(target) || mobileToggle?.contains(target))) return;
    setMobileOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (mobile.matches && event.key === "Escape" && main.classList.contains("mobile-nav-open")) {
      setMobileOpen(false);
      mobileToggle?.focus();
    }
  });
})();

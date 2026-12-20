// Switch tabs without reloading the page, so the banner and photo are never redrawn.
// If anything goes wrong, the browser simply opens the page the normal way.
(() => {
  let latest = 0;
  // The page currently shown, without the #section part.
  const pageOf = (url) => { const u = new URL(url, location.href); return u.origin + u.pathname + u.search; };
  let current = pageOf(location.href);

  async function show(url, addToHistory) {
    const request = ++latest;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(response.status);
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      if (request !== latest) return;            // a newer click replaced this one
      document.querySelector(".wrap").replaceWith(page.querySelector(".wrap"));
      document.title = page.title;
      if (addToHistory) history.pushState(null, "", url);
      current = pageOf(url);
      const target = new URL(url, location.href).hash;
      const el = target && document.getElementById(decodeURIComponent(target.slice(1)));
      if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
    } catch {
      location.assign(url);
    }
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("nav a");
    // leave new-tab and new-window clicks to the browser
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(link.href, link.href !== location.href);
  });

  // Back and Forward. Jumping to a #section on the same page also fires this event;
  // leave those to the browser so it scrolls to the section.
  window.addEventListener("popstate", () => {
    if (pageOf(location.href) === current) return;
    show(location.href, false);
  });
})();

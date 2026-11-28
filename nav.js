// Switch tabs without reloading the page, so the banner and photo are never redrawn.
// If anything goes wrong, the browser simply opens the page the normal way.
(() => {
  let latest = 0;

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
      window.scrollTo(0, 0);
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

  window.addEventListener("popstate", () => show(location.href, false));   // Back and Forward
})();

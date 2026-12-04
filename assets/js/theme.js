// The footer's theme button: switches light and dark. The button starts
// hidden and this shows it, so there's never a button that does nothing
// without JavaScript. The head script in default.html applies the saved
// choice on the next page load.

{
  const themeButton = document.getElementById("theme-button");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setTheme(dark) {
    const root = document.documentElement;
    themeButton.setAttribute("aria-pressed", String(dark));
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    document.querySelector('meta[name="theme-color"]').content = dark ? "#0b0b0c" : "#fafafa";
    document.querySelector('meta[name="color-scheme"]').content = dark ? "dark" : "light";
    try {
      if (dark) localStorage.setItem("theme", "dark");
      else localStorage.removeItem("theme");
    } catch (e) {
      // storage blocked: the theme still changes, just for this page
    }
  }

  // dark sets data-theme on <html>, which swaps the colour tokens.
  // Crossfades where the browser can and motion is welcome; otherwise
  // the switch is instant
  function switchTheme() {
    const dark = document.documentElement.dataset.theme !== "dark";
    if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(() => setTheme(dark));
    else setTheme(dark);
  }

  if (themeButton) {
    themeButton.setAttribute("aria-pressed", String(document.documentElement.dataset.theme === "dark"));
    themeButton.hidden = false;
    themeButton.addEventListener("click", switchTheme);
  }
}

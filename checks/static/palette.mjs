// The theme-color the theme command sets for each theme is written out by
// hand, so it must match each theme's --background in the stylesheet, or
// the phone's status bar won't match the page.

import { read, rules, declaration, lineAt } from "./lib.mjs";

const THEME_FILE = "_includes/terminal/commands/theme.html";
const CSS = "assets/css/main.css";

// a token's value from the selector's rules outside any media query; a later
// rule wins, as in the browser
function tokens(selector) {
  const found = rules(CSS).filter((r) => !r.at.length && r.selectors.length === 1 && r.selectors[0] === selector);
  return (name) => {
    const values = found.map((r) => declaration(r.body, name)).filter(Boolean);
    return values.at(-1)?.toLowerCase() || null;
  };
}

export default function check() {
  const errors = [];
  const light = tokens(":root");
  const dark = tokens(':root[data-theme="dark"]');

  const theme = read(THEME_FILE);
  const meta = theme.match(/theme-color"\]'\)\.content = dark \? "(#\w+)" : "(#\w+)"/);
  if (!meta) {
    errors.push(`${THEME_FILE}: the theme command's theme-color line wasn't found. Update checks/static/palette.mjs if it changed`);
  } else {
    const line = lineAt(theme, meta.index);
    if (meta[1].toLowerCase() !== dark("--background")) errors.push(`${THEME_FILE}:${line}: dark theme-color ${meta[1]} isn't the dark --background ${dark("--background")}`);
    if (meta[2].toLowerCase() !== light("--background")) errors.push(`${THEME_FILE}:${line}: light theme-color ${meta[2]} isn't --background ${light("--background")}`);
  }
  return { errors };
}

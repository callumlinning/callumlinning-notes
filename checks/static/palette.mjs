// Colours written out by hand in the terminal must match the stylesheet's
// tokens: the colophon's light palette, and the theme-color the theme
// command sets for each theme.

import { read, rules, declaration, lineAt } from "./lib.mjs";

const COLOPHON_FILE = "_includes/terminal/commands/colophon.html";
const THEME_FILE = "_includes/terminal/commands/theme.html";
const CSS = "assets/css/main.css";

// colophon label -> token
const COLOPHON = { background: "--background", text: "--text", muted: "--muted", lines: "--border" };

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
  const text = read(COLOPHON_FILE);
  const light = tokens(":root");
  const dark = tokens(':root[data-theme="dark"]');

  const rows = [...text.matchAll(/\["(background|text|muted|lines)", "(#[0-9a-fA-F]{3,8})"\]/g)];
  if (rows.length !== Object.keys(COLOPHON).length) {
    errors.push(`${COLOPHON_FILE}: expected the colophon's ${Object.keys(COLOPHON).length} colour rows, found ${rows.length}. Update checks/static/palette.mjs if they changed`);
  }
  for (const m of rows) {
    const [, label, value] = m;
    const want = light(COLOPHON[label]);
    if (value.toLowerCase() !== want) {
      errors.push(`${COLOPHON_FILE}:${lineAt(text, m.index)}: colophon says ${label} is ${value}, but ${COLOPHON[label]} in ${CSS} is ${want}`);
    }
  }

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

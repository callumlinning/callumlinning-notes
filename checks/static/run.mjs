// Runs every static check. Exits 1 if any reports an error; warnings are
// printed but don't fail.

import timers from "./timers.mjs";
import deferrals from "./deferrals.mjs";
import palette from "./palette.mjs";
import specs from "./specs.mjs";

const CHECKS = { timers, deferrals, palette, specs };

let failed = false;
for (const [name, check] of Object.entries(CHECKS)) {
  const { errors = [], warnings = [] } = check();
  for (const e of errors) console.error(`✗ ${name}: ${e}`);
  for (const w of warnings) console.warn(`! ${name} (warning): ${w}`);
  if (errors.length) failed = true;
  else console.log(`✓ ${name}${warnings.length ? ` (${warnings.length} warning${warnings.length === 1 ? "" : "s"})` : ""}`);
}
process.exit(failed ? 1 : 0);

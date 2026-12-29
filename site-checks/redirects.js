// Reads the exact-path rules of a Cloudflare _redirects file, the only kind this
// site uses. The local preview and the link check both follow them.
import { readFileSync } from "node:fs";

export function readRedirects(file) {
  const rules = new Map();
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [from, to, status] = line.trim().split(/\s+/);
    if (from.includes("*") || from.includes(":")) {
      throw new Error(`_redirects: patterns are not supported by the checks: ${from}`);
    }
    rules.set(from, { to, status: Number(status) });
  }
  return rules;
}

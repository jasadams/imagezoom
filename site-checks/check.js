// Checks a built site: nothing loads from elsewhere, no advertising or leftovers
// of the old blog software, and every internal link, anchor and image works.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { readRedirects } from "./redirects.js";

const host = "imagezoom.yellowgorilla.net";

const banned =
  /adsense|googlesyndication|google_ad|dreamhost|promo-code|uniblue|registrybooster|spreadfirefox|from=sfx|affiliat|movable ?type|sixapart|mt-search|mt-atom|mt-xmlrpc|mt-site|mtview|rsd\.xml|trackback|<meta[^>]+name="generator"/i;

function files(dir) {
  return readdirSync(dir, { recursive: true })
    .map((name) => join(dir, name))
    .filter((path) => statSync(path).isFile());
}

// The path of the file a link ends up at, following _redirects, or null if it
// ends nowhere. Links that leave for another site are accepted as they are.
function resolve(site, redirects, path) {
  for (let hops = 0; hops < 5; hops++) {
    const rule = redirects.get(path);
    if (rule) {
      if (/^https?:/.test(rule.to)) return "external";
      path = rule.to;
      // A 200 rule serves the named file; anything else sends the browser on.
      if (rule.status === 200) return isFile(site, path) ? path : null;
      continue;
    }
    return isFile(site, path) ? path : null;
  }
  return null;
}

function isFile(site, path) {
  const file = join(site, path);
  return existsSync(file) && statSync(file).isFile();
}

// The addresses in a stylesheet, a <style> element or a style attribute.
function cssReferences(css) {
  const urls = [
    ...css.matchAll(/url\(\s*['"]?([^'")]+)/g),
    ...css.matchAll(/@import\s+['"]([^'"]+)/g),
  ];
  return urls.map(([, url]) => ({ url, loads: true }));
}

// Every address in a file, and whether the browser fetches it to show the page.
function references(text, name) {
  if (name.endsWith(".css")) return cssReferences(text);
  const found = [];
  for (const [, css] of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    found.push(...cssReferences(css));
  }
  for (const [tag, element] of text.matchAll(/<([a-z0-9]+)\b[^>]*>/gi)) {
    const attributes = /\s([a-z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi;
    for (const [, attribute, double, single, bare] of tag.matchAll(attributes)) {
      const value = (double ?? single ?? bare).replaceAll("&amp;", "&");
      const key = attribute.toLowerCase();
      if (key === "style") found.push(...cssReferences(value));
      if (!["href", "src", "srcset", "action", "poster", "data"].includes(key)) continue;
      const alternate = element === "link" && /rel=["']?alternate/.test(tag);
      const loads = key !== "action" && !(key === "href" && (element !== "link" || alternate));
      found.push({ url: value, loads, form: key === "action" });
    }
  }
  return found;
}

export function checkSite(site) {
  const problems = [];
  const redirects = readRedirects(join(site, "_redirects"));
  const text = /\.(php|html|xml|css|txt)$|_redirects$|_headers$/;

  for (const file of files(site)) {
    const name = "/" + relative(site, file);
    if (/\.(njk|md|json)$|\/_includes\/|\/releases\/.*\.njk/.test(name)) {
      problems.push(`${name}: a source file was published`);
    }
    if (!text.test(name)) continue;
    const content = readFileSync(file, "utf8");

    const ad = content.match(banned);
    if (ad) problems.push(`${name}: contains "${ad[0]}"`);
    if (/<(script|iframe|frame|object|embed|applet|base)\b|\son[a-z]+\s*=\s*"|javascript:|http-equiv="refresh"/i.test(content)) {
      problems.push(`${name}: contains a script, frame, plug-in or redirect tag`);
    }
    if (!/\.(php|html|xml|css)$/.test(name)) continue;

    for (const { url, loads, form } of references(content, name)) {
      if (form && url.startsWith("https://www.paypal.com/")) continue;
      const target = new URL(url, `http://${host}${name}`);
      if (!/^https?:$/.test(target.protocol)) {
        problems.push(`${name}: unexpected address ${url}`);
        continue;
      }
      if (target.host !== host) {
        if (loads || form) problems.push(`${name}: loads from another site: ${url}`);
        continue;
      }
      // Browsers block these on an https:// page. Feeds, which are read
      // elsewhere, use whole http:// addresses.
      if (loads && !name.endsWith(".xml") && /^http:/i.test(url)) {
        problems.push(`${name}: loads over http: ${url}`);
      }
      const path = resolve(site, redirects, decodeURIComponent(target.pathname));
      if (!path) {
        problems.push(`${name}: broken link ${url}`);
        continue;
      }
      const anchor = target.hash.slice(1);
      if (anchor && path !== "external") {
        const page = readFileSync(join(site, path), "utf8");
        if (!page.includes(`id="${anchor}"`)) problems.push(`${name}: missing anchor ${url}`);
      }
    }
  }

  for (const [from, { to }] of redirects) {
    if (!to.startsWith("http") && !resolve(site, redirects, from)) {
      problems.push(`_redirects: ${from} does not end at a file`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = checkSite(process.argv[2] ?? "_site");
  for (const problem of problems) console.error(problem);
  console.log(problems.length ? `${problems.length} problems` : "Site checks passed");
  process.exit(problems.length ? 1 : 0);
}

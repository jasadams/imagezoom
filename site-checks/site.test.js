import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { after, before, test } from "node:test";
import { checkSite } from "./check.js";

const root = resolve(import.meta.dirname, "..");
let work;

// Builds a throwaway copy of the project, so tests can add and break files.
function build() {
  execFileSync(process.execPath, [join(root, "node_modules/@11ty/eleventy/cmd.cjs"), "--quiet"], {
    cwd: work,
  });
  return join(work, "_site");
}

const read = (path) => readFileSync(join(work, "_site", path), "utf8");

before(() => {
  work = mkdtempSync(join(tmpdir(), "imagezoom-site-"));
  for (const item of ["website", "site-checks", "eleventy.config.js", "package.json"]) {
    cpSync(join(root, item), join(work, item), { recursive: true });
  }
  symlinkSync(join(root, "node_modules"), join(work, "node_modules"));
});

after(() => rmSync(work, { recursive: true, force: true }));

test("the built site passes the checks", () => {
  assert.deepEqual(checkSite(build()), []);
});

test("every download is published unchanged", () => {
  const site = build();
  const downloads = readdirSync(join(work, "website"), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".xpi"))
    .map((entry) => relative(join(work, "website"), join(entry.parentPath, entry.name)));
  assert.ok(downloads.length > 30);
  for (const name of downloads) {
    assert.deepEqual(readFileSync(join(site, name)), readFileSync(join(work, "website", name)), name);
  }
});

test("hosting files are published", () => {
  build();
  for (const name of ["_headers", "_redirects", "robots.txt", "googled595ad91b48ac610.html"]) {
    assert.equal(read(name), readFileSync(join(work, "website", name), "utf8"), name);
  }
});

test("the checks catch adverts, outside files and broken links", () => {
  const site = build();
  appendFileSync(
    join(site, "help/index.php"),
    '<a href="http://promo-code.example/">x</a><img src="http://example.com/a.png">' +
      '<a href="/nowhere.php">y</a><a href="/faq/#nowhere">z</a><script></script>',
  );
  const problems = checkSite(site).join("\n");
  for (const expected of ["promo-code", "loads from another site", "broken link /nowhere.php", "missing anchor", "a script"]) {
    assert.match(problems, new RegExp(expected));
  }
});

test("adding one release file updates the site", () => {
  writeFileSync(
    join(work, "website/releases/0.10.njk"),
    `---
title: Version 0.10
version: "0.10"
date: 2030-02-03
address: version_010
xpi: imagezoom_0.6.3.xpi
since: "0.6.3"
changes: |
  <ul><li>A test change</li></ul>
---
<h4>Features Include</h4>
<ul><li>Zoom In/Out</li></ul>
`,
  );
  assert.deepEqual(checkSite(build()), []);
  const home = read("index.php");
  assert.match(home, /<h2>Version 0\.10<\/h2><\/div>\s*<h6>February 03, 2030<\/h6>/);
  assert.match(home, /A test change/);
  // 0.10 is newer than 0.6.3, and the oldest of the five drops off the menu.
  const recent = home.slice(home.indexOf("Recent Versions"), home.indexOf("All Releases"));
  assert.deepEqual(
    [...recent.matchAll(/>Version ([\d.]+)</g)].map((m) => m[1]),
    ["0.10", "0.6.3", "0.6", "0.5.4", "0.5.3"],
  );
  assert.match(read("archives/index.php"), /version_010\.php">Version 0\.10</);
  const page = read("archives/version_010.php");
  assert.match(page.slice(page.indexOf('id="versionhistory"')), /^[^]*?<h5>Added since 0\.6<\/h5>/);
  assert.match(read("index.xml"), /version_010\.php<\/guid>/);
  assert.match(read("atom.xml"), /tag:imagezoom\.yellowgorilla\.net,2030:\/\/0\.10/);
  rmSync(join(work, "website/releases/0.10.njk"));
});

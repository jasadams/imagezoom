import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync, appendFileSync } from "node:fs";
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

// The releases the project has today, newest first. Tests that add one take their
// expectations from these, so they still hold after the next real release.
function existingReleases() {
  const folder = join(work, "website/releases");
  return readdirSync(folder)
    .filter((name) => name.endsWith(".njk"))
    .map((name) => {
      const text = readFileSync(join(folder, name), "utf8");
      const field = (key) => text.match(new RegExp(`^${key}: "?([^"\\n]*)`, "m"))?.[1];
      return { version: field("version"), since: field("since"), changes: /^changes:/m.test(text) };
    })
    .sort((a, b) => b.version.localeCompare(a.version, "en", { numeric: true }));
}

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

// Issue #46 publishes 0.7.0, which installs from its Mozilla Add-ons listing.
const MOZILLA_LISTING = "https://addons.mozilla.org/firefox/addon/image-zoom-classic/";

test("the home page shows 0.7.0 as the current version with the Mozilla install link", () => {
  build();
  const home = read("index.php");
  assert.match(home, /<h2>Version 0\.7\.0<\/h2>/);
  assert.match(home, /January 01, 2027/);
  const start = home.indexOf('<a class="install"');
  assert.ok(start >= 0, "the home page has an install link");
  const install = home.slice(start, home.indexOf("</a>", start));
  assert.ok(install.includes(`href="${MOZILLA_LISTING}"`), "the install link goes to the Mozilla listing");
  assert.doesNotMatch(install, /right click to download/i);
  // The current version has a version history, as earlier releases do.
  assert.match(home, /\/archives\/version_070\.php#versionhistory/);
});

test("old releases are marked as not working in current Firefox", () => {
  build();
  const note = /<p class="outdated"><strong>Note:<\/strong> This version does not work in current Firefox\./;
  // The current version's page and its list entries carry no note...
  assert.doesNotMatch(read("archives/version_070.php"), note);
  assert.doesNotMatch(read("archives/index.php"), /version_070\.php">Version 0\.7\.0<\/a> <span/);
  // ...while an older release's own page does...
  assert.match(read("archives/version_062.php"), note);
  // ...and so do the All Releases list and the Recent Versions menu.
  assert.match(read("archives/index.php"), /version_062\.php">Version 0\.6\.3<\/a> <span class="outdated">\(does not work in current Firefox\)<\/span>/);
  assert.match(read("index.php"), /version_062\.php">Version 0\.6\.3<\/a> <span class="outdated">\(does not work in current Firefox\)<\/span>/);
});

test("the current-version pages no longer claim Thunderbird support", () => {
  build();
  for (const name of ["index.php", "help/index.php", "faq/index.php", "install/index.php", "archives/index.php"]) {
    assert.doesNotMatch(read(name), /thunderbird/i);
  }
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
  const before = existingReleases();
  const latest = before[0].version;
  // 1000.10 is newer than any real release.
  writeFileSync(
    join(work, "website/releases/1000.10.njk"),
    `---
title: Version 1000.10
version: "1000.10"
date: 2030-02-03
address: version_test
xpi: imagezoom_0.6.3.xpi
since: "${latest}"
changes: |
  <ul><li>A test change</li></ul>
---
<h4>Features Include</h4>
<ul><li>Zoom In/Out</li></ul>
`,
  );
  assert.deepEqual(checkSite(build()), []);
  const home = read("index.php");
  assert.match(home, /<h2>Version 1000\.10<\/h2><\/div>\s*<h6>February 03, 2030<\/h6>/);
  assert.match(home, /A test change/);
  // It heads the menu, and the oldest of the five drops off.
  const recent = home.slice(home.indexOf("Recent Versions"), home.indexOf("All Releases"));
  assert.deepEqual(
    [...recent.matchAll(/>Version ([\d.]+)</g)].map((m) => m[1]),
    ["1000.10", ...before.slice(0, 4).map((r) => r.version)],
  );
  assert.match(read("archives/index.php"), /version_test\.php">Version 1000\.10</);
  const page = read("archives/version_test.php");
  const history = page.slice(page.indexOf('id="versionhistory"'));
  assert.equal(history.match(/<h5>Added since ([\d.]+)<\/h5>/)[1], before.find((r) => r.changes).since);
  assert.match(read("index.xml"), /version_test\.php<\/guid>/);
  assert.match(read("atom.xml"), /tag:imagezoom\.yellowgorilla\.net,2030:\/\/1000\.10/);
  rmSync(join(work, "website/releases/1000.10.njk"));
});

const release = (name, frontMatter) =>
  writeFileSync(join(work, "website/releases", `${name}.njk`), `---\n${frontMatter}---\n<p>x</p>\n`);
const newest = 'title: Version 1000\nversion: "1000"\ndate: 2030-02-03\naddress: version_test\n';

test("a mistake in a release file stops the build", () => {
  for (const [frontMatter, message] of [
    [`${newest}changes: <ul></ul>\n`, /1000\.njk has changes but no since/],
    [`${newest}history_repeats: ["0.0.9"]\n`, /1000\.njk repeats 0\.0\.9, which has no release file/],
  ]) {
    release("1000", frontMatter);
    assert.throws(() => build(), (error) => message.test(error.stderr.toString()));
    rmSync(join(work, "website/releases/1000.njk"));
  }
});

test("a newest release without a download has no version history link", () => {
  release("1000", newest);
  assert.deepEqual(checkSite(build()), []);
  assert.doesNotMatch(read("index.php"), /View Version History/);
  rmSync(join(work, "website/releases/1000.njk"));
});

test("a build leaves nothing behind from removed files", () => {
  release("1000", newest);
  execFileSync("npm", ["run", "--silent", "check"], { cwd: work });
  rmSync(join(work, "website/releases/1000.njk"));
  execFileSync("npm", ["run", "--silent", "check"], { cwd: work });
  assert.ok(!existsSync(join(work, "_site/archives/version_test.php")));
});

test("the checks read every way an address can be written", () => {
  const site = build();
  const page = join(site, "help/index.php");
  const original = readFileSync(page, "utf8");
  for (const [addition, expected] of [
    ['<a href="http://www.mozilla.com/firefox?from=sfx&amp;uid=0&amp;t=305">x</a>', /contains "from=sfx"/],
    ["<img src='http://example.com/a.png'>", /loads from another site/],
    ["<img src=/nowhere.png>", /broken link \/nowhere\.png/],
    ["<a href='/nowhere.php'>x</a>", /broken link \/nowhere\.php/],
    ['<div style="background:url(http://example.com/b.png)"></div>', /loads from another site/],
    ["<style>@import 'http://example.com/c.css';</style>", /loads from another site/],
    ["<style>a { background: url(/nowhere.gif) }</style>", /broken link \/nowhere\.gif/],
    ['<link rel="stylesheet" href="http://imagezoom.yellowgorilla.net/stylesheets/styles-site.css">', /over http/],
  ]) {
    writeFileSync(page, original + addition);
    assert.match(checkSite(site).join("\n"), expected, addition);
  }
});

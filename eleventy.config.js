import { readRedirects } from "./site-checks/redirects.js";

// Builds website/ into _site/, which is what Cloudflare publishes.
// Only .njk files are templates; everything published as it is gets listed here,
// so nothing else in website/ ends up on the site.
const published = [
  "_headers",
  "_redirects",
  "robots.txt",
  "googled595ad91b48ac610.html",
  "favicon.gif",
  "favicon.ico",
  "*.xpi",
  "images",
  "archives/images",
  // An old download address that is one folder deeper than the others.
  "archives/imagezoom_0.4.5.xpi",
  "stylesheets",
];

const site = "http://imagezoom.yellowgorilla.net";

// The preview server follows _redirects as Cloudflare does, so /help/ works.
function followRedirects(request, response, next) {
  const rules = readRedirects("website/_redirects");
  const [path, query] = request.url.split(/(?=\?)/);
  const rule = rules.get(path);
  if (rule?.status === 200) {
    request.url = rule.to + (query ?? "");
  } else if (rule) {
    response.writeHead(rule.status, { Location: rule.to + (query ?? "") });
    return response.end();
  }
  // The pages keep their .php names; see website/_headers.
  if (request.url.split("?")[0].endsWith(".php")) {
    response.setHeader("Content-Type", "text/html");
  }
  next();
}

// "0.2.10" sorts after "0.2.9", and "0.2" before "0.2.1".
function compareVersions(a, b) {
  return a.localeCompare(b, "en", { numeric: true });
}

// The "Added since" blocks shown under a release's Version History, newest first.
function versionHistory(releases, current) {
  const byVersion = new Map(releases.map((r) => [r.data.version, r.data]));
  const history = [];
  for (const { data } of [...releases].reverse()) {
    const order = compareVersions(data.version, current.version);
    if (order > 0 || (order === 0 && !current.history_includes_own)) continue;
    if (data.changes) history.push(data);
    for (const version of data.history_repeats ?? []) history.push(byVersion.get(version));
  }
  return history;
}

const longDate = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

export default function (eleventyConfig) {
  eleventyConfig.setServerOptions({ middleware: [followRedirects] });

  for (const path of published) {
    eleventyConfig.addPassthroughCopy(`website/${path}`);
  }

  eleventyConfig.addCollection("releases", (api) =>
    api
      .getFilteredByGlob("website/releases/*.njk")
      .sort((a, b) => compareVersions(a.data.version, b.data.version)),
  );

  eleventyConfig.addFilter("longDate", (date) => longDate.format(new Date(date)));
  eleventyConfig.addFilter("versionHistory", versionHistory);
  eleventyConfig.addFilter("newest", (items, count) => [...items].reverse().slice(0, count));

  // Feed readers need whole addresses inside an entry's content.
  eleventyConfig.addFilter("absoluteLinks", (html) =>
    html.replace(/(href|src)="\//g, `$1="${site}/`),
  );
  eleventyConfig.addFilter("feedPublished", (data) =>
    data.feed?.published ?? new Date(data.date).toISOString().replace(".000", ""),
  );
  eleventyConfig.addFilter("feedUpdated", (data) =>
    data.feed?.updated ?? new Date(data.date).toISOString().replace(".000", ""),
  );
  eleventyConfig.addFilter("feedId", (data) =>
    data.feed?.atom_id ??
    `tag:imagezoom.yellowgorilla.net,${new Date(data.date).getUTCFullYear()}://${data.version}`,
  );
  eleventyConfig.addFilter("rssDate", (data) =>
    data.feed?.rss_date ?? new Date(data.date).toUTCString(),
  );
  eleventyConfig.addFilter("latestUpdate", (releases) =>
    releases
      .map(({ data }) => data.feed?.updated ?? new Date(data.date).toISOString().replace(".000", ""))
      .sort()
      .at(-1),
  );
}

export const config = {
  dir: { input: "website", includes: "_includes", data: "_data", output: "_site" },
  templateFormats: ["njk"],
  htmlTemplateEngine: false,
};

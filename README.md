Image Zoom
==========

Image Zoom is an add-on for Firefox that zooms, fits and rotates images. It was first
released in 2004. Version 0.7 is a port to the WebExtension format that Firefox has
required since version 57, and needs Firefox 140 or later.

See [Image Zoom Website](https://imagezoom.yellowgorilla.net/)

Using it
--------

- Hold the right mouse button over an image and scroll to zoom. Hold Alt as well to rotate.
- With the right button held, left click fits the image to the window and middle click
  resets it.
- The image context menu has an Image Zoom menu with all the zoom and rotate commands, and
  the image's current zoom and angle.
- The mouse buttons, zoom steps and menu items can be changed in the add-on's preferences.

On macOS and Linux, Firefox normally opens context menus when the right button is pressed.
While the mouse functions use the right button, Image Zoom makes Firefox open them when it
is released instead, on every site.

Building and testing
--------------------

`./build.sh` writes `imagezoom_<version>.xpi`.

To try it, open `about:debugging#/runtime/this-firefox`, choose "Load Temporary Add-on" and
pick `source/manifest.json` or the built file. It is removed when Firefox closes. A
permanent installation needs a file signed by [Mozilla](https://addons.mozilla.org/developers/).

In the `test` folder, `npm install` and then `npm test` runs the tests in an installed
Firefox, without opening a window.

The website
-----------

The site is built by [Eleventy](https://www.11ty.dev/) from `website/` into `_site/`. You need Node.js 24; run `npm ci` once.

    npm run preview    # build, serve on http://localhost:8080/ and rebuild on every change
    npm run check      # build into _site/ and check links, images, adverts and outside files
    npm test           # test the build and the checks

To edit:

* A page: `website/pages/`. The layout shared by every page is `website/_includes/base.njk`, the styles `website/stylesheets/styles-site.css`.
* A release: `website/releases/<version>.njk`.
* A new page needs `layout: base.njk`, `title` and `permalink` at the top; copy an existing file in `website/pages/`. If it should answer at a folder address such as `/name/`, give it `permalink: name/index.php` and add the two lines for it to `website/_redirects`. Add it to the menu in `website/_includes/base.njk` if wanted.
* Only `.njk` files are turned into pages. A new file or folder that should be published as it is must be listed in `eleventy.config.js`, or be inside one that already is (`website/images/`, or `*.xpi` directly in `website/`).

To add a release, put the `.xpi` in `website/` and add one file such as `website/releases/0.7.1.njk`:

    ---
    title: Version 0.7.1
    version: "0.7.1"
    date: 2027-02-28
    address: version_071            # the page is /archives/version_071.php
    xpi: imagezoom_0.7.1.xpi
    since: "0.7.0"
    changes: |
      <ul>
      <li>What changed</li>
      </ul>
    ---
    <h4>Features Include</h4>
    <ul>
    <li>Zoom In/Out</li>
    </ul>

If a release is signed and listed on Mozilla Add-ons instead of being downloaded from the site, give it `install_url: <the listing address>` instead of `xpi` and do not put an `.xpi` in `website/`; the release then links to the listing instead of offering a download. Version 0.7.0 is such a release.

The home page, All Releases, the Recent Versions menu, the version history and the feeds follow from these files.

If you copy an older release file, remove its `feed:`, `history_includes_own`, `history_repeats` and `changes_on_page` lines. They record how old releases were already published; a copied `feed:` block would hide the new release from feed readers.

Old addresses that moved are listed in `website/_redirects`.

Pushing a change to `master` publishes the site to Cloudflare through `.github/workflows/deploy.yml`, which needs the repository secret `CLOUDFLARE_API_TOKEN`, a Cloudflare token that can edit Workers and nothing else, and `CLOUDFLARE_ACCOUNT_ID`.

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

`website/` holds the site as plain files. Pushing a change to `master` publishes it to Cloudflare through `.github/workflows/deploy.yml`, which needs the repository secret `CLOUDFLARE_API_TOKEN`, a Cloudflare token that can edit Workers and nothing else, and `CLOUDFLARE_ACCOUNT_ID`.

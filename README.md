Image Zoom
==========

Image Zoom is an addon for Firefox and Thunderbird.

See [Image Zoom Website](http://imagezoom.yellowgorilla.net/)

The website
-----------

`website/` holds the site as plain files. Pushing a change to `master` publishes it to Cloudflare through `.github/workflows/deploy.yml`, which needs the repository secret `CLOUDFLARE_API_TOKEN`, a Cloudflare token that can edit Workers and nothing else, and `CLOUDFLARE_ACCOUNT_ID`.

'use strict';
// Serves the test pages, and their images from a second origin.
const http = require('node:http');
const zlib = require('node:zlib');

function png(width, height) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const size = Buffer.alloc(4);
    size.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(zlib.crc32(body));
    return Buffer.concat([size, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2], 8);
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      rows.set([255 * x / width, 255 * y / height, 128], y * (width * 3 + 1) + 1 + x * 3);
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(rows)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

const listen = (handler) => new Promise((resolve) => {
  const server = http.createServer(handler).listen(0, '127.0.0.1', () => resolve(server));
});

async function startSite() {
  const images = await listen((request, response) => {
    const [, width, height] = request.url.match(/^\/(\d+)x(\d+)\.png$/) ?? [];
    if (!width) return response.writeHead(404).end();
    return response.writeHead(200, { 'Content-Type': 'image/png' }).end(png(Number(width), Number(height)));
  });
  const imageUrl = (width, height) => `http://127.0.0.1:${images.address().port}/${width}x${height}.png`;

  let body = '';
  const pages = await listen((request, response) => {
    if (request.url !== '/') return response.writeHead(200, { 'Content-Type': 'text/html' }).end('<title>Followed</title>');
    return response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      // A strict page policy must not stop the extension from styling images.
      'Content-Security-Policy': "default-src 'none'; img-src *; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-src *",
    }).end(body);
  });
  return {
    imageUrl,
    // Sets what the page contains and returns its address.
    page(html) {
      body = `<!DOCTYPE html><title>Test</title>${html}`;
      return `http://127.0.0.1:${pages.address().port}/`;
    },
    close() {
      images.close();
      pages.close();
    },
  };
}

module.exports = { startSite };

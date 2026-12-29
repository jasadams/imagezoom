/* Image Zoom - Copyright (c) 2004-2026 Jason Adams
 * Licensed under the GNU General Public License, version 2 or later. See gpl.txt. */

'use strict';

const query = new URLSearchParams(location.search);
const kind = query.get('kind');
const field = (id) => document.getElementById(id);

async function submit(command, value) {
  const message = { type: 'dialogCommand', dialogId: query.get('dialogId'), command, value };
  try {
    await browser.tabs.sendMessage(Number(query.get('tab')), message, { frameId: Number(query.get('frame')) });
  } finally {
    // Also when this fails: the image's page has gone, so there is nothing left to change.
    window.close();
  }
}

function setUpNumber(input, value, command) {
  input.value = value;
  input.form.addEventListener('submit', (event) => {
    event.preventDefault();
    submit(command, input.valueAsNumber);
  });
  input.select();
}

function setUpDimension() {
  const ratio = Number(query.get('width')) / Number(query.get('height'));
  const [width, height, aspect] = ['width', 'height', 'aspect'].map(field);
  const follow = (source, target, factor) => {
    if (!aspect.checked) return;
    target.value = source.value === '' ? '' : Math.max(1, Math.round(source.valueAsNumber * factor));
  };
  width.value = query.get('width');
  height.value = query.get('height');
  width.addEventListener('input', () => follow(width, height, 1 / ratio));
  height.addEventListener('input', () => follow(height, width, ratio));
  aspect.addEventListener('change', () => follow(width, height, 1 / ratio));
  field('dimension').addEventListener('submit', (event) => {
    event.preventDefault();
    submit('setDimension', { width: width.valueAsNumber, height: height.valueAsNumber });
  });
  width.select();
}

translatePage();
field(kind).hidden = false;
if (kind === 'zoom') {
  document.title = browser.i18n.getMessage('customZoomTitle');
  setUpNumber(field('percent'), query.get('zoom'), 'setZoom');
} else if (kind === 'rotation') {
  document.title = browser.i18n.getMessage('menu_customRotation');
  setUpNumber(field('angle'), query.get('angle'), 'setAngle');
} else {
  document.title = browser.i18n.getMessage('customDimTitle');
  setUpDimension();
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') window.close();
});

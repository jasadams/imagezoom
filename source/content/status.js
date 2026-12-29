/* Image Zoom - Copyright (c) 2004-2026 Jason Adams
 * Licensed under the GNU General Public License, version 2 or later. See gpl.txt. */

'use strict';

// Shows the zoom, size and angle of an image in the corner of the page for a moment.
// It does the job of the status bar that Firefox used to have.
const showStatus = (() => {
  const VISIBLE_MS = 2000;
  const STYLE = {
    'all': 'initial',
    'position': 'fixed',
    'bottom': '0',
    'left': '0',
    'z-index': '2147483647',
    'padding': '3px 8px',
    'background': '#f0f0f0',
    'color': '#111',
    'border': '1px solid #999',
    'font': '12px sans-serif',
    'pointer-events': 'none',
  };
  let box = null;
  let timer;

  return (image) => {
    const label = (key) => browser.i18n.getMessage(key);
    if (!box) {
      box = document.createElement('div');
      for (const [name, value] of Object.entries(STYLE)) box.style.setProperty(name, value, 'important');
    }
    box.textContent = [
      `Image Zoom: ${image.zoomFactor}%`,
      `${label('statusWidth')}: ${image.width}px`,
      `${label('statusHeight')}: ${image.height}px`,
      `${label('statusRotate')}: ${image.angle}°`,
    ].join(' | ');
    document.documentElement.append(box);
    clearTimeout(timer);
    timer = setTimeout(() => box.remove(), VISIBLE_MS);
  };
})();

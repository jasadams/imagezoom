/* Image Zoom - Copyright (c) 2004-2026 Jason Adams
 * Licensed under the GNU General Public License, version 2 or later. See gpl.txt. */

'use strict';

// Same names and defaults as the original "extensions.imagezoom." preferences.
// "mm" options show an item at the top of the Image Zoom menu, "sm" options show it in
// the Zoom Image or Rotate Image submenu. Mouse buttons: 0 none, 1 left, 2 middle, 3 right.
// rotateKeys is a sum of 1 (Ctrl), 2 (Alt) and 4 (Shift). scrollmode: 0 relative, 1 absolute.
const DEFAULT_SETTINGS = {
  autocenter: true,
  mmCustomDim: false,
  mmCustomZoom: false,
  mmFitWindow: false,
  mmFitWidth: false,
  mmReset: false,
  mmZoomIO: false,
  mmRotateRight: false,
  mmRotateLeft: false,
  mmRotate180: false,
  mmRotateReset: false,
  usescroll: true,
  triggerbutton: 3,
  imagefitbutton: 1,
  imageresetbutton: 2,
  scrollmode: 0,
  scrollvalue: 5,
  smCustomDim: true,
  smCustomZoom: true,
  smFitWindow: true,
  smFitWidth: true,
  smReset: true,
  smZoomIO: true,
  smZoomPcts: true,
  smRotateRight: true,
  smRotateLeft: true,
  smRotate180: true,
  smRotateReset: true,
  zoomvalue: 200,
  reversescrollzoom: false,
  toggleFitReset: false,
  showStatus: false,
  rotateKeys: 2,
  rotateValue: 90,
};

function loadSettings() {
  return browser.storage.local.get(DEFAULT_SETTINGS);
}

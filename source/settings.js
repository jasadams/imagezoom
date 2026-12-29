/* Image Zoom - Copyright (c) 2004-2026 Jason Adams
 * Licensed under the GNU General Public License, version 2 or later. See gpl.txt. */

'use strict';

// Names and defaults come from the original "extensions.imagezoom." preferences.
// The "menu" options, which show the menu items, replace the old "mm" and "sm" ones: the menu
// no longer has everything in submenus. Mouse buttons: 0 none, 1 left, 2 middle, 3 right.
// rotateKeys is a sum of 1 (Ctrl), 2 (Alt) and 4 (Shift). scrollmode: 0 relative, 1 absolute.
const DEFAULT_SETTINGS = {
  autocenter: true,
  usescroll: true,
  triggerbutton: 3,
  imagefitbutton: 1,
  imageresetbutton: 2,
  scrollmode: 0,
  scrollvalue: 5,
  menuCustomDim: true,
  menuCustomZoom: true,
  menuFitWindow: true,
  menuFitWidth: true,
  menuReset: true,
  menuZoomIO: true,
  menuZoomPcts: true,
  menuRotateRight: true,
  menuRotateLeft: true,
  menuRotateAngles: true,
  menuCustomRotation: true,
  menuRotateReset: true,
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

/* Image Zoom - Copyright (c) 2004-2026 Jason Adams
 * Licensed under the GNU General Public License, version 2 or later. See gpl.txt. */

'use strict';

const RIGHT_BUTTON = 3;

// Menu items in display order. "option" is the setting that shows the item, after its "mm"
// (top level) or "sm" (submenu) prefix. Submenus have a separator between groups.
const ZOOM_GROUPS = [
  [
    { command: 'zoomIn', label: 'zoomIn', option: 'ZoomIO' },
    { command: 'setZoom', value: 100, label: 'zoomReset', option: 'Reset' },
    { command: 'zoomOut', label: 'zoomOut', option: 'ZoomIO' },
  ],
  [
    { dialog: 'zoom', label: 'customZoom', option: 'CustomZoom' },
    { dialog: 'dimension', label: 'customDim', option: 'CustomDim' },
  ],
  [
    { command: 'fit', label: 'imageFit', option: 'FitWindow' },
    { command: 'fitWidth', label: 'fitWidth', option: 'FitWidth' },
  ],
];
const PERCENT_GROUPS = [[400, 200, 150, 125], [100], [75, 50, 25, 10]].map((group) =>
  group.map((percent) => ({ command: 'setZoom', value: percent, title: `${percent}%`, option: 'ZoomPcts' })));
const ROTATE_GROUPS = [
  [
    { command: 'rotate', value: 90, label: 'rotateRight', option: 'RotateRight' },
    { command: 'rotate', value: -90, label: 'rotateLeft', option: 'RotateLeft' },
    { command: 'rotate', value: 180, label: 'rotate180', option: 'Rotate180' },
    { command: 'rotateReset', label: 'rotateReset', option: 'RotateReset' },
  ],
];

// Firefox has a menu context for images but not for canvases, so canvases get their own copy
// of the menu, which stays hidden until we know that a canvas was clicked.
const MENUS = [
  { id: 'image', contexts: ['image'], visible: true },
  { id: 'canvas', contexts: ['page', 'link', 'frame', 'selection', 'editable'], visible: false },
];

const actions = new Map(); // menu item id -> the entry above that it runs
let topLevelIds = new Map(); // menu id -> ids of its top level items
let submenuIds = new Set();

// The translations have no access keys for these.
const LABELS_WITHOUT_KEY = new Set(['customZoom', 'customDim', 'imageFit', 'fitWidth']);

// A menu title in which "&" marks the access key.
function menuTitle(label) {
  const text = browser.i18n.getMessage(`menu_${label}`).replaceAll('&', '&&');
  if (LABELS_WITHOUT_KEY.has(label)) return text;
  const key = browser.i18n.getMessage(`menu_${label}_key`);
  const position = text.toLowerCase().indexOf(key.toLowerCase());
  return position < 0 ? `${text} (&${key})` : `${text.slice(0, position)}&${text.slice(position)}`;
}

function buildMenu(menu, settings) {
  const topLevel = [];

  function addItem(entry, location, parentId) {
    const id = `${menu.id}/${location}/${entry.dialog ?? entry.command}/${entry.value ?? ''}/${entry.option}`;
    actions.set(id, entry);
    browser.menus.create({
      id,
      parentId,
      contexts: menu.contexts,
      visible: parentId !== undefined || menu.visible,
      title: entry.title ?? menuTitle(entry.label),
    });
    return id;
  }

  function addSubmenu(label, groups) {
    const shownGroups = groups
      .map((group) => group.filter((entry) => settings[`sm${entry.option}`]))
      .filter((group) => group.length > 0);
    if (shownGroups.length === 0) return;
    const id = `${menu.id}/${label}`;
    browser.menus.create({ id, contexts: menu.contexts, visible: menu.visible, title: menuTitle(label) });
    shownGroups.forEach((group, index) => {
      if (index > 0) browser.menus.create({ type: 'separator', parentId: id, contexts: menu.contexts });
      for (const entry of group) addItem(entry, label, id);
    });
    submenuIds.add(id);
    topLevel.push(id);
  }

  for (const entry of [...ZOOM_GROUPS, ...ROTATE_GROUPS].flat()) {
    if (settings[`mm${entry.option}`]) topLevel.push(addItem(entry, 'top'));
  }
  addSubmenu('zoomImage', [...ZOOM_GROUPS, ...PERCENT_GROUPS]);
  addSubmenu('rotateImage', ROTATE_GROUPS);
  topLevelIds.set(menu.id, topLevel);
}

async function applySettings() {
  const settings = await loadSettings();

  await browser.menus.removeAll();
  actions.clear();
  topLevelIds = new Map();
  submenuIds = new Set();
  for (const menu of MENUS) buildMenu(menu, settings);

  // macOS and Linux open the context menu as soon as the right button goes down, which leaves
  // no chance to scroll while holding it. Ask for it on release instead, as on Windows.
  const showEvent = browser.browserSettings.contextMenuShowEvent;
  if (settings.usescroll && settings.triggerbutton === RIGHT_BUTTON) await showEvent.set({ value: 'mouseup' });
  else await showEvent.clear({});
}

// Run one at a time: two overlapping rebuilds would create the same menu items twice.
let applying = Promise.resolve();
function queueApplySettings() {
  applying = applying.then(applySettings).catch(console.error);
}

function sendToFrame(tab, info, message) {
  return browser.tabs.sendMessage(tab.id, { ...message, targetElementId: info.targetElementId }, { frameId: info.frameId });
}

// Add the current zoom and angle to the submenu titles, or remove them if there is no state.
async function updateSubmenuTitles(menuId, state) {
  const suffixes = { zoomImage: state && ` (${state.zoom}%)`, rotateImage: state && ` (${state.angle}°)` };
  await Promise.all(Object.entries(suffixes)
    .filter(([label]) => submenuIds.has(`${menuId}/${label}`))
    .map(([label, suffix]) => browser.menus.update(`${menuId}/${label}`, { title: menuTitle(label) + (suffix ?? '') })));
}

async function setCanvasMenuVisible(visible) {
  await Promise.all(topLevelIds.get('canvas').map((id) => browser.menus.update(id, { visible })));
}

let openMenu = 0; // identifies the menu that is open, so that late answers are ignored

browser.menus.onShown.addListener(async (info, tab) => {
  const thisMenu = ++openMenu;
  if (!tab || info.targetElementId === undefined) return;
  const isImage = info.contexts.includes('image');
  if (!isImage && !info.contexts.some((context) => MENUS[1].contexts.includes(context))) return;

  const state = await sendToFrame(tab, info, { type: 'describe' });
  if (thisMenu !== openMenu || (!isImage && !state.isCanvas)) return;
  await updateSubmenuTitles(isImage ? 'image' : 'canvas', state);
  if (!isImage) await setCanvasMenuVisible(true);
  if (thisMenu === openMenu) await browser.menus.refresh();
});

browser.menus.onHidden.addListener(async () => {
  openMenu++;
  await setCanvasMenuVisible(false);
  for (const menu of MENUS) await updateSubmenuTitles(menu.id, null);
});

async function openDialog(kind, tab, info) {
  const dialogId = crypto.randomUUID();
  const state = await sendToFrame(tab, info, { type: 'openDialog', dialogId });
  const parent = await browser.windows.get(tab.windowId);
  const size = { width: 380, height: 220 };
  const query = new URLSearchParams({ kind, dialogId, tab: tab.id, frame: info.frameId, ...state });
  await browser.windows.create({
    url: `/dialog/dialog.html?${query}`,
    type: 'popup',
    ...size,
    left: Math.round(parent.left + (parent.width - size.width) / 2),
    top: Math.round(parent.top + (parent.height - size.height) / 2),
  });
}

browser.menus.onClicked.addListener((info, tab) => {
  const { dialog, command, value } = actions.get(info.menuItemId);
  if (dialog) return openDialog(dialog, tab, info);
  return sendToFrame(tab, info, { type: 'command', command, value });
});

browser.storage.local.onChanged.addListener(queueApplySettings);
queueApplySettings();

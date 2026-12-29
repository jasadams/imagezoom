/* Image Zoom - Copyright (c) 2004-2026 Jason Adams
 * Licensed under the GNU General Public License, version 2 or later. See gpl.txt. */

'use strict';

const RIGHT_BUTTON = 3;

const percentItem = (percent) =>
  ({ command: 'setZoom', value: percent, title: `${percent}%`, option: 'menuZoomPcts' });
const angleItem = (angle) =>
  ({ command: 'setAngle', value: angle, title: `${angle}°`, option: 'menuRotateAngles' });

// The menu in display order, with a separator between groups. "option" is the setting that
// shows the item; a submenu is shown when any of its items are. "current" gives the state of the
// clicked image, which is added to the submenu's title.
const MENU_GROUPS = [
  [
    {
      label: 'zoomImage',
      current: ({ zoom }) => `${zoom}%`,
      submenu: [
        [400, 200, 150, 125].map(percentItem),
        [100].map(percentItem),
        [75, 50, 25, 10].map(percentItem),
        [{ dialog: 'zoom', label: 'customZoom', option: 'menuCustomZoom' }],
      ],
    },
    { command: 'zoomIn', label: 'zoomIn', option: 'menuZoomIO' },
    { command: 'setZoom', value: 100, label: 'zoomReset', option: 'menuReset' },
    { command: 'zoomOut', label: 'zoomOut', option: 'menuZoomIO' },
  ],
  [
    {
      label: 'rotateImage',
      current: ({ angle }) => `${angle}°`,
      submenu: [
        [45, 90, 135, 180, 225, 270, 315].map(angleItem),
        [{ dialog: 'rotation', label: 'customRotation', option: 'menuCustomRotation' }],
      ],
    },
    { command: 'rotate', value: 90, label: 'rotateRight', option: 'menuRotateRight' },
    { command: 'rotate', value: -90, label: 'rotateLeft', option: 'menuRotateLeft' },
    { command: 'setAngle', value: 0, label: 'rotateReset', option: 'menuRotateReset' },
  ],
  [
    { command: 'fit', label: 'imageFit', option: 'menuFitWindow' },
    { command: 'fitWidth', label: 'fitWidth', option: 'menuFitWidth' },
    { dialog: 'dimension', label: 'customDim', option: 'menuCustomDim' },
  ],
];

// The groups with only the items that the settings show.
function shownGroups(groups, settings) {
  return groups
    .map((group) => group
      .map((entry) => entry.submenu ? { ...entry, submenu: shownGroups(entry.submenu, settings) } : entry)
      .filter((entry) => entry.submenu ? entry.submenu.length > 0 : settings[entry.option]))
    .filter((group) => group.length > 0);
}

// Firefox has a menu context for images but not for canvases, so canvases get their own copy
// of the menu, which stays hidden until we know that a canvas was clicked.
const MENUS = [
  { id: 'image', contexts: ['image'], visible: true },
  { id: 'canvas', contexts: ['page', 'link', 'frame', 'selection', 'editable'], visible: false },
];

const actions = new Map(); // menu item id -> the entry above that it runs
let topLevelIds = new Map(); // menu id -> ids of its top level items

// Items that have never had an access key, and Rotate Image, whose key is also Rotate Right's.
const LABELS_WITHOUT_KEY =
  new Set(['customZoom', 'customRotation', 'customDim', 'imageFit', 'fitWidth', 'rotateImage']);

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

  function addGroups(groups, parentId) {
    groups.forEach((group, index) => {
      if (index > 0) addItem({ type: 'separator' }, `separator${index}`, parentId);
      for (const entry of group) {
        const id = addItem({ title: entry.title ?? menuTitle(entry.label) }, entry.label ?? entry.title, parentId);
        actions.set(id, entry);
        if (entry.submenu) addGroups(entry.submenu, id);
      }
    });
  }

  function addItem(properties, name, parentId) {
    const id = `${parentId ?? menu.id}/${name}`;
    const isTopLevel = parentId === undefined;
    if (isTopLevel) topLevel.push(id);
    browser.menus.create({ ...properties, id, parentId, contexts: menu.contexts, visible: !isTopLevel || menu.visible });
    return id;
  }

  addGroups(shownGroups(MENU_GROUPS, settings));
  topLevelIds.set(menu.id, topLevel);
}

async function applySettings() {
  const settings = await loadSettings();

  await browser.menus.removeAll();
  actions.clear();
  topLevelIds = new Map();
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
async function updateTitles(menuId, state) {
  await Promise.all(topLevelIds.get(menuId)
    .filter((id) => actions.get(id)?.current)
    .map((id) => {
      const { label, current } = actions.get(id);
      return browser.menus.update(id, { title: menuTitle(label) + (state ? ` (${current(state)})` : '') });
    }));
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
  await updateTitles(isImage ? 'image' : 'canvas', state);
  if (!isImage) await setCanvasMenuVisible(true);
  if (thisMenu === openMenu) await browser.menus.refresh();
});

browser.menus.onHidden.addListener(async () => {
  openMenu++;
  await setCanvasMenuVisible(false);
  for (const menu of MENUS) await updateTitles(menu.id, null);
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

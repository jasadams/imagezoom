'use strict';
const assert = require('node:assert/strict');
const { after, before, beforeEach, test } = require('node:test');
const { Button, By } = require('selenium-webdriver');
const { startFirefox, extensionUrl, inChrome, Mouse } = require('./support/firefox');
const { startSite } = require('./support/site');

let driver;
let mouse;
let site;

before(async () => {
  site = await startSite();
  driver = await startFirefox();
});

after(async () => {
  await driver?.quit();
  site?.close();
});

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function changeSettings(values) {
  await driver.get(extensionUrl('options/options.html'));
  await driver.executeAsyncScript(`
    const [values, done] = arguments;
    const { local } = browser.storage;
    local.clear().then(() => local.set(values)).then(() => done());`, values);
}

beforeEach(async () => {
  mouse = new Mouse(driver);
  if (await menuState() !== 'closed') await closeMenu();
  await changeSettings({});
});

// Opens a page and returns the element with id "i".
async function open(html) {
  await driver.get(site.page(html));
  await pause(150); // the content script reads its settings before it starts listening
  return driver.findElement(By.id('i'));
}

const image = (width = 200, height = 100, attributes = '') =>
  `<img id="i" src="${site.imageUrl(width, height)}" ${attributes}>`;

// Position and size as drawn, including any rotation.
async function box(element) {
  const rect = await driver.executeScript(`
    const { x, y, width, height } = arguments[0].getBoundingClientRect();
    return { x: x + scrollX, y: y + scrollY, width, height };`, element);
  return Object.fromEntries(Object.entries(rect).map(([key, value]) => [key, Math.round(value)]));
}

async function assertSize(element, width, height) {
  const actual = await box(element);
  assert.deepEqual([actual.width, actual.height], [width, height]);
}

const menuState = () => inChrome(driver, 'return document.getElementById("contentAreaContextMenu").state');

async function waitForMenu(state) {
  await driver.wait(async () => await menuState() === state, 3000, `context menu should be ${state}`);
}

async function closeMenu() {
  await inChrome(driver, 'document.getElementById("contentAreaContextMenu").hidePopup()');
  await waitForMenu('closed');
}

// Opens the context menu and returns our part of it as nested [label, children] pairs.
async function openMenu(element) {
  await driver.actions().contextClick(element).perform();
  await waitForMenu('open');
  await pause(300); // the current zoom is filled in after the menu opens
  return inChrome(driver, `
    const read = (item) => item.localName === 'menuseparator' ? '-'
      : item.localName === 'menu' ? [item.label, [...item.menupopup.children].filter((child) => !child.hidden).map(read)]
      : item.label;
    return [...document.querySelectorAll('#contentAreaContextMenu > [id*="imagezoom" i]')]
      .filter((item) => !item.hidden && item.localName !== 'menuseparator').map(read);`);
}

async function choose(element, ...labels) {
  await openMenu(element);
  await driver.setContext('chrome');
  try {
    await driver.executeAsyncScript(`
      const [labels, done] = arguments;
      (async () => {
        let popup = document.getElementById('contentAreaContextMenu');
        for (const label of labels) {
          const item = [...popup.children].find((child) => !child.hidden && child.label?.startsWith(label));
          if (!item) throw new Error('No menu item ' + label);
          if (item.localName === 'menu') {
            const shown = new Promise((resolve) => item.menupopup.addEventListener('popupshown', resolve, { once: true }));
            item.openMenu(true);
            await shown;
            popup = item.menupopup;
          } else {
            popup.activateItem(item);
          }
        }
      })().then(() => done(null), (error) => done(String(error)));`, labels).then((error) => assert.equal(error, null));
  } finally {
    await driver.setContext('content');
  }
  await waitForMenu('closed');
  await pause(200);
}

async function withDialog(action) {
  const [main] = await driver.getAllWindowHandles();
  await driver.wait(async () => (await driver.getAllWindowHandles()).length === 2, 5000, 'dialog should open');
  const dialog = (await driver.getAllWindowHandles()).find((handle) => handle !== main);
  await driver.switchTo().window(dialog);
  await driver.wait(async () => (await driver.findElements(By.css('form:not([hidden])'))).length === 1, 3000);
  await action();
  await driver.wait(async () => (await driver.getAllWindowHandles()).length === 1, 3000, 'dialog should close');
  await driver.switchTo().window(main);
}

const fill = async (id, value) => {
  const input = await driver.findElement(By.id(id));
  await input.clear();
  await input.sendKeys(String(value));
};
const press = () => driver.findElement(By.css('form:not([hidden]) button')).click();

// ---- Mouse ----

test('scrolling with the right button held zooms, and no context menu follows', async () => {
  const element = await open(image());
  await mouse.moveTo(element);
  await pause(300);
  await mouse.press(Button.RIGHT);
  await pause(300);
  assert.equal(await menuState(), 'closed');
  await mouse.wheel(100);
  await assertSize(element, 210, 105);
  await mouse.wheel(-100);
  await mouse.wheel(-100);
  await assertSize(element, 190, 95);
  await mouse.release(Button.RIGHT);
  await pause(300);
  assert.equal(await menuState(), 'closed');
  await mouse.wheel(100);
  await assertSize(element, 190, 95);
});

test('a plain right click still opens the context menu, also after zooming', async () => {
  const element = await open(image());
  await mouse.moveTo(element);
  await mouse.press(Button.RIGHT);
  await mouse.wheel(100);
  await mouse.release(Button.RIGHT);
  await mouse.click(Button.RIGHT);
  await waitForMenu('open');
  await closeMenu();
});

test('zoom continues when the image has shrunk away from the pointer', async () => {
  const element = await open(image());
  await mouse.moveTo(element, { x: 190, y: 90 });
  await mouse.press(Button.RIGHT);
  for (let i = 0; i < 4; i++) await mouse.wheel(-100);
  await mouse.release(Button.RIGHT);
  await assertSize(element, Math.round(200 / 1.05 ** 4), Math.round(100 / 1.05 ** 4));
});

test('left click fits and middle click resets, without following a link', async () => {
  const element = await open(`<a href="/followed">${image()}</a>`);
  await mouse.moveTo(element);
  await mouse.press(Button.RIGHT);
  await mouse.click(Button.LEFT);
  const view = await driver.executeScript('return document.documentElement.clientWidth');
  await assertSize(element, view - 17, Math.round((view - 17) / 2));
  await mouse.moveTo(element);
  await mouse.click(Button.MIDDLE);
  await assertSize(element, 200, 100);
  await mouse.release(Button.RIGHT);
  await pause(300);
  assert.equal(await driver.getTitle(), 'Test');
  assert.equal((await driver.getAllWindowHandles()).length, 1);
  assert.equal(await menuState(), 'closed');
  await mouse.moveTo(element);
  await mouse.click(Button.LEFT);
  await driver.wait(async () => await driver.getTitle() === 'Followed', 3000);
});

test('middle click at 100% shows the image at the size of its file', async () => {
  const element = await open(image(200, 100, 'width="50"'));
  await mouse.moveTo(element);
  await mouse.press(Button.RIGHT);
  await mouse.click(Button.MIDDLE);
  await mouse.release(Button.RIGHT);
  await assertSize(element, 200, 100);
});

test('Alt and scroll rotates, and Alt and middle click resets the rotation', async () => {
  const element = await open(image());
  await mouse.moveTo(element, { x: 50, y: 50 });
  await mouse.press(Button.RIGHT);
  mouse.keys = { altKey: true };
  await mouse.wheel(100);
  await assertSize(element, 100, 200);
  await mouse.click(Button.MIDDLE);
  await assertSize(element, 200, 100);
  await mouse.release(Button.RIGHT);
});

test('mouse settings are followed', async () => {
  await changeSettings({ scrollmode: 1, scrollvalue: 50, reversescrollzoom: true, triggerbutton: 1, imagefitbutton: 0 });
  const element = await open(`<a href="/followed">${image()}</a>`);
  await mouse.moveTo(element);
  await mouse.press(Button.LEFT);
  await mouse.wheel(-100);
  await mouse.wheel(-100);
  await mouse.release(Button.LEFT);
  await assertSize(element, 400, 200);
  await pause(300);
  assert.equal(await driver.getTitle(), 'Test');
});

test('mouse functions can be turned off, which gives Firefox its own menu timing back', async () => {
  const waitForMenuOnRelease = (expected) => driver.wait(async () => expected ===
    await inChrome(driver, "return Services.prefs.getBoolPref('ui.context_menus.after_mouseup')"), 3000);
  await waitForMenuOnRelease(true);
  await changeSettings({ usescroll: false });
  const element = await open(image());
  await waitForMenuOnRelease(process.platform === 'win32');
  await mouse.moveTo(element);
  await mouse.press(Button.RIGHT);
  await mouse.wheel(100);
  await mouse.release(Button.RIGHT);
  await assertSize(element, 200, 100);
  await waitForMenu('open');
  await closeMenu();
});

test('clicks that do not come from the mouse work after a mouse gesture', async () => {
  const element = await open(`${image()}<button id="b" onclick="this.value = +this.value + 1" value="0">b</button>`);
  const button = await driver.findElement(By.id('b'));
  await driver.executeScript('arguments[0].focus()', button);
  await mouse.moveTo(element);
  await mouse.press(Button.RIGHT);
  await mouse.click(Button.LEFT);
  await mouse.release(Button.RIGHT);
  await driver.executeScript('document.getElementById("b").focus(); document.getElementById("b").click()');
  await driver.actions().sendKeys('\uE007').perform();
  assert.equal(await button.getAttribute('value'), '2');
});

test('the page is told when the trigger button is released', async () => {
  const element = await open(`${image()}<script>
    for (const type of ['mousedown', 'mouseup']) addEventListener(type, (event) => document.body.dataset[type] = event.button);
  </script>`);
  await mouse.moveTo(element);
  await mouse.press(Button.RIGHT);
  await mouse.wheel(100);
  await mouse.release(Button.RIGHT);
  const seen = await driver.executeScript('return { ...document.body.dataset }');
  assert.deepEqual(seen, { mousedown: '2', mouseup: '2' });
});

// ---- Pages that constrain or position their images ----

test('page styles do not limit the zoom', async () => {
  const element = await open(`<style>div { display: flex; width: 300px }
    img { max-width: 100%; box-sizing: border-box; padding: 5px; transition: all 1s }</style><div>${image()}</div>`);
  await choose(element, 'Image Zoom', 'Zoom Image', '400%');
  await assertSize(element, 4 * 200 + 10, 4 * 100 + 10);
});

test('a rotated image takes up the space it needs', async () => {
  const element = await open(`<style>body { margin: 0 } img { display: block }</style>${image()}<p id="next" style="margin:0">x</p>`);
  await choose(element, 'Image Zoom', 'Rotate Right');
  assert.deepEqual(await box(element), { x: 0, y: 0, width: 100, height: 200 });
  assert.equal((await box(await driver.findElement(By.id('next')))).y, 200);
});

test('centred images stay centred when zoomed and rotated', async () => {
  const styles = {
    margin: 'display: block; margin: 0 auto',
    transform: 'position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%)',
  };
  for (const [name, style] of Object.entries(styles)) {
    const element = await open(`<style>body { margin: 0; overflow: hidden }</style>${image(200, 100, `style="${style}"`)}`);
    const centre = async () => {
      const { x, width } = await box(element);
      return x + width / 2;
    };
    const start = await centre();
    await choose(element, 'Image Zoom', 'Zoom Image', '150%');
    await choose(element, 'Image Zoom', 'Rotate Left');
    await assertSize(element, 150, 300);
    assert.ok(Math.abs(await centre() - start) <= 1, name);
  }
});

test('an image with uneven padding stays within reach when rotated', async () => {
  const element = await open(`<style>body { margin: 0 } img { display: block; padding: 5px 20px }</style>${image()}`);
  await choose(element, 'Image Zoom', 'Rotate Right');
  assert.deepEqual(await box(element), { x: 0, y: 0, width: 110, height: 240 });
});

test('changes that the page makes to a zoomed image are kept', async () => {
  const element = await open(`<style>body { margin: 0 } img { display: block }</style>${image()}`);
  const change = (style) => driver.executeScript('Object.assign(arguments[0].style, arguments[1])', element, style);
  const zoomIn = () => choose(element, 'Image Zoom', '+ Zoom In');
  await zoomIn();
  await change({ transform: 'translate(100px, 50px)', marginLeft: '30px' });
  await zoomIn();
  await assertSize(element, 800, 400);
  assert.deepEqual(await driver.executeScript('const { transform, marginLeft } = arguments[0].style; return [transform, marginLeft]', element),
    ['translate(100px, 50px)', '30px']);

  await choose(element, 'Image Zoom', 'Rotate Right');
  await change({ transform: 'translate(10px, 20px)' });
  await choose(element, 'Image Zoom', 'Rotate Reset');
  assert.equal(await driver.executeScript('return arguments[0].style.transform', element), 'translate(10px, 20px)');

  await change({ transform: '', marginLeft: '', width: '150px', height: '150px' });
  await zoomIn();
  await assertSize(element, 300, 300);
});

test('an image opened on its own can be zoomed, rotated and scrolled to its edges', async () => {
  await driver.get(site.imageUrl(900, 300));
  await pause(150);
  const element = await driver.findElement(By.css('img'));
  await choose(element, 'Image Zoom', 'Rotate Right');
  const turned = await box(element);
  assert.ok(turned.height > turned.width);
  assert.ok(turned.y >= 0 && turned.x >= 0, JSON.stringify(turned));
  await choose(element, 'Image Zoom', 'Zoom Image', '200%');
  let zoomed = await box(element);
  assert.ok(Math.abs(zoomed.height - turned.height * 2) <= 2);
  assert.ok(zoomed.y >= 0 && zoomed.x >= 0, JSON.stringify(zoomed));
  await choose(element, 'Image Zoom', 'Rotate Reset');
  await choose(element, 'Image Zoom', 'Zoom Image', '400%');
  zoomed = await box(element);
  assert.ok(zoomed.height > 800 && zoomed.y >= 0 && zoomed.x >= 0, JSON.stringify(zoomed));
});

test('images in frames work', async () => {
  await open(`<iframe id="i" width="600" height="400" srcdoc='${image().replaceAll("'", '')}'></iframe>`);
  await driver.switchTo().frame(0);
  const element = await driver.findElement(By.id('i'));
  await choose(element, 'Image Zoom', 'Zoom Image', '200%');
  await assertSize(element, 400, 200);
  await driver.switchTo().defaultContent();
});

// ---- Menus and dialogs ----

test('the menu has the presets in submenus, with the current zoom and angle', async () => {
  const element = await open(image());
  const expected = (zoom, angle) => [['Image Zoom', [
    [`Zoom Image (${zoom}%)`, ['400%', '200%', '150%', '125%', '-', '100%', '-', '75%', '50%', '25%', '10%', '-', 'Custom Zoom']],
    '+ Zoom In', '= Zoom Reset', '- Zoom Out', '-',
    [`Rotate Image (${angle}°)`, ['45°', '90°', '135°', '180°', '225°', '270°', '315°', '-', 'Custom Rotation']],
    'Rotate Right', 'Rotate Left', 'Rotate Reset', '-',
    'Image Fit', 'Fit Width', 'Custom Dimensions',
  ]]];
  assert.deepEqual(await openMenu(element), expected(100, 0));
  await closeMenu();
  await choose(element, 'Image Zoom', 'Zoom Image', '150%');
  await choose(element, 'Image Zoom', 'Rotate Image', '45°');
  assert.deepEqual(await openMenu(element), expected(150, 45));
  await closeMenu();
});

test('the menu does not appear where there is no image', async () => {
  const element = await open('<p id="i">Text</p>');
  assert.deepEqual(await openMenu(element), []);
  await closeMenu();
});

test('canvases have the menu', async () => {
  const element = await open('<canvas id="i" width="200" height="100"></canvas>');
  await choose(element, 'Image Zoom', 'Zoom Image', '200%');
  await assertSize(element, 400, 200);
  assert.equal((await openMenu(element))[0][1][0][0], 'Zoom Image (200%)');
  await closeMenu();
});

test('canvases have the menu while text is selected and in editable content', async () => {
  for (const html of ['<p id="p">Some text</p><canvas id="i"></canvas>', '<div contenteditable>x<canvas id="i"></canvas></div>']) {
    const element = await open(html);
    await driver.executeScript('const p = document.getElementById("p"); if (p) getSelection().selectAllChildren(p)');
    assert.equal((await openMenu(element)).length, 1, html);
    await closeMenu();
  }
});

test('every zoom and rotate command works', async () => {
  const element = await open(image());
  const steps = [
    ['+ Zoom In', 400, 200],
    ['- Zoom Out', 200, 100],
    ['- Zoom Out', 100, 50],
    ['= Zoom Reset', 200, 100],
    ['Rotate Left', 100, 200, 270],
    ['Rotate Right', 200, 100],
    ['Rotate Right', 100, 200, 90],
    ['Rotate Right', 200, 100, 180],
    ['Rotate Reset', 200, 100],
  ];
  for (const [item, width, height, angle] of steps) {
    await choose(element, 'Image Zoom', item);
    await assertSize(element, width, height);
    const transform = await driver.executeScript('return arguments[0].style.transform', element);
    assert.equal(transform, angle ? `rotate(${angle}deg)` : '', item);
  }
});

test('Image Fit fits a tall image by height and centres it, and Fit Width fills the width', async () => {
  const element = await open(`<div style="height: 2000px"></div>${image(100, 200)}<div style="height: 2000px"></div>`);
  await driver.executeScript('arguments[0].scrollIntoView()', element);
  await choose(element, 'Image Zoom', 'Image Fit');
  const view = await driver.executeScript('return { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight }');
  const fitted = await box(element);
  assert.equal(fitted.height, view.height - 17);
  const top = await driver.executeScript('return arguments[0].getBoundingClientRect().top', element);
  assert.ok(Math.abs(top - 8.5) <= 1, `top is ${top}`);
  await choose(element, 'Image Zoom', 'Fit Width');
  assert.equal((await box(element)).width, view.width - 17);
});

test('Custom Zoom starts from the current zoom and applies the one entered', async () => {
  const element = await open(image());
  await choose(element, 'Image Zoom', 'Zoom Image', '150%');
  await choose(element, 'Image Zoom', 'Zoom Image', 'Custom Zoom');
  await withDialog(async () => {
    assert.equal(await driver.findElement(By.id('percent')).getAttribute('value'), '150');
    await fill('percent', 130);
    await press();
  });
  await assertSize(element, 260, 130);
});

test('rotation presets and Custom Rotation set the angle, whatever it was before', async () => {
  const element = await open(image());
  const transform = () => driver.executeScript('return arguments[0].style.transform', element);
  await choose(element, 'Image Zoom', 'Rotate Image', '135°');
  assert.equal(await transform(), 'rotate(135deg)');
  await choose(element, 'Image Zoom', 'Rotate Image', '45°');
  assert.equal(await transform(), 'rotate(45deg)');
  const diagonal = Math.round((200 + 100) * Math.SQRT1_2);
  await assertSize(element, diagonal, diagonal);
  for (const [entered, angle] of [[30, 30], [-10, 350]]) {
    const before = (await transform()).match(/[\d.]+/)[0];
    await choose(element, 'Image Zoom', 'Rotate Image', 'Custom Rotation');
    await withDialog(async () => {
      assert.equal(await driver.findElement(By.id('angle')).getAttribute('value'), before);
      await fill('angle', entered);
      await press();
    });
    assert.equal(await transform(), `rotate(${angle}deg)`);
  }
});

test('Custom Dimensions keeps the proportions unless told not to', async () => {
  const element = await open(image());
  await choose(element, 'Image Zoom', 'Custom Dimensions');
  await withDialog(async () => {
    await fill('width', 300);
    assert.equal(await driver.findElement(By.id('height')).getAttribute('value'), '150');
    await press();
  });
  await assertSize(element, 300, 150);
  await choose(element, 'Image Zoom', 'Rotate Right');
  await choose(element, 'Image Zoom', 'Custom Dimensions');
  await withDialog(async () => {
    await driver.findElement(By.id('aspect')).click();
    await fill('width', 120);
    await press();
  });
  await assertSize(element, 120, 300);
});

test('each dialog changes the image it was opened for', async () => {
  const first = await open(`${image()}<img id="second" src="${site.imageUrl(100, 100)}">`);
  const second = await driver.findElement(By.id('second'));
  const [main] = await driver.getAllWindowHandles();
  const openDialog = async (element, ...items) => {
    const before = await driver.getAllWindowHandles();
    await choose(element, 'Image Zoom', ...items);
    let added;
    await driver.wait(async () => ([added] = (await driver.getAllWindowHandles()).filter((handle) => !before.includes(handle)), added), 5000);
    return added;
  };
  const dialogs = [await openDialog(first, 'Zoom Image', 'Custom Zoom'), await openDialog(second, 'Custom Dimensions')];
  await driver.switchTo().window(dialogs[0]);
  await fill('percent', 300);
  await press();
  await driver.switchTo().window(main);
  await driver.wait(async () => (await driver.getAllWindowHandles()).length === 2, 3000);
  await assertSize(first, 600, 300);
  await assertSize(second, 100, 100);

  // A dialog whose page has gone has nothing left to do.
  await driver.get(site.page('Gone'));
  await driver.switchTo().window(dialogs[1]);
  await press();
  await driver.wait(async () => (await driver.getAllWindowHandles()).length === 1, 3000, 'dialog should close');
  await driver.switchTo().window(main);
});

// ---- Preferences ----

test('menu choices made in the preferences are used, and remembered', async () => {
  await driver.get(extensionUrl('options/options.html'));
  await driver.wait(async () => driver.findElement(By.id('menuZoomPcts')).isSelected(), 3000);
  const hidden = ['ZoomIO', 'Reset', 'FitWidth', 'RotateAngles', 'RotateRight', 'RotateLeft', 'RotateReset', 'ZoomPcts', 'CustomDim'];
  for (const id of hidden.map((option) => `menu${option}`)) {
    await driver.findElement(By.id(id)).click();
  }
  await pause(300);
  await driver.navigate().refresh();
  await driver.wait(async () => driver.findElement(By.id('menuFitWindow')).isSelected(), 3000);
  assert.equal(await driver.findElement(By.id('menuZoomIO')).isSelected(), false);
  const element = await open(image());
  assert.deepEqual(await openMenu(element), [['Image Zoom', [
    ['Zoom Image (100%)', ['Custom Zoom']], '-', ['Rotate Image (0°)', ['Custom Rotation']], '-', 'Image Fit',
  ]]]);
  await closeMenu();
});

test('two mouse functions on one button are refused', async () => {
  await driver.get(extensionUrl('options/options.html'));
  await driver.wait(async () => driver.findElement(By.id('usescroll')).isSelected(), 3000);
  const error = await driver.findElement(By.id('error'));
  assert.equal(await error.isDisplayed(), false);
  await driver.findElement(By.css('#imagefitbutton option[value="3"]')).click();
  assert.equal(await error.isDisplayed(), true);
  await pause(200);
  await driver.navigate().refresh();
  await driver.wait(async () => driver.findElement(By.id('usescroll')).isSelected(), 3000);
  assert.equal(await driver.findElement(By.id('imagefitbutton')).getAttribute('value'), '1');
});

test('the status appears only when it is turned on', async () => {
  const text = () => driver.executeScript('return document.documentElement.lastElementChild.textContent');
  let element = await open(image());
  await choose(element, 'Image Zoom', 'Zoom Image', '150%');
  assert.doesNotMatch(await text(), /Image Zoom:/);
  await changeSettings({ showStatus: true });
  element = await open(image());
  await choose(element, 'Image Zoom', 'Zoom Image', '150%');
  assert.equal(await text(), 'Image Zoom: 150% | Width: 300px | Height: 150px | Rotate: 0°');
  await pause(2200);
  assert.doesNotMatch(await text(), /Image Zoom:/);
});

'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { Builder } = require('selenium-webdriver');
const firefox = require('selenium-webdriver/firefox');

const root = path.join(__dirname, '../..');
const { version, browser_specific_settings: { gecko: { id } } } =
  JSON.parse(fs.readFileSync(path.join(root, 'source/manifest.json'), 'utf8'));
const UUID = '6f0b1c52-3a55-4d0e-9d53-1f2b8f6d7a10';

async function startFirefox() {
  const options = new firefox.Options()
    .addArguments('-headless', '--width=1000', '--height=800')
    .setPreference('extensions.webextensions.uuids', JSON.stringify({ [id]: UUID }))
    // Native macOS menus can't be read by the tests.
    .setPreference('widget.macos.native-context-menus', false)
    .setPreference('ui.popup.disable_autohide', false);
  if (process.env.FIREFOX_BINARY) options.setBinary(process.env.FIREFOX_BINARY);
  const driver = await new Builder().forBrowser('firefox').setFirefoxOptions(options)
    .setFirefoxService(new firefox.ServiceBuilder().addArguments('--allow-system-access')).build();
  await driver.installAddon(path.join(root, `imagezoom_${version}.xpi`), true);
  return driver;
}

const extensionUrl = (file) => `moz-extension://${UUID}/${file}`;

async function inChrome(driver, script, ...args) {
  await driver.setContext(firefox.Context.CHROME);
  try {
    return await driver.executeScript(script, ...args);
  } finally {
    await driver.setContext(firefox.Context.CONTENT);
  }
}

// Sends mouse events to the browser window in the order Firefox produces them. WebDriver's own
// mouse always opens the context menu on press and ignores the preference that decides when.
class Mouse {
  #driver;
  #point = { x: 0, y: 0 };
  #buttons = 0;
  keys = {};

  constructor(driver) {
    this.#driver = driver;
  }

  async #send(type, data) {
    await this.#driver.setContext(firefox.Context.CHROME);
    try {
      await this.#driver.executeAsyncScript(`
        const [type, { x, y }, data, done] = arguments;
        const { event } = ChromeUtils.importESModule('chrome://remote/content/shared/webdriver/Event.sys.mjs');
        const area = gBrowser.selectedBrowser.getBoundingClientRect();
        const send = type === 'wheel' ? event.synthesizeWheelAtPoint : event.synthesizeMouseAtPoint;
        send(area.x + x, area.y + y, { type, asyncEnabled: true, ...data }, window).then(() => done());`,
      type, this.#point, { ...data, buttons: this.#buttons, ...this.keys });
    } finally {
      await this.#driver.setContext(firefox.Context.CONTENT);
    }
  }

  // Moves over an element, to an offset from its top left corner or else to its centre.
  async moveTo(element, offset) {
    this.#point = await this.#driver.executeScript(`
      const { x, y, width, height } = arguments[0].getBoundingClientRect();
      const offset = arguments[1] ?? { x: width / 2, y: height / 2 };
      return { x: x + offset.x, y: y + offset.y };`, element, offset);
    await this.#send('mousemove', { button: 0 });
  }

  async #contextMenuOpensOnRelease() {
    return inChrome(this.#driver, "return Services.prefs.getBoolPref('ui.context_menus.after_mouseup')");
  }

  async press(button) {
    this.#buttons |= [1, 4, 2][button];
    await this.#send('mousedown', { button, clickCount: 1 });
    if (button === 2 && !await this.#contextMenuOpensOnRelease()) await this.#send('contextmenu', { button });
  }

  async release(button) {
    this.#buttons &= ~[1, 4, 2][button];
    await this.#send('mouseup', { button, clickCount: 1 });
    if (button === 2 && await this.#contextMenuOpensOnRelease()) await this.#send('contextmenu', { button });
  }

  async click(button) {
    await this.press(button);
    await this.release(button);
  }

  async wheel(deltaY) {
    await this.#send('wheel', { deltaX: 0, deltaY, deltaZ: 0, deltaMode: 0 });
  }
}

module.exports = { startFirefox, extensionUrl, inChrome, Mouse };

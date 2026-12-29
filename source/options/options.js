/* Image Zoom - Copyright (c) 2004-2026 Jason Adams
 * Licensed under the GNU General Public License, version 2 or later. See gpl.txt. */

'use strict';

const inputs = Object.keys(DEFAULT_SETTINGS).map((name) => document.getElementById(name));

function readForm() {
  return Object.fromEntries(inputs.map((input) =>
    [input.id, input.type === 'checkbox' ? input.checked : Number(input.value)]));
}

function hasDuplicateButtons({ triggerbutton, imagefitbutton, imageresetbutton }) {
  return triggerbutton === imagefitbutton || triggerbutton === imageresetbutton ||
    (imagefitbutton !== 0 && imagefitbutton === imageresetbutton);
}

function updateForm(settings) {
  document.getElementById('mouse').disabled = !settings.usescroll;
  document.getElementById('error').hidden = !hasDuplicateButtons(settings);
}

async function start() {
  translatePage();
  document.title = `${browser.i18n.getMessage('name')} ${browser.i18n.getMessage('optionsTitle')}`;
  document.getElementById('version').textContent = browser.runtime.getManifest().version;

  const settings = await loadSettings();
  for (const input of inputs) {
    if (input.type === 'checkbox') input.checked = settings[input.id];
    else input.value = settings[input.id];
  }
  updateForm(settings);

  // Changes are saved as they are made, unless two mouse functions share a button.
  document.querySelector('form').addEventListener('change', () => {
    const changed = readForm();
    updateForm(changed);
    if (!hasDuplicateButtons(changed)) browser.storage.local.set(changed);
  });
}

start();

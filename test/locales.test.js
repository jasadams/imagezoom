'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const source = path.join(__dirname, '../source');
const messages = (locale) =>
  JSON.parse(fs.readFileSync(path.join(source, '_locales', locale, 'messages.json'), 'utf8'));
const locales = fs.readdirSync(path.join(source, '_locales'));

test('all 34 translations have every message', () => {
  assert.equal(locales.length, 34);
  const keys = Object.keys(messages('en')).sort();
  for (const locale of locales) {
    // German has nothing to say after the trigger button list.
    const present = Object.entries(messages(locale)).filter(([key, { message }]) => message || key === 'optTriggerAfter');
    assert.deepEqual(present.map(([key]) => key).sort(), keys, locale);
  }
});

test('no translation contains HTML entities or escapes', () => {
  for (const locale of locales) {
    for (const [key, { message }] of Object.entries(messages(locale))) {
      assert.doesNotMatch(message, /&#?\w+;|\\/, `${locale} ${key}`);
    }
  }
});

test('Bulgarian and Belarusian are separate translations', () => {
  assert.equal(messages('bg').menu_zoomImage.message, 'Увеличи изображението');
  assert.equal(messages('be').menu_zoomImage.message, 'Змяніць памер');
});

test('every message used by the code exists', () => {
  const files = fs.readdirSync(source, { recursive: true }).filter((file) => /\.(js|html|json)$/.test(file) && !file.startsWith('_locales'));
  const text = files.map((file) => fs.readFileSync(path.join(source, file), 'utf8')).join('\n');
  const used = [
    ...text.matchAll(/data-i18n="(\w+)"/g),
    ...text.matchAll(/getMessage\('(\w+)'\)/g),
    ...text.matchAll(/label\('(\w+)'\)/g),
    ...text.matchAll(/__MSG_(\w+)__/g),
  ].map((match) => match[1]);
  for (const [, label] of text.matchAll(/label: '(\w+)'/g)) used.push(`menu_${label}`);
  const known = messages('en');
  assert.ok(used.length > 50);
  for (const key of used) assert.ok(key in known, key);
});

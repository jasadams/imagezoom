/* Image Zoom - Copyright (c) 2004-2026 Jason Adams
 * Licensed under the GNU General Public License, version 2 or later. See gpl.txt. */

'use strict';

(async () => {
  const WHEEL_ROTATE_INTERVAL_MS = 200;
  const RIGHT_BUTTON = 3;

  let settings = await loadSettings();
  browser.storage.local.onChanged.addListener(async () => {
    settings = await loadSettings();
  });

  function report(image) {
    if (settings.showStatus) showStatus(image);
  }

  // ---- Mouse: hold the trigger button over an image, then scroll or press another button ----

  let heldImage = null; // the image under the trigger button while it is held down
  let lastWheelRotation = -Infinity;
  // Buttons we have acted on. What the browser and the page would normally do when they are
  // released (follow a link, open the context menu) must not happen.
  const usedButtons = new Set();

  function block(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function isImage(node) {
    return node instanceof HTMLImageElement || node instanceof HTMLCanvasElement;
  }

  function rotateKeysHeld(event) {
    const held = event.ctrlKey * 1 + event.altKey * 2 + event.shiftKey * 4;
    return settings.rotateKeys !== 0 && held === settings.rotateKeys;
  }

  function resetWithMouse(element, event) {
    const image = new IzImage(element);
    if (rotateKeysHeld(event)) {
      image.setAngle(0);
    } else if (settings.toggleFitReset && image.zoomFactor === 100) {
      image.fit({ center: settings.autocenter });
    } else if (image.zoomFactor !== 100) {
      image.setZoom(100);
    } else if (element instanceof HTMLImageElement) {
      image.setNaturalSize();
    }
    report(image);
  }

  function fitWithMouse(element) {
    const image = new IzImage(element);
    if (settings.toggleFitReset && image.isFitted()) image.setZoom(100);
    else image.fit({ center: settings.autocenter });
    report(image);
  }

  function onMouseDown(event) {
    if (!event.isTrusted) return;
    const button = event.button + 1;
    const target = event.composedPath()[0];

    if (heldImage && button !== settings.triggerbutton) {
      if (!isImage(target)) return;
      if (button === settings.imagefitbutton) fitWithMouse(target);
      else if (button === settings.imageresetbutton) resetWithMouse(target, event);
      else return;
      usedButtons.add(button);
      usedButtons.add(settings.triggerbutton);
      block(event);
      return;
    }

    usedButtons.clear();
    heldImage = settings.usescroll && button === settings.triggerbutton && isImage(target) ? target : null;
  }

  function onMouseUp(event) {
    const button = event.button + 1;
    if (button === settings.triggerbutton) heldImage = null;
    if (!usedButtons.has(button)) return;
    // The page saw the trigger button go down, so it has to see it come up.
    if (button === settings.triggerbutton) event.preventDefault();
    else block(event);
  }

  function onMouseMove(event) {
    // The button was released somewhere we couldn't see it.
    if (heldImage && event.buttons === 0) heldImage = null;
  }

  function onClick(event) {
    // Clicks made by the keyboard or a script look like the left button, but have no click count.
    if (event.detail > 0 && usedButtons.has(event.button + 1)) block(event);
  }

  function onContextMenu(event) {
    if (event.button + 1 === RIGHT_BUTTON && usedButtons.has(RIGHT_BUTTON)) block(event);
  }

  function onWheel(event) {
    if (!heldImage) return;
    block(event);
    usedButtons.add(settings.triggerbutton);

    const amount = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (amount === 0) return;
    const image = new IzImage(heldImage);

    if (rotateKeysHeld(event)) {
      if (event.timeStamp - lastWheelRotation < WHEEL_ROTATE_INTERVAL_MS) return;
      lastWheelRotation = event.timeStamp;
      image.rotate(amount > 0 ? settings.rotateValue : -settings.rotateValue);
    } else {
      const zoomIn = (amount > 0) !== settings.reversescrollzoom;
      if (settings.scrollmode === 0) {
        const factor = 1 + settings.scrollvalue / 100;
        image.zoom(zoomIn ? factor : 1 / factor);
      } else {
        image.setZoom(image.zoomFactor + (zoomIn ? settings.scrollvalue : -settings.scrollvalue));
      }
    }
    report(image);
  }

  window.addEventListener('mousedown', onMouseDown, true);
  window.addEventListener('mouseup', onMouseUp, true);
  window.addEventListener('mousemove', onMouseMove, true);
  window.addEventListener('click', onClick, true);
  window.addEventListener('auxclick', onClick, true);
  window.addEventListener('contextmenu', onContextMenu, true);
  window.addEventListener('wheel', onWheel, { capture: true, passive: false });

  // ---- Context menu commands and dialogs, sent by background.js and dialog.js ----

  const dialogElements = new Map(); // dialog id -> the image that the dialog was opened for

  const commands = {
    zoomIn: (image) => image.zoom(settings.zoomvalue / 100),
    zoomOut: (image) => image.zoom(100 / settings.zoomvalue),
    setZoom: (image, percent) => image.setZoom(percent),
    setDimension: (image, { width, height }) => image.setDimension(width, height),
    fit: (image) => image.fit({ center: settings.autocenter }),
    fitWidth: (image) => image.fit({ center: settings.autocenter, widthOnly: true }),
    rotate: (image, degrees) => image.rotate(degrees),
    setAngle: (image, degrees) => image.setAngle(degrees),
  };

  function describe(element) {
    const image = new IzImage(element);
    return {
      isCanvas: element instanceof HTMLCanvasElement,
      zoom: image.zoomFactor,
      angle: image.angle,
      width: image.width,
      height: image.height,
    };
  }

  function run(element, { command, value }) {
    const image = new IzImage(element);
    commands[command](image, value);
    report(image);
  }

  browser.runtime.onMessage.addListener(async (message) => {
    switch (message.type) {
      case 'describe':
        return describe(browser.menus.getTargetElement(message.targetElementId));
      case 'command':
        return run(browser.menus.getTargetElement(message.targetElementId), message);
      case 'openDialog':
        dialogElements.set(message.dialogId, browser.menus.getTargetElement(message.targetElementId));
        return describe(dialogElements.get(message.dialogId));
      case 'dialogCommand':
        return run(dialogElements.get(message.dialogId), message);
      default:
        throw new Error(`Unknown message: ${message.type}`);
    }
  });
})();

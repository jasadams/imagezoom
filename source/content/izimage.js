/* Image Zoom - Copyright (c) 2004-2026 Jason Adams
 * Licensed under the GNU General Public License, version 2 or later. See gpl.txt. */

'use strict';

// Zooms and rotates one image (or canvas) by changing its inline style.
const IzImage = (() => {
  // Space left around a fitted image, so that it clears the scrollbars.
  const FIT_PADDING = 17;
  const FITTED_TOLERANCE = 50;

  // Page styles that would stop an image from taking the size we give it.
  const UNCONSTRAINED = {
    'box-sizing': 'content-box',
    'flex': 'none',
    'max-height': 'none',
    'max-width': 'none',
    'min-height': '0',
    'min-width': '0',
    'transition': 'none',
  };

  // Images that have been changed. An image we haven't touched is measured afresh each time.
  const states = new WeakMap();

  function setStyle(element, name, value) {
    element.style.setProperty(name, value, 'important');
  }

  // The space that padding and borders add around the image itself.
  function frameSize(style) {
    return {
      width: parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) +
        parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth),
      height: parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth),
    };
  }

  function measure(element) {
    const style = getComputedStyle(element);
    const frame = style.boxSizing === 'border-box' ? frameSize(style) : { width: 0, height: 0 };
    return { width: parseFloat(style.width) - frame.width, height: parseFloat(style.height) - frame.height };
  }

  // The size of the upright box that encloses a rotated one.
  function enclose({ width, height }, angle) {
    const radians = angle * Math.PI / 180;
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));
    return { width: cos * width + sin * height, height: cos * height + sin * width };
  }

  function viewport() {
    const root = document.compatMode === 'BackCompat' ? document.body : document.documentElement;
    return { width: root.clientWidth - FIT_PADDING, height: root.clientHeight - FIT_PADDING };
  }

  return class IzImage {
    #element;
    #state;

    constructor(element) {
      this.#element = element;
      const known = states.get(element);
      if (known && known.width === element.style.width && known.height === element.style.height) {
        this.#state = known;
        return;
      }
      // Either we haven't changed this image, or the page has given it a new size since we did.
      const placement = known?.placement ?? new Map();
      const stillRotated = placement.has('transform') && placement.get('transform').ours === element.style.transform;
      this.#state = {
        base: measure(element),
        scaleX: 1,
        scaleY: 1,
        angle: stillRotated ? known.angle : 0,
        // The inline size we gave the image.
        width: null,
        height: null,
        // Other styles we replaced to position the image: name -> the page's value and ours.
        placement,
      };
    }

    // False for an image that takes up no space, for example one that failed to load.
    get enabled() {
      return this.#state.base.width > 0 && this.#state.base.height > 0;
    }

    get angle() {
      return this.#state.angle;
    }

    get zoomFactor() {
      return Math.round(this.#state.scaleX * 100);
    }

    get width() {
      return Math.round(this.#size().width);
    }

    get height() {
      return Math.round(this.#size().height);
    }

    // Zoom to a percentage of the original size.
    setZoom(percent) {
      this.#scale(percent / 100, percent / 100);
    }

    // Zoom by a factor of the current size.
    zoom(factor) {
      this.#scale(this.#state.scaleX * factor, this.#state.scaleY * factor);
    }

    setDimension(width, height) {
      const full = enclose(this.#state.base, this.#state.angle);
      this.#scale(width / full.width, height / full.height);
    }

    // Show an image at the size of its file, whatever size the page gave it.
    setNaturalSize() {
      const { naturalWidth: width, naturalHeight: height } = this.#element;
      const natural = enclose({ width, height }, this.#state.angle);
      this.setDimension(natural.width, natural.height);
    }

    rotate(degrees) {
      if (!this.enabled) return;
      this.#state.angle = (((this.#state.angle + degrees) % 360) + 360) % 360;
      this.#apply();
    }

    setAngle(degrees) {
      this.rotate(degrees - this.#state.angle);
    }

    isFitted() {
      const view = viewport();
      const { width, height } = this.#size();
      const difference = view.width / view.height < width / height ? view.width - width : view.height - height;
      return Math.abs(difference) < FITTED_TOLERANCE;
    }

    fit({ center, widthOnly = false }) {
      if (!this.enabled) return;
      const { width, height } = this.#size();
      const ratio = width / height;
      const byWidth = widthOnly || viewport().width / viewport().height < ratio;
      const fitOnce = () => {
        const view = viewport();
        if (byWidth) this.setDimension(view.width, view.width / ratio);
        else this.setDimension(view.height * ratio, view.height);
      };
      fitOnce();
      // The first fit can add or remove scrollbars, which changes the space available.
      fitOnce();
      if (center) this.#element.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
    }

    #size() {
      const { base, scaleX, scaleY, angle } = this.#state;
      const full = enclose(base, angle);
      return { width: full.width * scaleX, height: full.height * scaleY };
    }

    #scale(scaleX, scaleY) {
      if (!this.enabled || !(scaleX > 0 && scaleY > 0)) return;
      this.#state.scaleX = scaleX;
      this.#state.scaleY = scaleY;
      this.#apply();
    }

    #place(name, value) {
      const { style } = this.#element;
      const page = { value: style.getPropertyValue(name), priority: style.getPropertyPriority(name) };
      setStyle(this.#element, name, value);
      this.#state.placement.set(name, { page, ours: style.getPropertyValue(name) });
    }

    // Puts back the styles that #place replaced, except any that the page has changed since.
    #unplace() {
      const { style } = this.#element;
      for (const [name, { page, ours }] of this.#state.placement) {
        if (style.getPropertyValue(name) === ours) style.setProperty(name, page.value, page.priority);
      }
      this.#state.placement.clear();
    }

    #setSize({ width, height }) {
      const { style } = this.#element;
      setStyle(this.#element, 'width', `${width}px`);
      setStyle(this.#element, 'height', `${height}px`);
      this.#state.width = style.width;
      this.#state.height = style.height;
    }

    #apply() {
      const element = this.#element;
      const { base, scaleX, scaleY, angle } = this.#state;
      states.set(element, this.#state);

      this.#unplace();
      for (const [name, value] of Object.entries(UNCONSTRAINED)) setStyle(element, name, value);

      const oblique = angle % 90 !== 0;
      const size = this.#size();
      let inner = size;
      if (angle % 180 === 90) inner = { width: size.height, height: size.width };
      if (oblique) inner = { width: base.width * scaleX, height: base.height * scaleX };
      const stretch = oblique ? scaleY / scaleX : 1;

      // Give the image the size of the upright box that it needs, and let the page place that.
      const placed = getComputedStyle(element); // follows the changes made below
      const frame = frameSize(placed);
      const box = { width: inner.width + frame.width, height: inner.height + frame.height };
      const outer = enclose(box, angle);
      outer.height *= stretch;
      this.#setSize({ width: outer.width - frame.width, height: outer.height - frame.height });

      // Firefox centres an image opened on its own. Once the image is taller than the window that
      // puts its top above the page, where it can't be scrolled to.
      const isImageDocument = document.contentType.startsWith('image/');
      const top = isImageDocument ? Math.max(0, parseFloat(placed.marginTop)) : parseFloat(placed.marginTop);
      if (angle === 0) {
        if (top !== parseFloat(placed.marginTop)) this.#place('margin-top', `${top}px`);
        return;
      }

      // Then put the image's own box in the middle of that place and make up the difference with
      // margins, because a CSS rotation doesn't change the space that an element takes up.
      const spareX = (outer.width - box.width) / 2;
      const spareY = (outer.height - box.height) / 2;
      const styles = {
        'margin-top': `${top + spareY}px`,
        'margin-right': `${parseFloat(placed.marginRight) + spareX}px`,
        'margin-bottom': `${parseFloat(placed.marginBottom) + spareY}px`,
        'margin-left': `${parseFloat(placed.marginLeft) + spareX}px`,
        'transform-origin': '50% 50%',
        'transform': [
          placed.transform === 'none' ? '' : placed.transform,
          stretch === 1 ? '' : `scale(1, ${stretch})`,
          `rotate(${angle}deg)`,
        ].join(' '),
      };
      this.#setSize(inner);
      for (const [name, value] of Object.entries(styles)) this.#place(name, value);
    }
  };
})();

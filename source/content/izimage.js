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
  const ROTATION_STYLES = ['margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'transform', 'transform-origin'];

  // Images that have been changed. An image we haven't touched is measured afresh each time.
  const states = new WeakMap();

  function setStyle(element, name, value) {
    element.style.setProperty(name, value, 'important');
  }

  function measure(element) {
    const style = getComputedStyle(element);
    let width = parseFloat(style.width);
    let height = parseFloat(style.height);
    if (style.boxSizing === 'border-box') {
      width -= parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) +
        parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
      height -= parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    }
    return { width, height };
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
      // If the page has replaced the inline style then what we knew no longer applies.
      this.#state = known && element.style.width ? known : {
        base: measure(element),
        scaleX: 1,
        scaleY: 1,
        angle: 0,
        pageStyles: ROTATION_STYLES.map((name) =>
          [name, element.style.getPropertyValue(name), element.style.getPropertyPriority(name)]),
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

    resetRotation() {
      this.rotate(-this.#state.angle);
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

    #apply() {
      const element = this.#element;
      const { base, scaleX, scaleY, angle, pageStyles } = this.#state;
      const outer = this.#size();
      states.set(element, this.#state);

      for (const [name, value] of Object.entries(UNCONSTRAINED)) setStyle(element, name, value);
      for (const [name, value, priority] of pageStyles) element.style.setProperty(name, value, priority);
      setStyle(element, 'width', `${outer.width}px`);
      setStyle(element, 'height', `${outer.height}px`);

      const placed = getComputedStyle(element);
      // Firefox centres an image opened on its own. Once the image is taller than the window that
      // puts its top above the page, where it can't be scrolled to.
      const isImageDocument = document.contentType.startsWith('image/');
      if (isImageDocument && parseFloat(placed.marginTop) < 0) setStyle(element, 'margin-top', '0');
      if (angle === 0) return;

      // The page has now placed an upright box of the size the rotated image needs. Keep that
      // placement: put the image's own box in the middle of it and make up the difference with
      // margins, because a CSS rotation doesn't change the space an element takes up.
      const margin = {
        top: parseFloat(placed.marginTop),
        right: parseFloat(placed.marginRight),
        bottom: parseFloat(placed.marginBottom),
        left: parseFloat(placed.marginLeft),
      };
      const pageTransform = placed.transform === 'none' ? '' : placed.transform;

      let inner;
      let stretch = '';
      if (angle === 180) {
        inner = outer;
      } else if (angle % 90 === 0) {
        inner = { width: outer.height, height: outer.width };
      } else {
        inner = { width: base.width * scaleX, height: base.height * scaleX };
        stretch = `scale(1, ${scaleY / scaleX})`;
      }
      const spareX = (outer.width - inner.width) / 2;
      const spareY = (outer.height - inner.height) / 2;

      setStyle(element, 'width', `${inner.width}px`);
      setStyle(element, 'height', `${inner.height}px`);
      setStyle(element, 'margin-top', `${margin.top + spareY}px`);
      setStyle(element, 'margin-right', `${margin.right + spareX}px`);
      setStyle(element, 'margin-bottom', `${margin.bottom + spareY}px`);
      setStyle(element, 'margin-left', `${margin.left + spareX}px`);
      setStyle(element, 'transform-origin', '50% 50%');
      setStyle(element, 'transform', `${pageTransform} ${stretch} rotate(${angle}deg)`);
    }
  };
})();

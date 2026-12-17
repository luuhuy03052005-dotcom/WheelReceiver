/**
 * WheelReceiver Asset Manager (Prompt 11 / 5 Golden Rules)
 * 1. Preload once at initial setup; never instantiate new Image() inside render() or requestAnimationFrame.
 * 2. Visual assets are strictly decoupled from touch hitboxes and math models.
 * 3. Consistent sizes and alignments across state transitions.
 * 4. Canvas for high-frequency 60/120Hz rotating elements; DOM + CSS GPU transforms for buttons/shifters.
 * 5. Full Service Worker caching support.
 */

export const ASSET_MAP = {
  wheel: 'graphics-kit/runtime/wheel/wheel-neutral.png',
  indicatorLeft: 'graphics-kit/runtime/auxiliary/indicator-left.png',
  indicatorRight: 'graphics-kit/runtime/auxiliary/indicator-right.png',
  horn: 'graphics-kit/runtime/auxiliary/horn.png',
  lowBeam: 'graphics-kit/runtime/auxiliary/low-beam.png',
  highBeam: 'graphics-kit/runtime/auxiliary/high-beam.png',
  starter: 'graphics-kit/runtime/auxiliary/engine-start.png',
  ignition: 'graphics-kit/runtime/auxiliary/engine-start.png',
  sequentialShifter: 'graphics-kit/runtime/shifter/sequential-idle.png'
};

export const ACTION_IMAGE_MAP = {
  indicatorLeft: 'graphics-kit/runtime/auxiliary/indicator-left.png',
  indicatorRight: 'graphics-kit/runtime/auxiliary/indicator-right.png',
  horn: 'graphics-kit/runtime/auxiliary/horn.png',
  lowBeam: 'graphics-kit/runtime/auxiliary/low-beam.png',
  highBeam: 'graphics-kit/runtime/auxiliary/high-beam.png',
  starter: 'graphics-kit/runtime/auxiliary/engine-start.png',
  ignition: 'graphics-kit/runtime/auxiliary/engine-start.png'
};

export class AssetManager {
  constructor() {
    this.images = new Map();
    this.loaded = false;
    this.readyPromise = null;
  }

  preloadAll(assetMap = ASSET_MAP) {
    if (this.readyPromise) return this.readyPromise;
    if (typeof Image === 'undefined') {
      this.loaded = true;
      this.readyPromise = Promise.resolve();
      return this.readyPromise;
    }

    const entries = Object.entries(assetMap);
    const promises = entries.map(([key, src]) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          this.images.set(key, img);
          resolve(img);
        };
        img.onerror = () => {
          console.warn(`[AssetManager] Asset fallback for ${key} (${src})`);
          resolve(null);
        };
        img.src = src;
      });
    });

    this.readyPromise = Promise.all(promises).then(() => {
      this.loaded = true;
      return this.images;
    });

    return this.readyPromise;
  }

  getImage(key) {
    return this.images.get(key) || null;
  }

  hasImage(key) {
    return this.images.has(key);
  }
}

export const assetManager = new AssetManager();

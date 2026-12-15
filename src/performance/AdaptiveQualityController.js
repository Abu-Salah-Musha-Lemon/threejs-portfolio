/**
 * Runtime quality controller with hysteresis. It adjusts render pixel ratio
 * first and disables shadows only after sustained low frame rate. It never
 * changes gameplay or simulation step sizes.
 */
export class AdaptiveQualityController {
  constructor(renderer, container, profile) {
    this.renderer = renderer;
    this.container = container;
    this.profile = profile;
    this.pixelRatio = profile.pixelRatio;
    this.minPixelRatio = profile.minPixelRatio;
    this.maxPixelRatio = profile.maxPixelRatio;
    this.shadowsEnabled = !!profile.shadows;
    this.canRestoreShadows = !!profile.shadows && profile.tier !== 'low';
    this.width = container?.clientWidth || globalThis.innerWidth || 1280;
    this.height = container?.clientHeight || globalThis.innerHeight || 720;
    this.elapsed = 0;
    this.frames = 0;
    this.slowWindows = 0;
    this.fastWindows = 0;
    this.lastFps = 0;
    this.lastChange = 'initial';
    this.#apply();
  }

  #apply() {
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.shadowMap.enabled = this.shadowsEnabled;
  }

  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.#apply();
  }

  update(deltaSeconds) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return false;
    this.elapsed += Math.min(deltaSeconds, 0.1);
    this.frames += 1;
    if (this.elapsed < 2) return false;

    this.lastFps = this.frames / this.elapsed;
    this.elapsed = 0;
    this.frames = 0;

    if (this.lastFps < 38) {
      this.slowWindows += 1;
      this.fastWindows = 0;
    } else if (this.lastFps > 56) {
      this.fastWindows += 1;
      this.slowWindows = 0;
    } else {
      this.slowWindows = Math.max(0, this.slowWindows - 1);
      this.fastWindows = 0;
    }

    if (this.slowWindows >= 2) {
      this.slowWindows = 0;
      if (this.pixelRatio > this.minPixelRatio + 0.015) {
        this.pixelRatio = Math.max(this.minPixelRatio, Number((this.pixelRatio - 0.10).toFixed(2)));
        this.lastChange = 'pixel-ratio-down';
        this.#apply();
        return true;
      }
      if (this.shadowsEnabled) {
        this.shadowsEnabled = false;
        this.lastChange = 'shadows-disabled';
        this.#apply();
        return true;
      }
    }

    if (this.fastWindows >= 5) {
      this.fastWindows = 0;
      if (this.pixelRatio < this.maxPixelRatio - 0.015) {
        this.pixelRatio = Math.min(this.maxPixelRatio, Number((this.pixelRatio + 0.05).toFixed(2)));
        this.lastChange = 'pixel-ratio-up';
        this.#apply();
        return true;
      }
      if (this.canRestoreShadows && !this.shadowsEnabled) {
        this.shadowsEnabled = true;
        this.lastChange = 'shadows-restored';
        this.#apply();
        return true;
      }
    }
    return false;
  }

  getStatus() {
    return {
      tier: this.profile.tier,
      fps: Number(this.lastFps.toFixed(1)),
      pixelRatio: this.pixelRatio,
      shadowsEnabled: this.shadowsEnabled,
      lastChange: this.lastChange,
    };
  }
}

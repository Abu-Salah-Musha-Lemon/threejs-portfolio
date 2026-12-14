import * as THREE from 'three';

/**
 * Low-resolution, periodically refreshed environment capture for the pond.
 * The pond surface is hidden during capture to prevent recursive reflection.
 * This is a cubemap approximation, not a planar mirror reflection.
 */
export class WaterReflection {
  constructor(renderer, scene, waterMesh, {
    resolution = 128,
    interval = 5,
    waterY = -0.03,
    cameraFar = 620,
  } = {}) {
    this.renderer = renderer;
    this.scene = scene;
    this.waterMesh = waterMesh;
    this.interval = Math.max(1, interval);
    this.waterY = waterY;
    this.lastUpdate = -Infinity;
    this.ready = false;
    this.enabled = Boolean(renderer && scene && waterMesh);
    this.error = null;
    this.target = null;
    this.camera = null;

    if (!this.enabled) {
      this.error = 'reflection-renderer-unavailable';
      return;
    }

    try {
      this.target = new THREE.WebGLCubeRenderTarget(resolution, {
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: true,
        stencilBuffer: false,
      });
      this.target.texture.name = 'LEMONVERSE pond environment reflection';
      this.camera = new THREE.CubeCamera(0.1, cameraFar, this.target);
      scene.add(this.camera);
    } catch (error) {
      this.enabled = false;
      this.error = error?.message || 'reflection-initialization-failed';
      this.target?.dispose();
      this.target = null;
      this.camera = null;
    }
  }

  get texture() {
    return this.enabled && this.target ? this.target.texture : null;
  }

  update(time, centerX, centerZ) {
    if (!this.enabled || !Number.isFinite(time)) return false;
    if (this.ready && time - this.lastUpdate < this.interval) return true;

    const wasVisible = this.waterMesh.visible;
    const previousTarget = this.renderer.getRenderTarget();
    const previousCubeFace = this.renderer.getActiveCubeFace?.() ?? 0;
    const previousMipmapLevel = this.renderer.getActiveMipmapLevel?.() ?? 0;
    const previousXrEnabled = this.renderer.xr?.enabled;
    try {
      this.waterMesh.visible = false;
      this.camera.position.set(centerX, this.waterY + 0.09, centerZ);
      this.camera.update(this.renderer, this.scene);
      this.lastUpdate = time;
      this.ready = true;
      return true;
    } catch (error) {
      this.enabled = false;
      this.error = error?.message || 'reflection-update-failed';
      console.warn('[LEMONVERSE] Pond environment reflection disabled; using sky reflection:', this.error);
      return false;
    } finally {
      // CubeCamera.update() restores these on success; restore again here so an
      // exception during one of its six face renders cannot leave the renderer
      // bound to a partial cubemap or XR disabled.
      try {
        this.renderer.setRenderTarget(previousTarget, previousCubeFace, previousMipmapLevel);
        if (this.renderer.xr && previousXrEnabled !== undefined) this.renderer.xr.enabled = previousXrEnabled;
        if (this.target?.texture) this.target.texture.generateMipmaps = true;
      } catch (restoreError) {
        console.warn('[LEMONVERSE] Could not fully restore renderer state after reflection capture:', restoreError);
      }
      this.waterMesh.visible = wasVisible;
    }
  }

  getDiagnostics() {
    return {
      enabled: this.enabled,
      ready: this.ready,
      resolution: this.target?.width ?? 0,
      error: this.error,
    };
  }

  dispose() {
    this.camera?.removeFromParent();
    this.target?.dispose();
    this.camera = null;
    this.target = null;
    this.ready = false;
    this.enabled = false;
  }
}

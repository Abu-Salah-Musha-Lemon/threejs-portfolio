import * as THREE from 'three';
import { enqueueWaterImpulse } from './WaterImpulseQueue.js';
import { WaterSurfaceEvents } from './WaterSurfaceEvents.js';

const MAX_IMPULSES_PER_STEP = 8;
const MAX_PENDING_IMPULSES = 48;
const FIXED_STEP = 1 / 60;
const MAX_FRAME_DELTA = 0.08;

const SIMULATION_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SIMULATION_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uState;
  uniform sampler2D uMask;
  uniform vec2 uTexel;
  uniform vec2 uWorldSize;
  uniform float uDelta;
  uniform float uWaveSpeed;
  uniform float uDamping;
  uniform vec4 uImpulses[8];
  uniform int uImpulseCount;

  float readMask(vec2 uv) {
    return texture2D(uMask, clamp(uv, vec2(0.0), vec2(1.0))).r;
  }

  float readHeight(vec2 uv, float centerHeight) {
    vec2 p = clamp(uv, vec2(0.0), vec2(1.0));
    if (readMask(p) < 0.5) return centerHeight;
    return texture2D(uState, p).r;
  }

  void main() {
    if (readMask(vUv) < 0.5) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec4 state = texture2D(uState, vUv);
    float height = state.r;
    float velocity = state.g;

    float leftH  = readHeight(vUv - vec2(uTexel.x, 0.0), height);
    float rightH = readHeight(vUv + vec2(uTexel.x, 0.0), height);
    float downH  = readHeight(vUv - vec2(0.0, uTexel.y), height);
    float upH    = readHeight(vUv + vec2(0.0, uTexel.y), height);

    float cellX = uWorldSize.x * uTexel.x;
    float cellZ = uWorldSize.y * uTexel.y;
    float laplaceX = (leftH - 2.0 * height + rightH) / max(cellX * cellX, 0.000001);
    float laplaceZ = (downH - 2.0 * height + upH) / max(cellZ * cellZ, 0.000001);

    velocity += (uWaveSpeed * uWaveSpeed) * (laplaceX + laplaceZ) * uDelta;
    velocity *= exp(-uDamping * uDelta);

    // Impulses displace the local surface height once; the wave equation propagates that disturbance.
    for (int i = 0; i < 8; i++) {
      if (i >= uImpulseCount) break;
      vec4 impulse = uImpulses[i];
      vec2 worldDelta = (vUv - impulse.xy) * uWorldSize;
      float radius = max(impulse.w, 0.025);
      float falloff = exp(-4.0 * dot(worldDelta, worldDelta) / (radius * radius));
      // An impact is a height displacement, not a per-second velocity.
      // This gives rain, wakes and splashes enough amplitude to be visible.
      height += impulse.z * falloff;
    }

    height += velocity * uDelta;
    height = clamp(height, -0.42, 0.42);
    velocity = clamp(velocity, -5.0, 5.0);

    // Slightly absorb energy at the shoreline instead of allowing a hard edge to ring forever.
    float edge = min(min(readMask(vUv + vec2(uTexel.x, 0.0)), readMask(vUv - vec2(uTexel.x, 0.0))),
                     min(readMask(vUv + vec2(0.0, uTexel.y)), readMask(vUv - vec2(0.0, uTexel.y))));
    if (edge < 0.5) velocity *= 0.72;

    gl_FragColor = vec4(height, velocity, 0.0, 1.0);
  }
`;

function makeTarget(size) {
  const target = new THREE.WebGLRenderTarget(size, size, {
    format: THREE.RGBAFormat,
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
  });
  target.texture.name = 'LEMONVERSE water state';
  target.texture.generateMipmaps = false;
  target.texture.colorSpace = THREE.NoColorSpace;
  return target;
}

/**
 * GPU height-field water simulation for a bounded pond.
 * State texture channels: R = surface height, G = vertical wave velocity.
 * This is a real-time game simulation, not a full Navier–Stokes CFD solver.
 */
export class WaterSimulation {
  constructor(renderer, {
    resolution = 128,
    worldCenter = [0, 0],
    worldSize = [10, 10],
    maskTexture = null,
    waveSpeed = 0.8,
    damping = 1.35,
    maxSubSteps = 4,
  } = {}) {
    this.renderer = renderer;
    this.resolution = resolution;
    this.worldCenter = new THREE.Vector2(worldCenter[0], worldCenter[1]);
    this.worldSize = new THREE.Vector2(worldSize[0], worldSize[1]);
    this.waveSpeed = waveSpeed;
    this.damping = damping;
    this.maxSubSteps = maxSubSteps;
    this.accumulator = 0;
    this.pendingImpulses = [];
    this.surfaceEvents = new WaterSurfaceEvents();
    this.supported = false;
    this.reason = 'initializing';
    this.readTarget = null;
    this.writeTarget = null;
    this.maskTexture = maskTexture;
    this.ownsMaskTexture = false;
    this.scene = null;
    this.camera = null;
    this.material = null;
    this.mesh = null;

    if (!renderer?.capabilities?.isWebGL2) { this.reason = 'webgl2-unavailable'; return; }
    if (!renderer.extensions?.has('EXT_color_buffer_float')) { this.reason = 'float-color-buffer-unavailable'; return; }
    if (!maskTexture) { this.reason = 'pond-mask-missing'; return; }

    try {
      this.readTarget = makeTarget(resolution);
      this.writeTarget = makeTarget(resolution);
      this.scene = new THREE.Scene();
      this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
      this.camera.position.z = 1;
      this.material = new THREE.ShaderMaterial({
        vertexShader: SIMULATION_VERTEX,
        fragmentShader: SIMULATION_FRAGMENT,
        uniforms: {
          uState: { value: this.readTarget.texture },
          uMask: { value: this.maskTexture },
          uTexel: { value: new THREE.Vector2(1 / resolution, 1 / resolution) },
          uWorldSize: { value: this.worldSize.clone() },
          uDelta: { value: FIXED_STEP },
          uWaveSpeed: { value: waveSpeed },
          uDamping: { value: damping },
          uImpulses: { value: Array.from({ length: MAX_IMPULSES_PER_STEP }, () => new THREE.Vector4()) },
          uImpulseCount: { value: 0 },
        },
        depthTest: false,
        depthWrite: false,
        blending: THREE.NoBlending,
        toneMapped: false,
      });
      this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
      this.mesh.frustumCulled = false;
      this.scene.add(this.mesh);
      this._validateTargets();
      this._clearTargets();
      this.supported = true;
      this.reason = 'ready';
    } catch (error) {
      const reason = error?.message || 'initialization-failed';
      this.dispose();
      this.reason = reason;
      console.warn('[LEMONVERSE] GPU water simulation unavailable; using visual water fallback:', reason);
    }
  }

  get texture() {
    return this.supported ? this.readTarget.texture : null;
  }

  _validateTargets() {
    const gl = this.renderer.getContext();
    const previousTarget = this.renderer.getRenderTarget();
    try {
      for (const target of [this.readTarget, this.writeTarget]) {
        this.renderer.setRenderTarget(target);
        const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
        if (status !== gl.FRAMEBUFFER_COMPLETE) {
          throw new Error(`water framebuffer incomplete (0x${status.toString(16)})`);
        }
      }
    } finally {
      this.renderer.setRenderTarget(previousTarget);
    }
  }

  getDiagnostics() {
    return {
      supported: this.supported,
      reason: this.reason,
      resolution: this.resolution,
      pendingImpulses: this.pendingImpulses.length,
      surfaceEvents: this.surfaceEvents.events.length,
    };
  }

  sampleSurfaceHeight(x, z) {
    return this.surfaceEvents.sample(x, z);
  }

  _clearTargets() {
    const renderer = this.renderer;
    const previousTarget = renderer.getRenderTarget();
    const previousColor = renderer.getClearColor(new THREE.Color());
    const previousAlpha = renderer.getClearAlpha();
    try {
      renderer.setClearColor(0x000000, 0);
      for (const target of [this.readTarget, this.writeTarget]) {
        renderer.setRenderTarget(target);
        renderer.clear(true, false, false);
      }
    } finally {
      renderer.setRenderTarget(previousTarget);
      renderer.setClearColor(previousColor, previousAlpha);
    }
  }

  worldToUv(x, z) {
    return new THREE.Vector2(
      (x - this.worldCenter.x) / this.worldSize.x + 0.5,
      (z - this.worldCenter.y) / this.worldSize.y + 0.5,
    );
  }

  addImpulse(x, z, strength = 1, radius = 0.28) {
    if (!this.supported || !Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(strength)) return false;
    const uv = this.worldToUv(x, z);
    if (uv.x <= 0 || uv.x >= 1 || uv.y <= 0 || uv.y >= 1) return false;
    const accepted = enqueueWaterImpulse(this.pendingImpulses, { uv, strength, radius }, {
      resolution: this.resolution,
      worldWidth: this.worldSize.x,
      worldHeight: this.worldSize.y,
      maxPending: MAX_PENDING_IMPULSES,
    });
    if (accepted) this.surfaceEvents.add(x, z, strength, radius);
    return accepted;
  }

  step(deltaSeconds) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return 0;
    const elapsed = Math.min(deltaSeconds, MAX_FRAME_DELTA);
    this.surfaceEvents.update(elapsed);
    if (!this.supported) return 0;
    this.accumulator = Math.min(this.accumulator + elapsed, FIXED_STEP * this.maxSubSteps);
    let steps = 0;
    while (this.accumulator >= FIXED_STEP && steps < this.maxSubSteps) {
      try {
        this._renderStep();
      } catch (error) {
        this._disableAfterRenderFailure(error);
        break;
      }
      this.accumulator -= FIXED_STEP;
      steps++;
    }
    return steps;
  }

  _disableAfterRenderFailure(error) {
    const reason = `simulation-render-failed: ${error?.message || 'unknown error'}`;
    console.warn('[LEMONVERSE] GPU pond simulation stopped; visual fallback enabled:', reason);
    this.dispose();
    this.reason = reason;
  }

  _renderStep() {
    const uniforms = this.material.uniforms;
    const count = Math.min(MAX_IMPULSES_PER_STEP, this.pendingImpulses.length);
    for (let i = 0; i < MAX_IMPULSES_PER_STEP; i++) {
      const impulse = this.pendingImpulses[i];
      const target = uniforms.uImpulses.value[i];
      if (i < count) target.set(impulse.uv.x, impulse.uv.y, impulse.strength, impulse.radius);
      else target.set(0, 0, 0, 1);
    }
    uniforms.uState.value = this.readTarget.texture;
    uniforms.uImpulseCount.value = count;

    const previousTarget = this.renderer.getRenderTarget();
    try {
      this.renderer.setRenderTarget(this.writeTarget);
      this.renderer.render(this.scene, this.camera);
    } finally {
      this.renderer.setRenderTarget(previousTarget);
    }

    const oldRead = this.readTarget;
    this.readTarget = this.writeTarget;
    this.writeTarget = oldRead;
    if (count) this.pendingImpulses.splice(0, count);
  }

  dispose() {
    this.supported = false;
    this.readTarget?.dispose();
    this.writeTarget?.dispose();
    this.mesh?.geometry?.dispose();
    this.material?.dispose();
    if (this.ownsMaskTexture) this.maskTexture?.dispose();
    this.pendingImpulses.length = 0;
    this.surfaceEvents.clear();
    if (this.reason === 'ready') this.reason = 'disposed';
    this.readTarget = null;
    this.writeTarget = null;
    this.scene = null;
    this.camera = null;
    this.mesh = null;
    this.material = null;
  }
}

export function createPondMaskTexture(resolution, edgeFunction) {
  const data = new Uint8Array(resolution * resolution * 4);
  for (let y = 0; y < resolution; y++) {
    const nz = (y / (resolution - 1) - 0.5) * 2;
    for (let x = 0; x < resolution; x++) {
      const nx = (x / (resolution - 1) - 0.5) * 2;
      const angle = Math.atan2(nz, nx);
      const inside = Math.hypot(nx, nz) <= edgeFunction(angle);
      const offset = (y * resolution + x) * 4;
      const value = inside ? 255 : 0;
      data[offset] = value;
      data[offset + 1] = value;
      data[offset + 2] = value;
      data[offset + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, resolution, resolution, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.name = 'LEMONVERSE pond boundary mask';
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.NoColorSpace;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

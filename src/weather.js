import * as THREE from 'three';
import { POND, STREAM_SAMPLES, STREAM_WIDTH } from './terrain.js';
import { windGust } from './plants.js';
import { WEATHERS, makeState, morph, gustEnvelope, lightningAt, activeStrike, hash, isWeather, nextWeather } from './weather-core.js';

const TAU = Math.PI * 2;

/**
 * Rain as a volume, as in the Code Frames rain guide: three depth bands.
 *  veil: thousands of fine faint drops that read as a grey curtain over the whole island
 *  mid:  thinner, brighter streaks around the player
 *  near: a few big soft streaks in front of the lens
 * Drops are stateless. The vertex shader computes each position from time and a hashed seed, so nothing is
 * simulated on the CPU and every frame is a pure function of time.
 */
const VS = `
attribute vec4 aSeed;      // x, z (0..1), phase, speed variation
attribute vec2 aCorner;    // along (0 tail, 1 head), side (-1, 1)
uniform float uTime, uSpeed, uShutter, uWidth, uAlpha, uFar;
uniform vec2 uRes, uWind;
uniform vec3 uCenter, uBox;
varying float vA, vSide;
void main(){
  float spd = uSpeed * (0.86 + 0.28 * aSeed.w);
  float T = uBox.y / spd;
  float ph = fract(uTime / T + aSeed.z);
  vec2 base = aSeed.xy * uBox.xz + uWind * T * ph;
  vec2 rel = mod(base - uCenter.xz + 0.5 * uBox.xz, uBox.xz) - 0.5 * uBox.xz;
  vec3 head = vec3(uCenter.x + rel.x, uCenter.y + uBox.y * (0.5 - ph), uCenter.z + rel.y);
  vec3 vel = vec3(uWind.x, -spd, uWind.y);
  vec3 tail = head - vel * uShutter * (0.6 + 0.8 * aSeed.x);
  vec4 ch = projectionMatrix * viewMatrix * vec4(head, 1.0);
  vec4 ct = projectionMatrix * viewMatrix * vec4(tail, 1.0);
  if (ch.w < 0.2 || ct.w < 0.2) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; vSide = 0.0; return; }
  vec2 sh = ch.xy / ch.w, st = ct.xy / ct.w;
  vec2 d = (sh - st) * 0.5 * uRes;
  float len = length(d);
  vec2 n = len > 0.001 ? vec2(-d.y, d.x) / len : vec2(1.0, 0.0);
  vec2 off = n * uWidth * 0.5 * 2.0 / uRes * aCorner.y;
  float k = aCorner.x;
  float w = mix(ct.w, ch.w, k), z = mix(ct.z, ch.z, k);
  vec2 p = mix(st, sh, k) + off;
  gl_Position = vec4(p * w, z, w);
  float fadeV = smoothstep(0.0, 0.07, ph) * (1.0 - smoothstep(0.93, 1.0, ph));
  float dist = length(head - cameraPosition);
  vA = uAlpha * mix(0.25, 1.0, k) * fadeV * (1.0 - smoothstep(uFar * 0.6, uFar, dist)) * (0.6 + 0.4 * aSeed.x);
  vSide = aCorner.y;
}`;
const FS = `
uniform vec3 uCol;
varying float vA, vSide;
void main(){
  float edge = 1.0 - smoothstep(0.35, 1.0, abs(vSide));
  gl_FragColor = vec4(uCol, vA * edge);
}`;

function makeBand(cfg, scale) {
  const n = Math.round(cfg.n * scale), max = Math.ceil(n * 1.5);
  const seed = new Float32Array(max * 16), corner = new Float32Array(max * 8), pos = new Float32Array(max * 12), idx = new Uint32Array(max * 6);
  const corners = [[0, -1], [0, 1], [1, -1], [1, 1]];
  for (let i = 0; i < max; i++) {
    const s = [hash(cfg.id, i, 1), hash(cfg.id, i, 2), hash(cfg.id, i, 3), hash(cfg.id, i, 4)];
    for (let v = 0; v < 4; v++) { seed.set(s, (i * 4 + v) * 4); corner.set(corners[v], (i * 4 + v) * 2); }
    const b = i * 4; idx.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], i * 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  g.setAttribute('aCorner', new THREE.BufferAttribute(corner, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 }, uSpeed: { value: cfg.speed }, uShutter: { value: cfg.shutter }, uWidth: { value: cfg.width }, uAlpha: { value: cfg.alpha }, uFar: { value: cfg.far },
      uRes: { value: new THREE.Vector2(1, 1) }, uWind: { value: new THREE.Vector2() }, uCenter: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(...cfg.box) }, uCol: { value: new THREE.Color(0xc8dcf2) },
    },
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false; mesh.renderOrder = cfg.near ? 12 : 10; mesh.visible = false;
  return { mesh, mat, n, max, cfg };
}

export function createWeather(scene, { atmosphere, ground, renderer, mobile = false, reduced = false }) {
  const scale = mobile ? 0.5 : 1;
  const bands = [
    makeBand({ id: 1, n: 1600, box: [76, 30, 76], speed: 7, shutter: 0.08, width: 1.6, alpha: 0.34, far: 140 }, scale),
    makeBand({ id: 2, n: 800, box: [40, 22, 40], speed: 7.4, shutter: 0.085, width: 2.2, alpha: 0.6, far: 90 }, scale),
    makeBand({ id: 3, n: 70, box: [16, 12, 16], speed: 8, shutter: 0.1, width: 7, alpha: 0.16, far: 40, near: true }, scale),
  ];
  bands.forEach(b => scene.add(b.mesh));

  // Ripples where rain lands on the pond and the stream. Rings spread and fade; the count follows the rain.
  const ringMax = mobile ? 32 : 64;
  const ringGeo = new THREE.RingGeometry(0.78, 1, 28); ringGeo.rotateX(-Math.PI / 2);
  const rings = new THREE.InstancedMesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), ringMax);
  rings.frustumCulled = false; rings.renderOrder = 5; rings.count = 0; rings.visible = false;
  rings.setColorAt(0, new THREE.Color(0, 0, 0)); scene.add(rings);
  const dummy = new THREE.Object3D(), tint = new THREE.Color();

  // Lightning: a cool directional light from one side (lights only the faces that look at it) and a thin jagged bolt on the horizon.
  const boltLight = new THREE.DirectionalLight(0xc4d6ff, 0); boltLight.position.set(-22, 30, -28); scene.add(boltLight);
  const BOLT_PTS = 16, boltGeo = new THREE.BufferGeometry();
  boltGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BOLT_PTS * 3), 3));
  const boltLine = new THREE.Line(boltGeo, new THREE.LineBasicMaterial({ color: 0xeaf1ff, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  boltLine.frustumCulled = false; boltLine.visible = false; boltLine.renderOrder = 13; scene.add(boltLine);
  let boltShape = -999;
  function shapeBolt(strike) {
    const p = boltGeo.attributes.position, x0 = -55 + hash(strike, 21) * 110, z0 = -120 - hash(strike, 22) * 25;
    let x = x0;
    for (let i = 0; i < BOLT_PTS; i++) {
      const y = 90 - (i / (BOLT_PTS - 1)) * 86;
      if (i > 0) x += (hash(strike, 30 + i) - 0.5) * 12;
      p.setXYZ(i, x, y, z0);
    }
    p.needsUpdate = true; boltShape = strike;
  }

  let name = 'clear', target = WEATHERS.clear, cur = makeState('clear'), gust = 0, flash = 0;
  const fwd = new THREE.Vector3(), res = new THREE.Vector2(), groundBase = ground ? ground.color.clone() : null;

  function set(next, instant = false) {
    if (!isWeather(next)) return name;
    name = next; target = WEATHERS[next];
    if (instant) cur = makeState(next);
    return name;
  }

  function update(dt, time, player, camera, day) {
    morph(cur, target, dt);
    gust = gustEnvelope(time) * cur.wind; windGust.value = Math.min(1.4, gust);
    flash = reduced ? 0 : lightningAt(time, cur.bolt);
    atmosphere.setWeather({ dark: cur.dark, fog: cur.fog, flash });

    // Lightning light and bolt
    boltLight.intensity = flash * 2.4;
    const strike = flash > 0 ? activeStrike(time, cur.bolt) : -1;
    if (strike >= 0 && strike !== boltShape) shapeBolt(strike);
    boltLine.visible = flash > 0 && strike >= 0; boltLine.material.opacity = flash * 0.9;

    // Wet ground: a little darker and glossier as rain builds.
    if (ground) { const wet = Math.min(1, cur.rain); ground.color.copy(groundBase).multiplyScalar(1 - 0.3 * wet); ground.roughness = 1 - 0.35 * wet; }

    const raining = cur.rain > 0.01;
    rings.visible = raining;
    bands.forEach(b => { b.mesh.visible = raining; });
    if (!raining) { rings.count = 0; return; }

    renderer.getDrawingBufferSize(res);
    const pr = renderer.getPixelRatio(), lean = (1.0 + gust * 1.3), px = player.x, pz = player.z;
    camera.getWorldDirection(fwd);
    const col = day ? [0.8, 0.88, 0.96] : [0.62, 0.76, 0.96];
    for (const b of bands) {
      const u = b.mat.uniforms;
      u.uTime.value = time; u.uRes.value.copy(res); u.uWidth.value = b.cfg.width * pr; u.uWind.value.set(lean, lean * 0.3); u.uCol.value.setRGB(col[0], col[1], col[2]);
      if (b.cfg.near) u.uCenter.value.set(camera.position.x + fwd.x * 6, camera.position.y + fwd.y * 6, camera.position.z + fwd.z * 6);
      else u.uCenter.value.set(px, b.cfg.box[1] / 2 - 1, pz);
      b.mesh.geometry.setDrawRange(0, Math.min(b.max, Math.floor(b.n * cur.rain)) * 6);
    }

    // Rings
    const active = Math.min(ringMax, Math.floor(ringMax * Math.min(1, cur.rain / 1.2)));
    rings.count = active;
    for (let k = 0; k < active; k++) {
      const L = 1.1 + 0.7 * hash(k, 1), ph = time / L + hash(k, 2), cyc = Math.floor(ph), age = ph - cyc;
      let x, z;
      if (hash(k, cyc, 3) < 0.6) {
        const th = hash(k, cyc, 4) * TAU, r = Math.sqrt(hash(k, cyc, 5)) * 0.88;
        x = POND.x + Math.cos(th) * POND.rx * r; z = POND.z + Math.sin(th) * POND.rz * r;
      } else {
        const i = 3 + Math.floor(hash(k, cyc, 6) * (STREAM_SAMPLES.length - 8)), p = STREAM_SAMPLES[i], q = STREAM_SAMPLES[i + 1];
        let tx = q.x - p.x, tz = q.z - p.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        const off = (hash(k, cyc, 7) - 0.5) * (STREAM_WIDTH - 0.8);
        x = p.x - tz * off; z = p.z + tx * off;
      }
      const rad = 0.05 + (0.18 + 0.32 * hash(k, cyc, 8)) * Math.pow(age, 0.6), a = Math.pow(1 - age, 1.8) * 0.55 * (day ? 0.9 : 0.7);
      dummy.position.set(x, -0.015, z); dummy.scale.set(rad, 1, rad); dummy.updateMatrix();
      rings.setMatrixAt(k, dummy.matrix); rings.setColorAt(k, tint.setScalar(a));
    }
    rings.instanceMatrix.needsUpdate = true; rings.instanceColor.needsUpdate = true;
  }

  return {
    set, update, cycle: () => set(nextWeather(name)),
    get: () => name, label: () => WEATHERS[name].label,
    state: () => ({ ...cur }), gust: () => gust, flash: () => flash,
  };
}

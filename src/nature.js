import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { getGlowTexture } from './lamps.js';
import { FOREST } from './terrain.js';
import { tuftGeometry, windMaterial, fernGeometry, flowerGeometry, mushroomGeometry, canvasTex } from './plants.js';
import { createTreeForSpecies } from './objects/vegetation/trees/TreeFactory.js';
import { enqueueProgressiveBuild, cancelProgressiveBuilds } from './performance/ProgressiveBuildScheduler.js';
import { getTreeLodRegistryStatus } from './performance/TreeLodRegistry.js';

const TAU = Math.PI * 2;
const GROUND = -.12;
const clamp = THREE.MathUtils.clamp;
const makeRand = (seed) => () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
const noise3 = (x, y, z) => (Math.sin(x * 1.7 + y * 2.3 + z * 1.3) + Math.sin(x * 3.1 - y * 1.9 + z * 2.7) * .5 + Math.sin(x * 5.3 + y * 4.1 - z * 3.9) * .25) / 1.75;


/** Lumpy, noise-displaced sphere with spherical UVs and a darker underside baked into vertex colors. */
function blob(r, { rough = .3, sq = [1, 1, 1], seed = 0, color, detail = 2 } = {}) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = noise3(x * 2 + seed, y * 2 + seed * 1.3, z * 2 - seed) * rough + noise3(x * 5.5, y * 5.5 + seed, z * 5.5) * rough * .35;
    uv[i * 2] = Math.atan2(z, x) / TAU + .5; uv[i * 2 + 1] = Math.acos(clamp(y, -1, 1)) / Math.PI;
    const s = r * (1 + n);
    x *= s * sq[0]; y *= s * sq[1]; z *= s * sq[2];
    p.setXYZ(i, x, y, z);
    const shade = .6 + .5 * ((y / (r * sq[1])) * .5 + .5) + n * .3;
    c.copy(color).multiplyScalar(shade);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

const tint = (hex, rnd, j = .08) => new THREE.Color(hex).offsetHSL((rnd() - .5) * j, (rnd() - .5) * .1, (rnd() - .5) * .06);

/**
 * Builds groves of pines, oaks, birches and a few lemon trees plus bushes, rocks, grass, flowers and fireflies.
 * Trees get box colliders so the player slides around trunks instead of walking through them.
 */
export function buildNature(parent, { isFree, colliders, mobile = false, reduced = false, qualityTier = 'balanced' }) {
  const rnd = makeRand(77231);
  const leafTex = canvasTex(256, 256, (g, s) => {
    g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) { const v = 110 + rnd() * 145; g.fillStyle = `rgba(${v},${v},${v},.55)`; g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 2 + rnd() * 5, 1 + rnd() * 3, rnd() * 3, 0, TAU); g.fill(); }
  }, [3, 3]);
  const barkTex = canvasTex(256, 256, (g, s) => {
    g.fillStyle = '#6d4c35'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 220; i++) { g.fillStyle = rnd() < .7 ? 'rgba(28,17,10,.38)' : 'rgba(150,110,80,.25)'; g.fillRect(rnd() * s, rnd() * s, 1.5 + rnd() * 3.5, 20 + rnd() * 80); }
  }, [2, 3]);
  const birchTex = canvasTex(256, 256, (g, s) => {
    g.fillStyle = '#e8e5da'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(35,32,28,${.45 + rnd() * .4})`; g.fillRect(rnd() * s, rnd() * s, 10 + rnd() * 40, 2 + rnd() * 5); }
  }, [1, 2]);
  const mossTex = canvasTex(256, 256, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(70,106,60,.9)'); gr.addColorStop(.65, 'rgba(52,80,50,.55)'); gr.addColorStop(1, 'rgba(40,64,42,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${60 + rnd() * 50},${90 + rnd() * 50},${50 + rnd() * 30},.18)`; g.fillRect(rnd() * s, rnd() * s, 3, 3); }
  });
  mossTex.wrapS = mossTex.wrapT = THREE.ClampToEdgeWrapping;

  const leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: leafTex, bumpMap: leafTex, bumpScale: 0.35, roughness: .9, side: THREE.DoubleSide });
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: .95 });
  const birchMat = new THREE.MeshStandardMaterial({ map: birchTex, roughness: .85 });
  const fruitMat = new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: .5, emissive: 0x5a4200, emissiveIntensity: .45 });
  const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96, flatShading: true });
  const litterTex = canvasTex(256, 256, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(74,60,38,.95)'); gr.addColorStop(.7, 'rgba(58,66,38,.7)'); gr.addColorStop(1, 'rgba(46,70,42,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 700; i++) { const v = rnd(); g.fillStyle = v < .4 ? `rgba(${90 + rnd() * 50},${62 + rnd() * 30},34,.35)` : v < .7 ? `rgba(${40 + rnd() * 30},${70 + rnd() * 40},36,.3)` : `rgba(30,24,16,.3)`; g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 2 + rnd() * 4, 1 + rnd() * 2, rnd() * 3, 0, TAU); g.fill(); }
  });
  litterTex.wrapS = litterTex.wrapT = THREE.ClampToEdgeWrapping;
  const litterMat = new THREE.MeshStandardMaterial({ map: litterTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const mossMat = new THREE.MeshStandardMaterial({ map: mossTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });

  const oak = [0x4f7d3a, 0x5b8a40, 0x477236];
  const leafMaterials = {
    pine: leafMat.clone(),
    oak: leafMat.clone(),
    birch: leafMat.clone(),
    lemon: leafMat.clone(),
  };
  leafMaterials.pine.color.set(0x315f3b);
  leafMaterials.oak.color.set(0x4d843f);
  leafMaterials.birch.color.set(0x8fbf5a);
  leafMaterials.lemon.color.set(0x659b43);
  const barkOf = { pine: barkMat, oak: barkMat, birch: birchMat, lemon: barkMat };

  // Grove centers away from stations, walkways and the hub.
  const centers = [{ x: FOREST.x, z: FOREST.z, spread: FOREST.r, forest: true }];
  for (let tries = 0; tries < 900 && centers.length < 9; tries++) {
    const a = rnd() * TAU, r = 13 + rnd() * 14, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!isFree(x, z, 3) || centers.some(c => Math.hypot(c.x - x, c.z - z) < (c.forest ? FOREST.r + 6 : 9.5))) continue;
    centers.push({ x, z, spread: 3 + rnd() * 1.6 });
  }

  const group = new THREE.Group(); parent.add(group);
  const trees = [], placed = [], shadows = !mobile;
  const treeWorldPosition = new THREE.Vector3();
  let treesPlanned = 0;
  let lastWindCullTime = -Infinity;
  let windActiveTrees = [];
  const pickSpecies = () => { const v = rnd(); return v < .36 ? 'pine' : v < .6 ? 'oak' : v < .82 ? 'birch' : 'lemon'; };
  const free = (x, z, gap) => isFree(x, z, 1) && placed.every(p => Math.hypot(p.x - x, p.z - z) >= gap);

  function plantTree(kind, x, z, s, tall = false) {
    const heightRange = {
      pine: [6.7, 8.5], oak: [5.3, 7.1], birch: [6.0, 7.9], lemon: [4.8, 6.2],
    }[kind] || [5.8, 7.0];
    const radiusRange = {
      pine: [1.9, 2.55], oak: [1.75, 2.45], birch: [1.65, 2.25], lemon: [1.55, 2.15],
    }[kind] || [1.8, 2.3];
    const trunkRange = {
      pine: [0.22, 0.29], oak: [0.24, 0.34], birch: [0.17, 0.23], lemon: [0.20, 0.27],
    }[kind] || [0.22, 0.30];
    const pick = (range) => range[0] + rnd() * (range[1] - range[0]);
    const trunkRadius = pick(trunkRange);
    const options = {
      height: pick(heightRange) * (tall ? 1.08 : 1),
      canopyRadius: pick(radiusRange) * (tall ? 1.08 : 1),
      trunkRadius,
      seed: Math.floor(rnd() * 0x7fffffff),
      barkMaterial: barkOf[kind],
      leafMaterial: leafMaterials[kind],
      fruitMaterial: fruitMat,
      mobile,
      detailTier: qualityTier,
      // High-tier detail is restricted to capable devices; mobile remains conservative.
      primaryCount: mobile ? 4 : qualityTier === 'high' ? 7 : 6,
      secondaryPerPrimary: mobile ? 1 : 2,
      twigsPerSecondary: mobile ? 1 : qualityTier === 'high' ? 3 : 2,
      branchTiers: mobile ? 3 : qualityTier === 'high' ? 5 : 4,
      leafCount: mobile ? 6 : qualityTier === 'high' ? 10 : 8,
    };
    const descriptor = { kind, x, z, s, tall, trunkRadius, options };
    treesPlanned++;
    placed.push({ x, z });
    const colliderHalf = Math.max(0.28, trunkRadius * 1.55 * s);
    colliders.push({ t: 'b', x, z, hw: colliderHalf, hd: colliderHalf, rot: 0 });
    enqueueProgressiveBuild(group, () => {
      const g = createTreeForSpecies(descriptor.kind, descriptor.options);
      g.position.set(descriptor.x, GROUND, descriptor.z);
      g.rotation.y = rnd() * TAU;
      g.scale.set(descriptor.s * (descriptor.tall ? .92 : 1), descriptor.s * (descriptor.tall ? 1.1 : 1), descriptor.s * (descriptor.tall ? .92 : 1));
      g.traverse((object) => {
        if (!object.isMesh) return;
        const foliage = object.name.includes('Foliage');
        object.castShadow = shadows && !foliage;
        object.receiveShadow = !foliage;
      });
      group.add(g);
      trees.push(g);
      treeLodController.register(g);
    });
  }

  centers.forEach(c => {
    const moss = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mossMat);
    moss.rotation.x = -Math.PI / 2; moss.position.set(c.x, -.06, c.z); moss.scale.set((c.spread + 2.4) * (.9 + rnd() * .3), (c.spread + 2.4) * (.9 + rnd() * .3), 1); if (c.forest) moss.material = litterMat;
    moss.renderOrder = 1; group.add(moss);
    const want = c.forest ? 30 : 3 + Math.floor(rnd() * 3);
    for (let k = 0, made = 0; k < 160 && made < want; k++) {
      const a = rnd() * TAU, r = Math.sqrt(rnd()) * c.spread, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
      if (!free(x, z, c.forest ? 2.0 : 3.1)) continue;
      const kind = c.forest ? (rnd() < .4 ? 'pine' : rnd() < .55 ? 'oak' : 'birch') : pickSpecies();
      plantTree(kind, x, z, c.forest ? 1.15 + rnd() * .55 : .85 + rnd() * .5, c.forest);
      made++;
    }
    // bushes and rocks
    for (let n = 0, made = 0; n < 40 && made < 4; n++) {
      const a = rnd() * TAU, r = c.spread * (.4 + rnd() * .9), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
      if (!free(x, z, 1.6)) continue;
      const s = .75 + rnd() * .55;
      const g = blob(.7, { rough: .3, sq: [1.15, .78, 1.05], seed: rnd() * 9, color: tint(oak[Math.floor(rnd() * 3)], rnd, .1), detail: 1 });
      const m = new THREE.Mesh(g, leafMat); m.position.set(x, GROUND + .3 * s, z); m.scale.setScalar(s); m.rotation.y = rnd() * TAU; m.castShadow = shadows; group.add(m);
      placed.push({ x, z }); colliders.push({ t: 'c', x, z, r: .62 * s }); made++;
    }
    for (let n = 0, made = 0; n < 30 && made < 2; n++) {
      const a = rnd() * TAU, r = c.spread * (.5 + rnd() * .9), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
      if (!free(x, z, 1.8)) continue;
      const sx = .7 + rnd() * .7, sz = .7 + rnd() * .6, sh = .5 + rnd() * .4, rot = rnd() * TAU, grey = new THREE.Color().setHSL(.6, .1, .22 + rnd() * .08);
      const m = new THREE.Mesh(blob(.8, { rough: .42, seed: rnd() * 9, color: grey, detail: 1 }), rockMat);
      m.position.set(x, GROUND + .16, z); m.scale.set(sx, sh, sz); m.rotation.y = rot; m.castShadow = shadows; group.add(m);
      placed.push({ x, z }); colliders.push({ t: 'b', x, z, hw: .62 * sx, hd: .62 * sz, rot: -rot }); made++; // Three's rotation.y turns local x toward (cos, -sin), collision.js toward (cos, sin)
    }
  });

  // Grass tufts with wind, daisies and wildflowers, ferns, mushrooms, fallen logs.
  const wind = windMaterial(.24), tmp = new THREE.Object3D(), gc = new THREE.Color();
  const grassCount = mobile ? 800 : 1700, grass = new THREE.InstancedMesh(tuftGeometry(rnd, .55), wind, grassCount);
  const flowerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide });
  const flowerSets = [[0xffffff, mobile ? 40 : 90], [0xffe066, mobile ? 20 : 45], [0xff9bb0, mobile ? 20 : 45], [0x8fd0ff, mobile ? 14 : 30]].map(([c, k]) => ({ mesh: new THREE.InstancedMesh(flowerGeometry(c), flowerMat, k), max: k, n: 0 }));
  const fernMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8, side: THREE.DoubleSide });
  const fernMax = mobile ? 40 : 100, ferns = new THREE.InstancedMesh(fernGeometry(rnd), fernMat, fernMax);
  const mushMax = mobile ? 20 : 46, mush = new THREE.InstancedMesh(mushroomGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), mushMax);
  let gi = 0, fn = 0, mi = 0;
  const putAt = (mesh, i, x, y, z, s, c) => { tmp.position.set(x, y, z); tmp.rotation.set((rnd() - .5) * .2, rnd() * TAU, (rnd() - .5) * .2); tmp.scale.set(s, s * (.8 + rnd() * .5), s); tmp.updateMatrix(); mesh.setMatrixAt(i, tmp.matrix); if (c) mesh.setColorAt(i, c); };
  for (let tries = 0; tries < 22000; tries++) {
    const c = centers[Math.floor(rnd() * centers.length)]; if (!c) break;
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * (c.spread + 1.8), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
    if (!isFree(x, z, .4)) continue;
    const roll = rnd();
    if (c.forest && roll < .12 && fn < fernMax) { putAt(ferns, fn++, x, GROUND, z, .8 + rnd() * .9, gc.setHSL(.27 + rnd() * .06, .5, .14 + rnd() * .1)); continue; }
    if (c.forest && roll < .15 && mi < mushMax) { putAt(mush, mi++, x, GROUND, z, .8 + rnd() * .9); continue; }
    if (!c.forest && roll < .02 && fn < fernMax * .4) { putAt(ferns, fn++, x, GROUND, z, .7 + rnd() * .6, gc.setHSL(.27 + rnd() * .06, .5, .15 + rnd() * .1)); continue; }
    if (roll > .9) { const set = flowerSets[Math.floor(rnd() * flowerSets.length)]; if (set.n < set.max) { putAt(set.mesh, set.n++, x, GROUND, z, .8 + rnd() * .5); continue; } }
    if (gi < grassCount) { putAt(grass, gi++, x, GROUND, z, .8 + rnd() * .7, gc.setHSL(.22 + rnd() * .09, .5, .16 + rnd() * .15)); }
  }
  grass.count = gi; ferns.count = fn; mush.count = mi;
  [grass, ferns, mush, ...flowerSets.map(s => { s.mesh.count = s.n; return s.mesh; })].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.castShadow = false; group.add(m); });
  // fallen logs in the forest
  const logGeo = new THREE.CylinderGeometry(.2, .26, 3.2, 10); logGeo.rotateZ(Math.PI / 2);
  for (let k = 0, made = 0; k < 60 && made < 3; k++) {
    const a = rnd() * TAU, r = FOREST.r * (.25 + rnd() * .6), x = FOREST.x + Math.cos(a) * r, z = FOREST.z + Math.sin(a) * r;
    if (!free(x, z, 2.4)) continue;
    const rot = rnd() * Math.PI, m = new THREE.Mesh(logGeo, barkMat); m.position.set(x, GROUND + .22, z); m.rotation.y = rot; m.castShadow = shadows; m.receiveShadow = true; group.add(m);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.24, 8, 5), new THREE.MeshStandardMaterial({ color: 0x3f6a34, roughness: 1 })); cap.scale.set(7, .45, .5); cap.position.set(x, GROUND + .42, z); cap.rotation.y = rot; group.add(cap);
    placed.push({ x, z }); colliders.push({ t: 'b', x, z, hw: 1.6, hd: .26, rot: -rot, low: true }); made++;
  }
  // soft light shafts through the canopy (daytime)
  const shaftTex = canvasTex(32, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,244,200,.0)'); gr.addColorStop(.25, 'rgba(255,244,200,.55)'); gr.addColorStop(1, 'rgba(255,244,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); });
  const shaftMat = new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const shafts = [];
  for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1 + rnd() * .8, 9), shaftMat); const a = rnd() * TAU, r = rnd() * FOREST.r * .8; m.position.set(FOREST.x + Math.cos(a) * r, 4.2, FOREST.z + Math.sin(a) * r); m.rotation.set(0, rnd() * Math.PI, .32); group.add(m); shafts.push(m); }

  // Fireflies appear at night.
  const flyCount = mobile ? 40 : 90, flyPos = new Float32Array(flyCount * 3), flyBase = [];
  for (let i = 0; i < flyCount; i++) {
    const c = (i % 5 < 3 ? centers[0] : centers[i % Math.max(1, centers.length)]) || { x: 0, z: -20, spread: 3 }, a = rnd() * TAU, r = rnd() * (c.spread + 2);
    flyBase.push({ x: c.x + Math.cos(a) * r, y: .6 + rnd() * 2.4, z: c.z + Math.sin(a) * r, p: rnd() * TAU, s: .4 + rnd() * .7 });
  }
  const flyGeo = new THREE.BufferGeometry(); flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
  const flyMat = new THREE.PointsMaterial({ map: getGlowTexture(), color: 0xd9ff7a, size: .55, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const flies = new THREE.Points(flyGeo, flyMat); flies.frustumCulled = false; group.add(flies);

  function update(time, on, gust = 0, cameraPosition = null, pageHidden = false) {
    if (pageHidden) return;
    wind.userData.setTime(reduced ? 0 : time);
    shaftMat.opacity = (1 - on) * (.16 + (reduced ? 0 : Math.sin(time * .4) * .03));
    flyMat.opacity = on * .9;

    if (reduced) {
      for (const tree of trees) tree.userData.updateWind?.(time, 0, true);
      for (let i = 0; i < flyCount; i++) { const b = flyBase[i]; flyPos.set([b.x, b.y, b.z], i * 3); }
      flyGeo.attributes.position.needsUpdate = true;
      return;
    }

    // Distant trees keep their static pose; nearby trees use a 24 Hz wind rig.
    const maxWindDistance = qualityTier === 'low' ? 30 : qualityTier === 'balanced' ? 42 : 52;
    const maxWindDistanceSq = maxWindDistance * maxWindDistance;
    if (time - lastWindCullTime >= 0.25) {
      windActiveTrees = cameraPosition
        ? trees.filter((tree) => tree.getWorldPosition(treeWorldPosition).distanceToSquared(cameraPosition) <= maxWindDistanceSq)
        : trees.slice();
      lastWindCullTime = time;
    }
    for (const tree of windActiveTrees) tree.userData.updateWind?.(time, gust, false);
    if (on > .02) {
      for (let i = 0; i < flyCount; i++) {
        const b = flyBase[i];
        flyPos[i * 3] = b.x + Math.sin(time * b.s + b.p) * 1.1; flyPos[i * 3 + 1] = b.y + Math.sin(time * b.s * 1.7 + b.p) * .5; flyPos[i * 3 + 2] = b.z + Math.cos(time * b.s * .9 + b.p) * 1.1;
      }
      flyGeo.attributes.position.needsUpdate = true;
    }
  }
  group.userData.cancelProgressiveBuilds = () => cancelProgressiveBuilds(group);
  return { update, plantTree, treeCount: treesPlanned, get builtTreeCount() { return trees.length; }, get pendingTreeCount() { return group.userData.pendingBuildCount || 0; }, get lodStatus() { return getTreeLodRegistryStatus(); }, groveCount: centers.length, anchors: centers.filter(c => !c.forest), forest: FOREST };
}

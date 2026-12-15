import * as THREE from 'three';
import { fernGeometry } from '../../plants.js';
export function createFernPatch({ parent, positions = [], mobile = false, seed = 71 } = {}) {
  const group = new THREE.Group(); group.name = 'WaterfallFernPatch'; parent.add(group);
  let state = seed >>> 0; const rnd = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  const geometry = fernGeometry(rnd);
  const materials = [0x2e7041, 0x3e8b4b, 0x5a9b4d].map(color => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }));
  const points = positions.length ? positions : [[19, -27], [23, -28], [27, -19], [15, -27], [25, -17]];
  const animated = [];
  points.forEach(([x, z], i) => {
    const rig = new THREE.Group(); rig.name = `FernSwayRig_${i + 1}`;
    rig.position.set(x, 0.02, z); rig.rotation.y = rnd() * Math.PI * 2;
    const fern = new THREE.Mesh(geometry, materials[i % materials.length]); fern.name = `Fern_${i + 1}`;
    fern.scale.setScalar((mobile ? 0.72 : 0.9) + rnd() * 0.3); fern.castShadow = !mobile; rig.add(fern); group.add(rig);
    animated.push({ rig, phase: rnd() * Math.PI * 2, strength: 0.025 + rnd() * 0.018 });
  });
  group.userData.update = (time, wind = 0.35, reduced = false) => {
    animated.forEach(({ rig, phase, strength }) => {
      const force = reduced ? 0 : 0.45 + Math.min(1.5, Math.max(0, wind)) * 0.65;
      rig.rotation.z = Math.sin(time * 1.05 + phase) * strength * force;
      rig.rotation.x = Math.cos(time * 0.82 + phase * 1.3) * strength * 0.6 * force;
    });
  };
  return group;
}

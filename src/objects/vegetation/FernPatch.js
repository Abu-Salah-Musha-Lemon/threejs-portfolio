import * as THREE from 'three';
import { fernGeometry } from '../../plants.js';
export function createFernPatch({ parent, positions = [], mobile = false, seed = 71 } = {}) {
  const group = new THREE.Group(); group.name = 'WaterfallFernPatch'; parent.add(group);
  let state = seed >>> 0; const rnd = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  const geometry = fernGeometry(rnd);
  const materials = [0x2e7041, 0x3e8b4b, 0x5a9b4d].map(color => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }));
  const points = positions.length ? positions : [[19, -27], [23, -28], [27, -19], [15, -27], [25, -17]];
  points.forEach(([x, z], i) => {
    const fern = new THREE.Mesh(geometry, materials[i % materials.length]); fern.name = `Fern_${i + 1}`;
    fern.position.set(x, 0.02, z); fern.rotation.y = rnd() * Math.PI * 2; fern.scale.setScalar((mobile ? 0.72 : 0.9) + rnd() * 0.3); fern.castShadow = !mobile; group.add(fern);
  });
  return group;
}

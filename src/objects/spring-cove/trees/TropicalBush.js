import * as THREE from 'three';

export function createTropicalBush({ mobile = false, seed = 1 } = {}) {
  const group = new THREE.Group(); group.name = 'SpringTropicalBush';
  let state = seed >>> 0; const rnd = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  const geom = new THREE.IcosahedronGeometry(1, 0);
  const mats = [0x4f8b51, 0x5e9858, 0x3d7a44].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }));
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(geom, mats[i % mats.length]);
    m.position.set((rnd() - 0.5) * 0.9, 0.35 + rnd() * 0.4, (rnd() - 0.5) * 0.9);
    const s = 0.55 + rnd() * 0.35; m.scale.set(s * 1.1, s * 0.8, s); m.castShadow = !mobile; m.receiveShadow = true; group.add(m);
  }
  return group;
}

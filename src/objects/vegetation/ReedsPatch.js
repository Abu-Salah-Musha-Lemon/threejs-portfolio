import * as THREE from 'three';
export function createReedsPatch({ parent, positions = [], mobile = false, seed = 131 } = {}) {
  const group = new THREE.Group(); group.name = 'WaterfallReedsPatch'; parent.add(group);
  let state = seed >>> 0; const rnd = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  const points = positions.length ? positions : [[16, -20], [21, -17], [28, -18], [19, -30]];
  const mat = new THREE.MeshStandardMaterial({ color: 0x64864b, roughness: 1 });
  const animated = [];
  points.forEach(([x, z], pIndex) => {
    const patch = new THREE.Group(); patch.name = `ReedPatch_${pIndex + 1}`; patch.position.set(x, 0, z);
    const stems = mobile ? 5 : 9;
    for (let i = 0; i < stems; i++) {
      const height = 0.65 + rnd() * 0.9;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, height, 5), mat);
      const angle = rnd() * Math.PI * 2; stem.position.set(Math.cos(angle) * rnd() * 0.42, height / 2, Math.sin(angle) * rnd() * 0.42);
      stem.rotation.z = (rnd() - 0.5) * 0.35; stem.rotation.x = (rnd() - 0.5) * 0.35; patch.add(stem);
    }
    group.add(patch);
    animated.push({ patch, phase: rnd() * Math.PI * 2, strength: 0.035 + rnd() * 0.025 });
  });
  group.userData.update = (time, wind = 0.35, reduced = false) => {
    animated.forEach(({ patch, phase, strength }) => {
      const force = reduced ? 0 : 0.5 + Math.min(1.5, Math.max(0, wind)) * 0.72;
      patch.rotation.z = Math.sin(time * 1.2 + phase) * strength * force;
      patch.rotation.x = Math.cos(time * 0.9 + phase * 1.4) * strength * 0.72 * force;
    });
  };
  return group;
}

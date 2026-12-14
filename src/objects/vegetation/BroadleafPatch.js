import * as THREE from 'three';
export function createBroadleafPatch({ parent, positions = [], mobile = false, seed = 97 } = {}) {
  const group = new THREE.Group(); group.name = 'WaterfallBroadleafPatch'; parent.add(group);
  let state = seed >>> 0; const rnd = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  const points = positions.length ? positions : [[18, -25], [22, -27], [28, -19], [15, -29], [26, -16], [20, -18]];
  const mats = [0x3c7f45, 0x4c914a, 0x2f6e3e].map(color => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }));
  const makeLeafGeometry = (length, width) => {
    const positions = [], uvs = [], indices = [];
    const rows = 10, cols = 4;
    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      const half = Math.sin(Math.PI * t) * width * 0.5;
      for (let c = 0; c <= cols; c++) {
        const across = c / cols * 2 - 1;
        positions.push(across * half, Math.sin(t * Math.PI) * 0.11 * (1 - Math.abs(across)), t * length);
        uvs.push(c / cols, t);
      }
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c, b = a + cols + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
  };
  const animated = [];
  points.forEach(([x, z], pIndex) => {
    const patch = new THREE.Group(); patch.position.set(x, 0.03, z); patch.name = `BroadleafPatch_${pIndex + 1}`;
    const count = mobile ? 4 : 7;
    for (let i = 0; i < count; i++) {
      const length = 0.65 + rnd() * 0.55;
      const leaf = new THREE.Mesh(makeLeafGeometry(length, 0.3 + rnd() * 0.22), mats[(i + pIndex) % mats.length]);
      const angle = i / count * Math.PI * 2 + rnd() * 0.4;
      leaf.position.set(Math.cos(angle) * 0.12, 0.05 + rnd() * 0.12, Math.sin(angle) * 0.12);
      leaf.rotation.y = angle; leaf.rotation.x = -0.28 - rnd() * 0.2;
      patch.add(leaf);
    }
    group.add(patch);
    animated.push({ patch, phase: rnd() * Math.PI * 2, strength: 0.028 + rnd() * 0.02 });
  });
  group.userData.update = (time, wind = 0.35, reduced = false) => {
    animated.forEach(({ patch, phase, strength }) => {
      const force = reduced ? 0 : 0.45 + Math.min(1.5, Math.max(0, wind)) * 0.68;
      patch.rotation.z = Math.sin(time * 0.96 + phase) * strength * force;
      patch.rotation.x = Math.cos(time * 0.76 + phase * 1.2) * strength * 0.7 * force;
    });
  };
  return group;
}

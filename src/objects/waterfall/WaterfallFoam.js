import * as THREE from 'three';

export const WATERFALL_FOAM_CONFIG = Object.freeze({
  rings: [
    { inner: 1.35, outer: 2.25, opacity: 0.38, speed: 0.12, phase: 0.0 },
    { inner: 2.15, outer: 3.05, opacity: 0.27, speed: 0.085, phase: 1.8 },
    { inner: 0.52, outer: 1.42, opacity: 0.32, speed: 0.16, phase: 3.1 },
  ],
  fleckCount: 34,
});

export function createWaterfallFoam({ parent, center, mobile = false, config = WATERFALL_FOAM_CONFIG }) {
  const group = new THREE.Group(); group.name = 'WaterfallFoam'; parent.add(group);
  const rings = config.rings.map((item, index) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(item.inner, item.outer, 64),
      new THREE.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, opacity: item.opacity, depthWrite: false, side: THREE.DoubleSide }),
    );
    ring.name = `WaterfallFoamRing_${index + 1}`;
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(center.x, center.y - 0.012 + index * 0.002, center.z);
    group.add(ring);
    return { mesh: ring, config: item };
  });

  const fleckCount = mobile ? Math.ceil(config.fleckCount * 0.55) : config.fleckCount;
  const positions = new Float32Array(fleckCount * 3);
  const phases = new Float32Array(fleckCount);
  const radii = new Float32Array(fleckCount);
  for (let i = 0; i < fleckCount; i++) {
    phases[i] = (i / fleckCount) * Math.PI * 2;
    radii[i] = 0.9 + (i % 7) * 0.31;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const fleckMaterial = new THREE.PointsMaterial({ color: 0xeafaff, size: mobile ? 0.11 : 0.14, transparent: true, opacity: 0.56, depthWrite: false, blending: THREE.AdditiveBlending });
  const flecks = new THREE.Points(geometry, fleckMaterial);
  flecks.name = 'WaterfallFoamFlecks'; flecks.frustumCulled = false; group.add(flecks);

  function update(time, day = 1, reduced = false) {
    const t = reduced ? 0 : time;
    rings.forEach(({ mesh, config: item }) => {
      const pulse = 1 + Math.sin(t * 1.35 + item.phase) * 0.075;
      mesh.scale.set(pulse, pulse * (0.84 + 0.06 * Math.sin(t + item.phase)), 1);
      mesh.material.opacity = item.opacity * (0.78 + 0.22 * Math.sin(t * 1.7 + item.phase)) * (0.75 + 0.25 * day);
    });
    for (let i = 0; i < fleckCount; i++) {
      const a = phases[i] + t * (0.16 + (i % 4) * 0.035);
      const r = radii[i] + Math.sin(t * 1.6 + phases[i]) * 0.12;
      positions[i * 3] = center.x + Math.cos(a) * r * 1.2;
      positions[i * 3 + 1] = center.y + 0.012 + Math.sin(t * 2.0 + phases[i]) * 0.025;
      positions[i * 3 + 2] = center.z + Math.sin(a) * r * 0.88;
    }
    geometry.attributes.position.needsUpdate = true;
    fleckMaterial.opacity = reduced ? 0.24 : 0.42 + 0.16 * day;
  }

  const outer = rings[1].mesh;
  const inner = rings[2].mesh;
  const middle = rings[0].mesh;
  update(0, 1, false);
  return { group, outer, inner, middle, rings, flecks, update };
}

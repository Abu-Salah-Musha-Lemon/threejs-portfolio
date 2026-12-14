import * as THREE from 'three';
import { StreamSprayField } from '../../water/StreamFlow.js';
export function createWaterfallSplashParticles({ parent, origin, outward, mobile = false }) {
  const field = new StreamSprayField({ count: mobile ? 36 : 104, seed: 0x3f71, gravity: 3.8, lifeMin: 0.42, lifeMax: 0.92 });
  const positions = new Float32Array(field.count * 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0xe7f8ff, size: mobile ? 0.15 : 0.19, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const points = new THREE.Points(geometry, material); points.name = 'WaterfallSplashParticles'; points.frustumCulled = false; parent.add(points);
  function update(delta, day, reduced = false) {
    const particles = field.update(reduced ? 0 : delta, origin, outward);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]; positions[i * 3] = p.x; positions[i * 3 + 1] = p.y; positions[i * 3 + 2] = p.z;
    }
    geometry.attributes.position.needsUpdate = true;
    material.opacity = reduced ? 0.24 : 0.58 + 0.18 * day;
  }
  update(0, 1, false);
  return { points, field, update };
}

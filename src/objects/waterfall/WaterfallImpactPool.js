import * as THREE from 'three';
import { makeWaterMaterial } from '../../water.js';

export const IMPACT_POOL_CONFIG = Object.freeze({ radiusX: 4.25, radiusZ: 3.25, surfaceY: -4.065 });
export function createWaterfallImpactPool({ parent, center, config = IMPACT_POOL_CONFIG }) {
  const material = makeWaterMaterial(false);
  material.uniforms.uFlowSpeed.value = 0.48;
  material.uniforms.uFlowDirection.value.set(0.18, -1).normalize();
  material.uniforms.uFlowStrength.value = 0.95;
  material.uniforms.uClarity.value = 0.46;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 64), material);
  pool.name = 'WaterfallImpactPool';
  pool.rotation.x = -Math.PI / 2;
  pool.scale.set(config.radiusX, config.radiusZ, 1);
  pool.position.copy(center); pool.position.y = config.surfaceY;
  pool.renderOrder = 3; parent.add(pool);
  return { mesh: pool, material, surfaceY: config.surfaceY };
}

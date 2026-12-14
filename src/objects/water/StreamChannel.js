import * as THREE from 'three';
import { makeWaterMaterial } from '../../water.js';
import { createRibbonGeometry } from '../shared/waterGeometry.js';

export const STREAM_CHANNEL_CONFIG = Object.freeze({ flowSpeed: 0.82, flowStrength: 1.35, clarity: 0.78, widthScale: 1.0, surfaceY: -0.03 });
export function createStreamChannel({ parent, samples, width, config = STREAM_CHANNEL_CONFIG }) {
  const material = makeWaterMaterial(false);
  material.uniforms.uFlowSpeed.value = config.flowSpeed;
  material.uniforms.uFlowDirection.value.set(0, -1);
  material.uniforms.uFlowStrength.value = config.flowStrength;
  material.uniforms.uClarity.value = config.clarity;
  const geometry = createRibbonGeometry(samples, t => width * config.widthScale * (0.88 + 0.12 * Math.min(1, t * 4)), config.surfaceY, 0.35);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'StreamChannelSurface'; mesh.renderOrder = 3; parent.add(mesh);
  return { mesh, material };
}

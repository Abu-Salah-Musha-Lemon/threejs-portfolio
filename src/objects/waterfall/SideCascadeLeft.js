import * as THREE from 'three';
import { createNaturalFallStripGeometry } from '../shared/waterGeometry.js';

export const SIDE_CASCADE_LEFT_CONFIG = Object.freeze({ offset: -2.65, width: 0.92, drop: 3.8, push: 3.25, rows: 40, columns: 7, sway: 0.11, phase: 1.2 });

export function createSideCascadeLeft({ parent, lip, outward, side, material, config = SIDE_CASCADE_LEFT_CONFIG }) {
  const start = lip.clone().addScaledVector(side, config.offset);
  const geometry = createNaturalFallStripGeometry(start, outward, -0.02, -config.drop, config.width, config.push, config.rows, config.columns, {
    sway: config.sway, widthVariation: 0.075, depthRipple: 0.035, phase: config.phase, uvRepeat: 1.75,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'SideCascadeLeft'; mesh.renderOrder = 4; parent.add(mesh); return mesh;
}

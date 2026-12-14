import * as THREE from 'three';
import { createNaturalFallStripGeometry } from '../shared/waterGeometry.js';

export const SIDE_CASCADE_RIGHT_CONFIG = Object.freeze({ offset: 2.65, width: 0.92, drop: 3.55, push: 3.15, rows: 40, columns: 7, sway: 0.13, phase: 2.35 });

export function createSideCascadeRight({ parent, lip, outward, side, material, config = SIDE_CASCADE_RIGHT_CONFIG }) {
  const start = lip.clone().addScaledVector(side, config.offset);
  const geometry = createNaturalFallStripGeometry(start, outward, -0.02, -config.drop, config.width, config.push, config.rows, config.columns, {
    sway: config.sway, widthVariation: 0.07, depthRipple: 0.04, phase: config.phase, uvRepeat: 1.8,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'SideCascadeRight'; mesh.renderOrder = 4; parent.add(mesh); return mesh;
}

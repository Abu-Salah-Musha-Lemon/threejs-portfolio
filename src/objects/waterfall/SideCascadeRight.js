import * as THREE from 'three';
import { createFallStripGeometry } from '../shared/waterGeometry.js';
export const SIDE_CASCADE_RIGHT_CONFIG = Object.freeze({ offset: 2.65, width: 0.92, drop: 3.55, push: 3.15, rows: 28 });
export function createSideCascadeRight({ parent, lip, outward, side, material, config = SIDE_CASCADE_RIGHT_CONFIG }) {
  const start = lip.clone().addScaledVector(side, config.offset);
  const mesh = new THREE.Mesh(createFallStripGeometry(start, outward, -0.02, -config.drop, config.width, config.push, config.rows), material);
  mesh.name = 'SideCascadeRight'; mesh.renderOrder = 4; parent.add(mesh); return mesh;
}

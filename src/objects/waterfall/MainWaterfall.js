import * as THREE from 'three';
import { createFallStripGeometry } from '../shared/waterGeometry.js';

export const MAIN_WATERFALL_CONFIG = Object.freeze({ width: 4.8, drop: 4.65, push: 3.8, rows: 36 });

export function createMainWaterfall({ parent, lip, outward, material, config = MAIN_WATERFALL_CONFIG }) {
  const mesh = new THREE.Mesh(
    createFallStripGeometry(lip, outward, -0.015, -config.drop, config.width, config.push, config.rows),
    material,
  );
  mesh.name = 'MainWaterfallCurtain';
  mesh.renderOrder = 4;
  parent.add(mesh);
  return mesh;
}

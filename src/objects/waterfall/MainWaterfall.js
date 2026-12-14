import * as THREE from 'three';
import { createNaturalFallStripGeometry } from '../shared/waterGeometry.js';

export const MAIN_WATERFALL_CONFIG = Object.freeze({
  width: 4.8,
  drop: 4.65,
  push: 3.8,
  rows: 48,
  columns: 16,
  sway: 0.18,
  widthVariation: 0.065,
  depthRipple: 0.05,
  phase: 0.35,
});

export function createMainWaterfall({ parent, lip, outward, material, config = MAIN_WATERFALL_CONFIG }) {
  const geometry = createNaturalFallStripGeometry(
    lip, outward, -0.015, -config.drop, config.width, config.push,
    config.rows, config.columns,
    { sway: config.sway, widthVariation: config.widthVariation, depthRipple: config.depthRipple, phase: config.phase, uvRepeat: 1.9 },
  );
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'MainWaterfallCurtain';
  mesh.renderOrder = 4;
  parent.add(mesh);
  return mesh;
}

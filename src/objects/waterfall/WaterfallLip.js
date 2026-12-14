import * as THREE from 'three';
export const WATERFALL_LIP_CONFIG = Object.freeze({ rimOffset: 0.92 });
export function createWaterfallLip(streamEnd, config = WATERFALL_LIP_CONFIG) {
  const outward = new THREE.Vector3(streamEnd.x, 0, streamEnd.z).normalize();
  const position = new THREE.Vector3(
    streamEnd.x + outward.x * config.rimOffset,
    0,
    streamEnd.z + outward.z * config.rimOffset,
  );
  return { position, outward, side: new THREE.Vector3(-outward.z, 0, outward.x) };
}

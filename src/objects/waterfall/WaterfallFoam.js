import * as THREE from 'three';
export function createWaterfallFoam({ parent, center }) {
  const group = new THREE.Group(); group.name = 'WaterfallFoam'; parent.add(group);
  const makeRing = (inner, outer, opacity, yOffset) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 56), new THREE.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(center.x, center.y + yOffset, center.z); group.add(ring); return ring;
  };
  return { group, outer: makeRing(1.55, 3.45, 0.48, -0.012), inner: makeRing(0.55, 1.8, 0.34, -0.004) };
}

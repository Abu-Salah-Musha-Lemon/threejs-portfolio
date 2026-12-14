import * as THREE from 'three';
import { SPRING_COVE_FOLIAGE_LAYOUT } from '../SpringCoveConfig.js';

export function createSpringVines({ parent, lip, outward, side, mobile = false } = {}) {
  const group = new THREE.Group(); group.name = 'SpringVines'; parent.add(group);
  const curveMaterial = new THREE.MeshStandardMaterial({ color: 0x3f5d2e, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x6fa24c, roughness: 1, flatShading: true });
  SPRING_COVE_FOLIAGE_LAYOUT.vines.forEach((item, index) => {
    const top = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(top.x, 3.1, top.z),
      new THREE.Vector3(top.x + Math.sin(index) * 0.12, 2.25, top.z + Math.cos(index) * 0.18),
      new THREE.Vector3(top.x + Math.sin(index) * 0.18, 1.5, top.z),
      new THREE.Vector3(top.x, Math.max(0.8, 3.1 - item.length), top.z + Math.cos(index) * 0.12),
    ]);
    const vine = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.03, 5, false), curveMaterial);
    vine.castShadow = !mobile; vine.receiveShadow = true; group.add(vine);
    for (let i = 0; i < 3; i++) {
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1 + i * 0.02, 0), leafMat);
      const p = curve.getPoint((i + 1) / 4);
      leaf.position.copy(p); leaf.scale.set(1.35, 0.75, 1.0); group.add(leaf);
    }
  });
  return group;
}

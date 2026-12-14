import * as THREE from 'three';
import { createLeafGeometry } from '../../vegetation/LeafGeometry.js';
import { SPRING_COVE_FOLIAGE_LAYOUT } from '../SpringCoveConfig.js';

export function createSpringVines({ parent, lip, outward, side, mobile = false } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringVines';
  parent.add(group);
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x3f5d2e, roughness: 1 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x4f8a43, roughness: 0.9, side: THREE.DoubleSide });
  const leafGeometry = createLeafGeometry();
  const animated = [];

  SPRING_COVE_FOLIAGE_LAYOUT.vines.forEach((item, index) => {
    const top = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const rig = new THREE.Group();
    rig.name = `VineSwayRig_${index + 1}`;
    rig.position.set(top.x, 0, top.z);
    group.add(rig);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 3.1, 0),
      new THREE.Vector3(Math.sin(index) * 0.12, 2.25, Math.cos(index) * 0.18),
      new THREE.Vector3(Math.sin(index) * 0.18, 1.5, 0),
      new THREE.Vector3(0, Math.max(0.8, 3.1 - item.length), Math.cos(index) * 0.12),
    ]);
    const vine = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.03, 5, false), stemMaterial);
    vine.name = `HangingVine_${index + 1}`;
    vine.castShadow = !mobile;
    vine.receiveShadow = true;
    rig.add(vine);

    const leafCount = mobile ? 2 : 4;
    for (let i = 0; i < leafCount; i++) {
      const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
      const t = (i + 1) / (leafCount + 1);
      leaf.name = `VineLeaf_${index + 1}_${i + 1}`;
      leaf.position.copy(curve.getPoint(t));
      leaf.rotation.set(-0.25 + i * 0.08, index * 0.7 + i * 0.6, (i % 2 ? -1 : 1) * 0.48);
      leaf.scale.set(0.12 + i * 0.012, 0.30 + i * 0.02, 1);
      rig.add(leaf);
    }
    animated.push({ rig, phase: index * 1.37 });
  });

  group.userData.update = (time, wind = 0.35, reduced = false) => {
    animated.forEach(({ rig, phase }) => {
      if (reduced) { rig.rotation.set(0, 0, 0); return; }
      const force = 0.45 + Math.min(1.5, Math.max(0, wind)) * 0.65;
      rig.rotation.z = Math.sin(time * 0.78 + phase) * 0.018 * force;
      rig.rotation.x = Math.cos(time * 0.62 + phase * 1.2) * 0.012 * force;
    });
  };
  return group;
}

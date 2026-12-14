import * as THREE from 'three';
import { createLeafGeometry } from './LeafGeometry.js';

export function createWaterfallVines({ parent, lip, outward, side, mobile = false } = {}) {
  const group = new THREE.Group();
  group.name = 'WaterfallCliffVines';
  parent.add(group);
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x315c35, roughness: 1 });
  const leafGeometry = createLeafGeometry();
  const leafMaterials = [0x397c43, 0x4d914d, 0x679f52].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, side: THREE.DoubleSide }));
  const vineCount = mobile ? 4 : 7;
  const animated = [];

  for (let i = 0; i < vineCount; i++) {
    const sign = i % 2 === 0 ? -1 : 1;
    const lateral = sign * (4.4 + (i % 3) * 0.72);
    const depth = 0.25 + (i % 2) * 0.45;
    const anchor = lip.clone().addScaledVector(outward, -depth).addScaledVector(side, lateral);
    const rig = new THREE.Group();
    rig.name = `WaterfallVineSwayRig_${i + 1}`;
    rig.position.set(anchor.x, 0, anchor.z);
    group.add(rig);

    const points = [
      new THREE.Vector3(0, 0.45, 0),
      new THREE.Vector3(side.x * sign * 0.18, -0.65, side.z * sign * 0.18),
      new THREE.Vector3(outward.x * 0.25, -1.75, outward.z * 0.25),
      new THREE.Vector3(outward.x * 0.5 + side.x * sign * 0.28, -2.65, outward.z * 0.5 + side.z * sign * 0.28),
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.035, 5, false), stemMaterial);
    stem.name = `WaterfallVineStem_${i + 1}`;
    stem.castShadow = !mobile;
    rig.add(stem);

    const leafCount = mobile ? 3 : 5;
    for (let j = 0; j < leafCount; j++) {
      const t = 0.2 + (j / Math.max(1, leafCount - 1)) * 0.68;
      const p = curve.getPoint(t);
      const leaf = new THREE.Mesh(leafGeometry, leafMaterials[(i + j) % leafMaterials.length]);
      leaf.name = `WaterfallVineLeaf_${i + 1}_${j + 1}`;
      leaf.position.copy(p);
      leaf.position.x += side.x * sign * 0.18;
      leaf.position.z += side.z * sign * 0.18;
      leaf.scale.set(0.16 + (j % 2) * 0.025, 0.42 + (j % 2) * 0.06, 1);
      leaf.rotation.set(-0.18, sign * (0.55 + j * 0.2), sign * 0.42);
      rig.add(leaf);
    }
    animated.push({ rig, phase: i * 1.41 });
  }

  group.userData.update = (time, wind = 0.35, reduced = false) => {
    animated.forEach(({ rig, phase }) => {
      if (reduced) { rig.rotation.set(0, 0, 0); return; }
      const force = 0.42 + Math.min(1.5, Math.max(0, wind)) * 0.7;
      rig.rotation.z = Math.sin(time * 0.82 + phase) * 0.016 * force;
      rig.rotation.x = Math.cos(time * 0.64 + phase * 1.3) * 0.011 * force;
    });
  };
  return group;
}

import * as THREE from 'three';

export function createWaterfallVines({ parent, lip, outward, side, mobile = false } = {}) {
  const group = new THREE.Group();
  group.name = 'WaterfallCliffVines';
  parent.add(group);

  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x315c35, roughness: 1 });
  const leafMaterials = [0x397c43, 0x4d914d, 0x679f52].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }));
  const vineCount = mobile ? 4 : 7;
  for (let i = 0; i < vineCount; i++) {
    const sign = i % 2 === 0 ? -1 : 1;
    const lateral = sign * (4.4 + (i % 3) * 0.72);
    const depth = 0.25 + (i % 2) * 0.45;
    const anchor = lip.clone().addScaledVector(outward, -depth).addScaledVector(side, lateral);
    const points = [
      new THREE.Vector3(anchor.x, 0.45, anchor.z),
      new THREE.Vector3(anchor.x + side.x * sign * 0.18, -0.65, anchor.z + side.z * sign * 0.18),
      new THREE.Vector3(anchor.x + outward.x * 0.25, -1.75, anchor.z + outward.z * 0.25),
      new THREE.Vector3(anchor.x + outward.x * 0.5 + side.x * sign * 0.28, -2.65, anchor.z + outward.z * 0.5 + side.z * sign * 0.28),
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.035, 5, false), stemMaterial);
    stem.name = `WaterfallVine_${i + 1}`;
    group.add(stem);

    const leafCount = mobile ? 3 : 5;
    for (let j = 0; j < leafCount; j++) {
      const t = 0.2 + (j / Math.max(1, leafCount - 1)) * 0.68;
      const p = curve.getPoint(t);
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + (j % 2) * 0.06, 0), leafMaterials[(i + j) % leafMaterials.length]);
      leaf.name = `WaterfallVineLeaf_${i + 1}_${j + 1}`;
      leaf.position.copy(p);
      leaf.position.x += side.x * sign * 0.18;
      leaf.position.z += side.z * sign * 0.18;
      leaf.scale.set(1.35, 0.35, 0.72);
      leaf.rotation.y = sign * (0.55 + j * 0.2);
      group.add(leaf);
    }
  }
  return group;
}

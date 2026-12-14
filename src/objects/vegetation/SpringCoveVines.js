import * as THREE from 'three';
import { springCovePoint, SPRING_COVE_VINE_LAYOUT } from '../shared/SpringWaterfallLayout.js';
export { SPRING_COVE_VINE_LAYOUT };

export function createSpringCoveVines({ parent, springLip, direction, side, mobile = false, layout = SPRING_COVE_VINE_LAYOUT } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringWaterfallCoveVines';
  parent.add(group);

  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x315d37, roughness: 1 });
  const leafMaterials = [0x347641, 0x4c914b, 0x679f52].map((color) =>
    new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }),
  );
  const visible = mobile ? layout.filter((_, index) => index % 2 === 0) : layout;

  visible.forEach((item, index) => {
    const anchor = springCovePoint(springLip, direction, side, item.depth, item.lateral);
    const sign = item.lateral >= 0 ? 1 : -1;
    const points = [
      new THREE.Vector3(anchor.x, 2.9, anchor.z),
      new THREE.Vector3(anchor.x + side.x * sign * 0.14, 2.1, anchor.z + side.z * sign * 0.14),
      new THREE.Vector3(anchor.x + direction.x * 0.22, 1.15, anchor.z + direction.z * 0.22),
      new THREE.Vector3(anchor.x + direction.x * 0.38 + side.x * sign * 0.18, 2.9 - item.drop, anchor.z + direction.z * 0.38 + side.z * sign * 0.18),
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.032, 5, false), stemMaterial);
    stem.name = `SpringCoveVine_${index + 1}`;
    group.add(stem);

    const leafCount = mobile ? 2 : 4;
    for (let leafIndex = 0; leafIndex < leafCount; leafIndex++) {
      const t = 0.22 + leafIndex / Math.max(1, leafCount - 1) * 0.68;
      const point = curve.getPoint(t);
      const leaf = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.20 + (leafIndex % 2) * 0.07, 0),
        leafMaterials[(index + leafIndex) % leafMaterials.length],
      );
      leaf.name = `SpringCoveVineLeaf_${index + 1}_${leafIndex + 1}`;
      leaf.position.copy(point);
      leaf.position.addScaledVector(side, sign * 0.16);
      leaf.scale.set(1.45, 0.32, 0.74);
      leaf.rotation.y = sign * (0.5 + leafIndex * 0.23);
      group.add(leaf);
    }
  });

  return group;
}

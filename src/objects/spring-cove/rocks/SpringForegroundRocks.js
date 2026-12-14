import * as THREE from 'three';

export function createSpringForegroundRocks({ parent, lip, outward, side, mobile = false } = {}) {
  const group = new THREE.Group(); group.name = 'SpringForegroundRocks'; parent.add(group);
  const mat = new THREE.MeshStandardMaterial({ color: 0x7a868f, roughness: 0.98, flatShading: true });
  const layout = [
    { depth: 0.0, lateral: -2.6, y: 0.16, r: 0.28 },
    { depth: 0.5, lateral: -3.5, y: 0.12, r: 0.22 },
    { depth: 0.0, lateral: 2.6, y: 0.16, r: 0.28 },
    { depth: 0.5, lateral: 3.5, y: 0.12, r: 0.22 },
  ];
  layout.forEach((item, idx) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(item.r, 0), mat);
    rock.position.set(p.x, item.y, p.z); rock.scale.setScalar(1.0 + idx * 0.12); rock.castShadow = !mobile; rock.receiveShadow = true; group.add(rock);
  });
  return group;
}

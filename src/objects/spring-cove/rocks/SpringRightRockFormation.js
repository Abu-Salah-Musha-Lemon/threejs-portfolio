import * as THREE from 'three';

export function createSpringRightRockFormation({ parent, lip, outward, side, colliders = [], mobile = false } = {}) {
  const group = new THREE.Group(); group.name = 'SpringRightRockFormation'; parent.add(group);
  const mat = new THREE.MeshStandardMaterial({ color: 0x6d7880, roughness: 1, flatShading: true });
  const layout = [
    { depth: 0.9, lateral: 2.9, y: 0.55, r: 0.62, s: [1.3, 0.95, 1.1] },
    { depth: 1.9, lateral: 3.9, y: 0.9, r: 0.9, s: [1.6, 1.1, 1.2] },
    { depth: 2.9, lateral: 5.2, y: 1.25, r: 1.1, s: [1.8, 1.2, 1.35] },
  ];
  layout.forEach((item, i) => {
    const p = lip.clone().addScaledVector(outward, -item.depth).addScaledVector(side, item.lateral);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(item.r, 0), mat);
    rock.position.set(p.x, item.y, p.z); rock.scale.set(...item.s); rock.rotation.y = i * 0.6 + 0.2; rock.castShadow = !mobile; rock.receiveShadow = true; group.add(rock);
    colliders.push({ t: 'c', x: p.x, z: p.z, r: item.r * 0.7 });
  });
  return group;
}

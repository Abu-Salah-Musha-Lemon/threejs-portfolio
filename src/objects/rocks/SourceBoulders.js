import * as THREE from 'three';

export const SOURCE_BOULDER_LAYOUT = Object.freeze([
  [2.0, -1.9, 0.65, 0.72],
  [2.0, 1.9, 0.65, 0.72],
  [2.8, -1.35, 0.45, 0.5],
  [2.8, 1.35, 0.45, 0.5],
]);

export function createSourceBoulders({ springLip, direction, colliderCenter = springLip, colliders = [], mobile = false, random = Math.random, layout = SOURCE_BOULDER_LAYOUT } = {}) {
  const group = new THREE.Group();
  group.name = 'SourceBoulders';
  const side = new THREE.Vector3(-direction.z, 0, direction.x);
  const material = new THREE.MeshStandardMaterial({ color: 0x596873, roughness: 0.96, flatShading: true });
  for (const [index, item] of layout.entries()) {
    const [along, lateral, radius, height] = item;
    const center = springLip.clone().addScaledVector(direction, along).addScaledVector(side, lateral);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 1), material);
    rock.name = `SourceBoulder_${index + 1}`;
    rock.position.set(center.x, height * 0.55 - 0.18, center.z);
    rock.scale.set(index % 2 ? 1.0 : 1.1, 0.8, index % 2 ? 1.05 : 1.0);
    rock.rotation.set(random() * 0.22, random() * Math.PI * 2, random() * 0.18);
    rock.castShadow = !mobile;
    rock.receiveShadow = true;
    group.add(rock);
  }
  colliders.push(
    { t: 'c', x: colliderCenter.x + side.x * 1.6, z: colliderCenter.z + side.z * 1.6, r: 0.92 },
    { t: 'c', x: colliderCenter.x - side.x * 1.6, z: colliderCenter.z - side.z * 1.6, r: 0.92 },
  );
  return group;
}

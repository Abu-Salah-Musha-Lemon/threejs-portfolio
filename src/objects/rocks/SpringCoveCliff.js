import * as THREE from 'three';
import { SPRING_COVE_ROCK_LAYOUT, resolveSpringCoveLayout } from '../shared/SpringWaterfallLayout.js';

export { SPRING_COVE_ROCK_LAYOUT };

export function createSpringCoveCliff({
  parent,
  springLip,
  direction,
  side,
  colliders = [],
  mobile = false,
  layout = SPRING_COVE_ROCK_LAYOUT,
} = {}) {
  const group = new THREE.Group();
  group.name = 'SpringWaterfallCoveCliff';
  parent.add(group);

  const rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x59666b,
    roughness: 0.97,
    flatShading: true,
  });
  const upperRockMaterial = new THREE.MeshStandardMaterial({
    color: 0x68777a,
    roughness: 0.98,
    flatShading: true,
  });
  const mossMaterials = [0x365f38, 0x477b43, 0x56884a].map((color) =>
    new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }),
  );

  const resolved = resolveSpringCoveLayout(springLip, direction, side, layout);
  const visible = mobile ? resolved.filter((_, index) => index % 2 === 0) : resolved;

  visible.forEach((item, index) => {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(item.radius, 1),
      index % 3 === 0 ? upperRockMaterial : rockMaterial,
    );
    rock.name = `SpringCoveCliffRock_${index + 1}`;
    rock.position.set(item.x, item.y, item.z);
    rock.scale.set(...item.scale);
    rock.rotation.set(item.seed * 0.17, item.seed * 2.1, item.seed * 0.13);
    rock.castShadow = !mobile;
    rock.receiveShadow = true;
    group.add(rock);

    // Small moss caps are separate meshes attached to selected rock shoulders.
    if (index % 2 === 1 || index === 0) {
      const moss = new THREE.Mesh(
        new THREE.IcosahedronGeometry(item.radius * 0.42, 1),
        mossMaterials[index % mossMaterials.length],
      );
      moss.name = `SpringCoveRockMoss_${index + 1}`;
      moss.position.set(
        item.x + side.x * 0.18,
        item.y + item.radius * item.scale[1] * 0.78,
        item.z + side.z * 0.18,
      );
      moss.scale.set(1.65, 0.28, 1.22);
      moss.rotation.y = item.seed * 1.4;
      moss.castShadow = !mobile;
      group.add(moss);
    }

    if (item.blocksPlayer) {
      colliders.push({
        t: 'c',
        x: item.x,
        z: item.z,
        r: item.radius * Math.max(item.scale[0], item.scale[2]) * 0.62,
      });
    }
  });

  return group;
}

import * as THREE from 'three';

export const WATERFALL_CLIFF_WALL_LAYOUT = Object.freeze([
  { lateral: -5.8, depth: 0.2, y: 0.35, radius: 2.35, scale: [1.30, 1.12, 1.28], seed: 0.12 },
  { lateral: -5.8, depth: -0.1, y: -2.05, radius: 2.15, scale: [1.36, 1.34, 1.18], seed: 0.38 },
  { lateral: -5.8, depth: 0.6, y: -3.72, radius: 1.72, scale: [1.42, 1.18, 1.26], seed: 0.62 },
  { lateral: 5.8, depth: 0.2, y: 0.35, radius: 2.35, scale: [1.30, 1.12, 1.28], seed: 0.82 },
  { lateral: 5.8, depth: -0.1, y: -2.05, radius: 2.15, scale: [1.36, 1.34, 1.18], seed: 1.08 },
  { lateral: 5.8, depth: 0.6, y: -3.72, radius: 1.72, scale: [1.42, 1.18, 1.26], seed: 1.32 },
]);

export function createWaterfallCliffWall({ parent, lip, outward, side, colliders = [], mobile = false, layout = WATERFALL_CLIFF_WALL_LAYOUT } = {}) {
  const group = new THREE.Group();
  group.name = 'WaterfallCliffWall';
  parent.add(group);

  const rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x58666a,
    roughness: 0.98,
    flatShading: true,
  });
  const mossMaterial = new THREE.MeshStandardMaterial({
    color: 0x477b43,
    roughness: 1,
    flatShading: true,
  });

  layout.forEach((item, index) => {
    const position = lip.clone()
      .addScaledVector(outward, -item.depth)
      .addScaledVector(side, item.lateral);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(item.radius, 1), rockMaterial);
    rock.name = `WaterfallCliffRock_${index + 1}`;
    rock.position.set(position.x, item.y, position.z);
    rock.scale.set(...item.scale);
    rock.rotation.set(item.seed * 0.19, item.seed * 1.7, item.seed * 0.11);
    rock.castShadow = !mobile;
    rock.receiveShadow = true;
    group.add(rock);

    // Moss caps sit on the upper rocks and visually blend the cliff into the forest.
    if (index % 3 === 0) {
      const moss = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 1), mossMaterial);
      moss.name = `CliffMossCap_${index + 1}`;
      moss.position.set(position.x + side.x * 0.12, item.y + item.radius * 0.82, position.z + side.z * 0.12);
      moss.scale.set(1.65, 0.28, 1.18);
      moss.rotation.y = item.seed;
      group.add(moss);
    }

    if (index === 0 || index === 3) {
      colliders.push({ t: 'c', x: position.x, z: position.z, r: item.radius * 0.92 });
    }
  });

  return group;
}

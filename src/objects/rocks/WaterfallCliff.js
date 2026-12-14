import * as THREE from 'three';
export const WATERFALL_CLIFF_CONFIG = Object.freeze({ shoulderOffset: 4.1, inwardOffset: 2.0, radius: 1.55, heightScale: 1.12 });
export function createWaterfallCliff({ parent, lip, outward, side, colliders = [], mobile = false, config = WATERFALL_CLIFF_CONFIG }) {
  const group = new THREE.Group(); group.name = 'WaterfallCliff'; parent.add(group);
  const material = new THREE.MeshStandardMaterial({ color: 0x53616a, roughness: 0.98, flatShading: true });
  for (const sign of [-1, 1]) {
    const p = lip.clone().addScaledVector(outward, -config.inwardOffset).addScaledVector(side, sign * config.shoulderOffset);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(config.radius, 1), material);
    rock.name = sign < 0 ? 'LeftCliffShoulder' : 'RightCliffShoulder';
    rock.position.set(p.x, -0.06, p.z);
    rock.scale.set(1.35, config.heightScale, 1.0);
    rock.rotation.set(0.12 * sign, 0.55 * sign, 0.08);
    rock.castShadow = !mobile; rock.receiveShadow = true; group.add(rock);
    colliders.push({ t: 'c', x: p.x, z: p.z, r: config.radius * 0.82 });
    const cap = new THREE.Mesh(new THREE.DodecahedronGeometry(config.radius * 0.58, 0), material);
    cap.name = 'CliffShoulderCap'; cap.position.set(p.x + side.x * sign * 0.45, 0.48, p.z + side.z * sign * 0.45);
    cap.scale.set(1.2, 0.72, 1.05); cap.rotation.y = sign * 0.8; cap.castShadow = !mobile; group.add(cap);
  }
  return group;
}

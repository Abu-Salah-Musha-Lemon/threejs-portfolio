import * as THREE from 'three';

export const SPRING_SOURCE_CLIFF_LAYOUT = Object.freeze([
  // Outer framing stones sit beyond the falling sheet but remain on the island.
  { along: 2.5, lateral: -2.2, y: 0.78, radius: 0.55, scale: [1.1, 1.0, 1.2] },
  { along: 2.5, lateral: 2.2, y: 0.78, radius: 0.55, scale: [1.1, 1.0, 1.2] },
  // Smaller upper stones create a layered rocky rim without closing the water path.
  { along: 1.9, lateral: -1.65, y: 1.42, radius: 0.4, scale: [1.1, 1.2, 1.0] },
  { along: 1.9, lateral: 1.65, y: 1.42, radius: 0.4, scale: [1.1, 1.2, 1.0] },
  // A cap stone sits behind the source lip, above the curtain rather than in front of it.
  { along: -1.2, lateral: 0.0, y: 2.15, radius: 0.85, scale: [1.7, 0.95, 1.0] },
  { along: 3.0, lateral: -2.2, y: 0.35, radius: 0.48, scale: [1.15, 0.85, 1.0] },
  { along: 3.0, lateral: 2.2, y: 0.35, radius: 0.48, scale: [1.15, 0.85, 1.0] },
]);

export function createSpringSourceCliff({ springLip, direction, colliders = [], mobile = false, random = Math.random, layout = SPRING_SOURCE_CLIFF_LAYOUT } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringSourceCliff';
  // Return the group to the caller; WaterfallSource owns scene attachment via group.add().

  const side = new THREE.Vector3(-direction.z, 0, direction.x);
  const material = new THREE.MeshStandardMaterial({ color: 0x68757d, roughness: 0.98, flatShading: true });

  for (const [index, item] of layout.entries()) {
    const center = springLip.clone().addScaledVector(direction, item.along).addScaledVector(side, item.lateral);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(item.radius, 0), material);
    rock.name = `SpringCliffRock_${index + 1}`;
    rock.position.set(center.x, item.y, center.z);
    rock.scale.set(...item.scale);
    rock.rotation.set(random() * 0.18, random() * Math.PI * 2, random() * 0.16);
    rock.castShadow = !mobile;
    rock.receiveShadow = true;
    group.add(rock);
  }

  for (const lateral of [-2.2, 2.2]) {
    const center = springLip.clone().addScaledVector(direction, 2.5).addScaledVector(side, lateral);
    colliders.push({ t: 'c', x: center.x, z: center.z, r: 0.72 });
  }

  return group;
}

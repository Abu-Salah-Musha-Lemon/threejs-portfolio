import * as THREE from 'three';

export const TROPICAL_TREE_DEFAULTS = Object.freeze({ height: 7.4, canopyRadius: 2.65, trunkRadius: 0.26, canopyLayers: 12 });

/**
 * Reusable tropical tree with a softer, more leaf-like canopy.
 *
 * Earlier versions used icosahedrons for every canopy cluster, which made the
 * leaves read like rocks. This version keeps the editable modular structure but
 * switches to rounded canopy blobs, layered fringe foliage and a broader crown
 * so the silhouettes feel organic while still matching the stylized low-poly world.
 */
export function createTropicalCanopyTree({
  height = TROPICAL_TREE_DEFAULTS.height,
  canopyRadius = TROPICAL_TREE_DEFAULTS.canopyRadius,
  trunkRadius = TROPICAL_TREE_DEFAULTS.trunkRadius,
  canopyLayers = TROPICAL_TREE_DEFAULTS.canopyLayers,
  seed = 1,
  mobile = false,
} = {}) {
  const group = new THREE.Group();
  group.name = 'TropicalCanopyTree';

  let state = seed >>> 0;
  const random = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);

  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x68482f, roughness: 1 });
  const trunkGeometry = new THREE.CylinderGeometry(trunkRadius * 0.62, trunkRadius, height * 0.64, 10);
  const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
  trunk.name = 'TreeTrunk';
  trunk.position.y = height * 0.32;
  trunk.castShadow = !mobile;
  trunk.receiveShadow = true;
  group.add(trunk);

  for (let i = 0; i < 4; i++) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, height * (0.18 + i * 0.01), 6), trunkMaterial);
    const angle = i / 4 * Math.PI * 2 + random() * 0.55;
    branch.position.set(Math.cos(angle) * canopyRadius * 0.24, height * (0.44 + i * 0.035), Math.sin(angle) * canopyRadius * 0.24);
    branch.rotation.z = Math.cos(angle) * -0.72;
    branch.rotation.x = Math.sin(angle) * 0.68;
    branch.castShadow = !mobile;
    group.add(branch);
  }

  const greens = [0x2d6a3f, 0x347844, 0x418650, 0x4d955b, 0x245d36, 0x5ca566];
  const canopyMaterials = greens.map((color, i) => new THREE.MeshStandardMaterial({
    color,
    roughness: 0.96,
    flatShading: false,
    emissive: new THREE.Color(color).multiplyScalar(i % 2 === 0 ? 0.018 : 0.026),
  }));

  const primaryLeafGeometry = new THREE.SphereGeometry(1, mobile ? 8 : 12, mobile ? 6 : 10);
  const secondaryLeafGeometry = new THREE.SphereGeometry(1, mobile ? 7 : 10, mobile ? 5 : 8);

  const count = mobile ? Math.max(7, canopyLayers - 2) : canopyLayers + 2;
  for (let i = 0; i < count; i++) {
    const angle = i / count * Math.PI * 2 + random() * 0.46;
    const ring = i % 4;
    const radialJitter = 0.40 + random() * 0.34;
    const radius = canopyRadius * radialJitter;
    const leaf = new THREE.Mesh(i % 3 === 0 ? secondaryLeafGeometry : primaryLeafGeometry, canopyMaterials[i % canopyMaterials.length]);
    leaf.name = `CanopyCluster_${i + 1}`;
    leaf.position.set(
      Math.cos(angle) * radius,
      height * (0.55 + random() * 0.24) + (ring === 0 ? height * 0.03 : 0),
      Math.sin(angle) * radius,
    );

    const baseScale = canopyRadius * (0.34 + random() * 0.18);
    leaf.scale.set(
      baseScale * (1.10 + random() * 0.22),
      baseScale * (0.70 + random() * 0.16),
      baseScale * (0.96 + random() * 0.20),
    );
    leaf.rotation.set(random() * 0.16, angle * 0.4, random() * 0.16);
    leaf.castShadow = !mobile;
    leaf.receiveShadow = true;
    group.add(leaf);
  }

  const fringeCount = mobile ? 4 : 7;
  for (let i = 0; i < fringeCount; i++) {
    const angle = i / fringeCount * Math.PI * 2 + random() * 0.28;
    const skirt = new THREE.Mesh(secondaryLeafGeometry, canopyMaterials[(i + 2) % canopyMaterials.length]);
    skirt.name = `CanopyFringe_${i + 1}`;
    skirt.position.set(
      Math.cos(angle) * canopyRadius * (0.70 + random() * 0.12),
      height * (0.53 + random() * 0.08),
      Math.sin(angle) * canopyRadius * (0.70 + random() * 0.12),
    );
    const size = canopyRadius * (0.20 + random() * 0.08);
    skirt.scale.set(size * 1.35, size * 0.78, size * 1.12);
    skirt.castShadow = !mobile;
    skirt.receiveShadow = true;
    group.add(skirt);
  }

  const crown = new THREE.Mesh(primaryLeafGeometry, canopyMaterials[3]);
  crown.name = 'CanopyCrown';
  crown.position.y = height * 0.80;
  crown.scale.set(canopyRadius * 0.82, canopyRadius * 0.56, canopyRadius * 0.82);
  crown.castShadow = !mobile;
  crown.receiveShadow = true;
  group.add(crown);

  const crownAccent = new THREE.Mesh(secondaryLeafGeometry, canopyMaterials[1]);
  crownAccent.name = 'CanopyCrownAccent';
  crownAccent.position.set(canopyRadius * 0.14, height * 0.75, -canopyRadius * 0.12);
  crownAccent.scale.set(canopyRadius * 0.42, canopyRadius * 0.28, canopyRadius * 0.36);
  crownAccent.castShadow = !mobile;
  crownAccent.receiveShadow = true;
  group.add(crownAccent);

  return group;
}

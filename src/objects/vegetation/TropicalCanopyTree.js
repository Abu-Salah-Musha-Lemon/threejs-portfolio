import * as THREE from 'three';

export const TROPICAL_TREE_DEFAULTS = Object.freeze({ height: 7.4, canopyRadius: 2.65, trunkRadius: 0.26, canopyLayers: 12 });

export function createTropicalCanopyTree({ height = TROPICAL_TREE_DEFAULTS.height, canopyRadius = TROPICAL_TREE_DEFAULTS.canopyRadius, trunkRadius = TROPICAL_TREE_DEFAULTS.trunkRadius, canopyLayers = TROPICAL_TREE_DEFAULTS.canopyLayers, seed = 1, mobile = false } = {}) {
  const group = new THREE.Group(); group.name = 'TropicalCanopyTree';
  let state = seed >>> 0;
  const random = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x60452f, roughness: 1 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(trunkRadius * 0.66, trunkRadius, height * 0.62, 8), trunkMaterial);
  trunk.name = 'TreeTrunk'; trunk.position.y = height * 0.31; trunk.castShadow = !mobile; trunk.receiveShadow = true; group.add(trunk);
  const branchMaterial = trunkMaterial;
  for (let i = 0; i < 3; i++) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, height * 0.25, 6), branchMaterial);
    const angle = i / 3 * Math.PI * 2 + random() * 0.4;
    branch.position.set(Math.cos(angle) * canopyRadius * 0.32, height * (0.43 + i * 0.045), Math.sin(angle) * canopyRadius * 0.32);
    branch.rotation.z = Math.cos(angle) * -0.55; branch.rotation.x = Math.sin(angle) * 0.55;
    branch.castShadow = !mobile; group.add(branch);
  }
  const greens = [0x245d3a, 0x2e7041, 0x397b45, 0x477f49, 0x316b43];
  const canopyMaterials = greens.map(color => new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }));
  const leafGeometry = new THREE.IcosahedronGeometry(1, 1);
  const count = mobile ? Math.max(7, canopyLayers - 3) : canopyLayers;
  for (let i = 0; i < count; i++) {
    const angle = i / count * Math.PI * 2 + random() * 0.4;
    const ring = i % 3;
    const radius = canopyRadius * (0.42 + random() * 0.34);
    const leaf = new THREE.Mesh(leafGeometry, canopyMaterials[i % canopyMaterials.length]);
    leaf.name = `CanopyCluster_${i + 1}`;
    leaf.position.set(Math.cos(angle) * radius, height * (0.56 + random() * 0.25), Math.sin(angle) * radius);
    const scale = canopyRadius * (0.48 + random() * 0.22);
    leaf.scale.set(scale * (1.1 + ring * 0.04), scale * 0.72, scale);
    leaf.rotation.set(random() * 0.2, angle, random() * 0.18);
    leaf.castShadow = !mobile; leaf.receiveShadow = true; group.add(leaf);
  }
  const crown = new THREE.Mesh(leafGeometry, canopyMaterials[2]);
  crown.name = 'CanopyCrown'; crown.position.y = height * 0.78; crown.scale.set(canopyRadius * 0.62, canopyRadius * 0.52, canopyRadius * 0.62); crown.castShadow = !mobile; group.add(crown);
  return group;
}

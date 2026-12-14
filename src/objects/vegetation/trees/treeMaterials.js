import * as THREE from 'three';

export function createTreeMaterials({
  barkColor = 0x60452f,
  leafColor = 0x397b45,
  fruitColor = 0xffca32,
  barkMaterial,
  leafMaterial,
  fruitMaterial,
} = {}) {
  return {
    barkMaterial: barkMaterial || new THREE.MeshStandardMaterial({ color: barkColor, roughness: 0.94 }),
    leafMaterial: leafMaterial || new THREE.MeshStandardMaterial({
      color: leafColor,
      vertexColors: true,
      roughness: 0.88,
      side: THREE.DoubleSide,
    }),
    fruitMaterial: fruitMaterial || new THREE.MeshStandardMaterial({
      color: fruitColor,
      roughness: 0.52,
      metalness: 0.01,
    }),
  };
}

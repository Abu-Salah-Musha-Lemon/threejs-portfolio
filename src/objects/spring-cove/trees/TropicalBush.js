import * as THREE from 'three';
import { createLeafGeometry, createLeafMaterial, createSeededRandom } from '../../vegetation/LeafGeometry.js';

const BUSH_GREENS = [0x2f7040, 0x3d8248, 0x4b9252, 0x5aa05e, 0x6aa96c];

export function createTropicalBush({ mobile = false, seed = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringTropicalBush';
  const random = createSeededRandom(seed);
  const swayRig = new THREE.Group();
  swayRig.name = 'BushLeafSwayRig';
  swayRig.position.y = 0.12;
  group.add(swayRig);

  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x62452d, roughness: 1 });
  const stemCount = mobile ? 3 : 5;
  for (let i = 0; i < stemCount; i++) {
    const angle = (i / stemCount) * Math.PI * 2 + random() * 0.4;
    const height = 0.48 + random() * 0.42;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.035, height, 5), stemMaterial);
    stem.name = `BushStem_${i + 1}`;
    stem.position.set(Math.cos(angle) * 0.18, height * 0.5, Math.sin(angle) * 0.18);
    stem.rotation.z = -Math.cos(angle) * 0.24;
    stem.rotation.x = Math.sin(angle) * 0.24;
    stem.castShadow = !mobile;
    swayRig.add(stem);
  }

  const geometry = createLeafGeometry();
  const material = createLeafMaterial();
  const count = mobile ? 24 : 42;
  const leaves = new THREE.InstancedMesh(geometry, material, count);
  leaves.name = 'IndividualBushLeaves';
  leaves.castShadow = !mobile;
  leaves.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 0.72;
    const length = 0.34 + random() * 0.34;
    dummy.position.set(Math.cos(angle) * radius, 0.24 + random() * 0.58, Math.sin(angle) * radius);
    dummy.rotation.set(-0.45 + random() * 0.85, angle + random() * 0.7, (random() - 0.5) * 1.6);
    dummy.scale.set(0.09 + random() * 0.07, length, 1);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
    leaves.setColorAt(i, color.setHex(BUSH_GREENS[Math.floor(random() * BUSH_GREENS.length)]));
  }
  leaves.instanceMatrix.needsUpdate = true;
  if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
  swayRig.add(leaves);

  const wind = { phase: random() * Math.PI * 2, sway: 0.025 + random() * 0.018, twist: 0.012 + random() * 0.01 };
  group.userData.swayRig = swayRig;
  group.userData.wind = wind;
  group.userData.updateWind = (time, strength = 0.35, reduced = false) => {
    if (reduced) { swayRig.rotation.set(0, 0, 0); return; }
    const force = 0.5 + Math.min(1.5, Math.max(0, strength)) * 0.7;
    swayRig.rotation.z = Math.sin(time * 0.9 + wind.phase) * wind.sway * force;
    swayRig.rotation.x = Math.cos(time * 0.72 + wind.phase * 1.3) * wind.sway * 0.65 * force;
    swayRig.rotation.y = Math.sin(time * 0.55 + wind.phase * 0.7) * wind.twist * force;
  };
  return group;
}

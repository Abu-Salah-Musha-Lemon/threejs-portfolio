import * as THREE from 'three';

function createFishMesh(materialBody, materialFin, mobile = false) {
  const group = new THREE.Group();
  group.name = 'SpringStreamFish';

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, mobile ? 7 : 10, mobile ? 6 : 8), materialBody);
  body.scale.set(1.9, 0.8, 0.9);
  body.castShadow = !mobile;
  body.receiveShadow = true;
  group.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.20, 4), materialFin);
  tail.rotation.z = Math.PI * 0.5;
  tail.position.set(-0.22, 0, 0);
  tail.scale.set(1, 0.75, 0.18);
  group.add(tail);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), materialFin);
  dorsal.position.set(-0.02, 0.09, 0);
  dorsal.scale.set(1, 0.6, 0.15);
  group.add(dorsal);

  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x0f1418, roughness: 0.7, emissive: 0x030405, emissiveIntensity: 0.1 });
  const eyeGeo = new THREE.SphereGeometry(0.017, 8, 8);
  const eyeLeft = new THREE.Mesh(eyeGeo, eyeMaterial);
  const eyeRight = new THREE.Mesh(eyeGeo, eyeMaterial);
  eyeLeft.position.set(0.12, 0.015, 0.055);
  eyeRight.position.set(0.12, 0.015, -0.055);
  group.add(eyeLeft, eyeRight);

  return { group, tail };
}

export function createSpringFishSchool({ parent, lip, outward, side, mobile = false } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringFishSchool';
  parent.add(group);

  const bodyMaterials = [0xf0a650, 0xffd27b, 0x7cc5df, 0xf4f5f6].map((color) => new THREE.MeshStandardMaterial({
    color,
    roughness: 0.7,
    transparent: true,
    opacity: 0.9,
  }));
  const finMaterial = new THREE.MeshStandardMaterial({ color: 0xfff3d0, roughness: 0.6, transparent: true, opacity: 0.78, side: THREE.DoubleSide });

  const fish = [];
  const count = mobile ? 4 : 7;
  for (let i = 0; i < count; i++) {
    const mesh = createFishMesh(bodyMaterials[i % bodyMaterials.length], finMaterial, mobile);
    const swimDir = i % 2 === 0 ? 1 : -1;
    group.add(mesh.group);
    fish.push({
      ...mesh,
      baseDepth: 0.9 + (i / Math.max(1, count - 1)) * 4.8,
      speed: 0.18 + (i % 3) * 0.03,
      dir: swimDir,
      phase: i * 0.91,
      lateral: (i % 2 === 0 ? -1 : 1) * (0.18 + (i % 3) * 0.12),
      lift: 0.05 + (i % 2) * 0.02,
    });
  }

  const streamY = -0.12;
  function update(time, reduced = false) {
    fish.forEach((item, i) => {
      const run = reduced ? 0 : time * item.speed + item.phase;
      const depth = item.baseDepth + Math.sin(run * 1.2) * 0.55;
      const sideOffset = item.lateral + Math.sin(run * 2.1 + i) * 0.22;
      const bob = Math.sin(run * 3.1 + i * 0.7) * item.lift;
      const position = lip.clone().addScaledVector(outward, depth).addScaledVector(side, sideOffset);
      item.group.position.set(position.x, streamY + bob, position.z);

      const tangent = outward.clone().multiplyScalar(item.dir);
      tangent.addScaledVector(side, Math.cos(run * 2.1) * 0.12).normalize();
      item.group.rotation.y = Math.atan2(tangent.x, tangent.z);
      item.group.rotation.z = Math.sin(run * 4.0) * 0.08;
      item.group.scale.setScalar(0.9 + Math.sin(run * 1.3 + i) * 0.04);
      item.tail.rotation.y = Math.sin(run * 10.0) * 0.85;
    });
  }

  group.userData.update = update;
  return group;
}

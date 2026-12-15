import * as THREE from 'three';

export const STREAM_FISH_CONFIG = Object.freeze({
  desktopCount: 13,
  mobileCount: 7,
  surfaceY: -0.078,
  speedMin: 0.34,
  speedMax: 0.72,
  lateralFraction: 0.27,
});

const FISH_COLORS = [0xdba64c, 0xb7d5d8, 0x6daec2, 0xd8c27c, 0xe6e8dc];

function createFish(index, mobile) {
  const fish = new THREE.Group();
  fish.name = `StreamFish_${index + 1}`;
  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    color: FISH_COLORS[index % FISH_COLORS.length],
    roughness: 0.46,
    metalness: 0.025,
    clearcoat: 0.28,
    clearcoatRoughness: 0.36,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  const finMaterial = new THREE.MeshStandardMaterial({
    color: index % 2 ? 0xc4d9d8 : 0xe5d4a3,
    roughness: 0.58,
    transparent: true,
    opacity: 0.90,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.125, mobile ? 9 : 13, mobile ? 7 : 9), bodyMaterial);
  body.name = 'FishBody';
  body.scale.set(1.72, 0.30, 0.78);
  body.castShadow = false;
  fish.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.19, 4), finMaterial);
  tail.name = 'FishTail';
  tail.rotation.x = Math.PI * 0.5;
  tail.position.z = -0.245;
  tail.scale.set(1, 0.72, 0.24);
  fish.add(tail);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.12, 4), finMaterial);
  dorsal.name = 'FishDorsalFin';
  dorsal.position.set(-0.005, 0.082, -0.01);
  dorsal.rotation.z = Math.PI;
  dorsal.scale.set(1, 0.78, 0.22);
  fish.add(dorsal);

  const pectoralLeft = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.105, 4), finMaterial);
  const pectoralRight = pectoralLeft.clone();
  pectoralLeft.name = 'FishPectoralLeft';
  pectoralRight.name = 'FishPectoralRight';
  pectoralLeft.position.set(-0.045, -0.025, 0.035);
  pectoralRight.position.set(0.045, -0.025, 0.035);
  pectoralLeft.rotation.set(0.2, 0, 0.72);
  pectoralRight.rotation.set(-0.2, 0, -0.72);
  fish.add(pectoralLeft, pectoralRight);

  const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x101820 });
  const eyeGlintMaterial = new THREE.MeshBasicMaterial({ color: 0xf5fbff });
  const eyeGeometry = new THREE.SphereGeometry(0.014, 7, 5);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    eye.position.set(side * 0.075, 0.018, 0.145);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.005, 5, 4), eyeGlintMaterial);
    glint.position.set(side * 0.075 + 0.003, 0.022, 0.153);
    fish.add(eye, glint);
  }

  fish.traverse((object) => {
    if (object.isMesh) object.renderOrder = 3.2;
  });
  fish.userData.tail = tail;
  fish.userData.pectoralLeft = pectoralLeft;
  fish.userData.pectoralRight = pectoralRight;
  return fish;
}

function samplePath(samples, progress) {
  const scaled = THREE.MathUtils.clamp(progress, 0, 1) * (samples.length - 1);
  const index = Math.min(samples.length - 2, Math.floor(scaled));
  const alpha = scaled - index;
  const a = samples[index];
  const b = samples[index + 1];
  const position = a.clone().lerp(b, alpha);
  const before = samples[Math.max(0, index - 1)];
  const after = samples[Math.min(samples.length - 1, index + 2)];
  const tangent = after.clone().sub(before).setY(0).normalize();
  return { position, tangent };
}

/** Fish swim along the complete river centreline, rather than remaining near the spring source. */
export function createStreamFishSchool({
  parent,
  samples = [],
  width = 3.2,
  mobile = false,
  config = STREAM_FISH_CONFIG,
} = {}) {
  const group = new THREE.Group();
  group.name = 'StreamFishSchool';
  parent.add(group);
  if (!Array.isArray(samples) || samples.length < 2) {
    group.userData.update = () => {};
    group.userData.fish = [];
    return group;
  }

  const count = mobile ? config.mobileCount : config.desktopCount;
  const totalLength = samples.slice(1).reduce((sum, point, index) => sum + point.distanceTo(samples[index]), 0);
  const fish = [];
  for (let i = 0; i < count; i++) {
    const mesh = createFish(i, mobile);
    group.add(mesh);
    const size = 0.78 + ((i * 17) % 7) * 0.065;
    mesh.scale.setScalar(size);
    fish.push({
      mesh,
      baseProgress: (i + 0.35) / count,
      speed: config.speedMin + ((i * 13) % 9) / 8 * (config.speedMax - config.speedMin),
      lateral: Math.sin(i * 2.17) * width * config.lateralFraction,
      phase: i * 1.73,
      size,
    });
  }

  function update(time, reduced = false) {
    const t = reduced ? 0 : time;
    fish.forEach((item) => {
      // Triangle-wave progress makes fish turn naturally at both ends without teleporting.
      const cycle = ((item.baseProgress + (t * item.speed) / Math.max(totalLength, 1)) % 2 + 2) % 2;
      const progress = cycle <= 1 ? cycle : 2 - cycle;
      const direction = cycle <= 1 ? 1 : -1;
      const { position, tangent } = samplePath(samples, progress);
      const swimT = t * (1.1 + item.speed) + item.phase;
      const lateral = item.lateral + Math.sin(swimT * 0.72) * 0.10;
      const side = new THREE.Vector3(-tangent.z, 0, tangent.x);
      position.addScaledVector(side, lateral);
      const bob = Math.sin(swimT * 1.8) * 0.018;
      item.mesh.position.set(position.x, config.surfaceY + bob, position.z);
      const heading = tangent.multiplyScalar(direction);
      item.mesh.rotation.y = Math.atan2(heading.x, heading.z);
      item.mesh.rotation.z = Math.sin(swimT * 1.35) * 0.045;
      item.mesh.rotation.x = Math.cos(swimT * 0.9) * 0.018;
      item.mesh.userData.tail.rotation.y = Math.sin(swimT * 8.5) * 0.62;
      item.mesh.userData.pectoralLeft.rotation.x = 0.2 + Math.sin(swimT * 6.2) * 0.18;
      item.mesh.userData.pectoralRight.rotation.x = -0.2 - Math.sin(swimT * 6.2) * 0.18;
    });
  }

  group.userData.update = update;
  group.userData.fish = fish;
  group.userData.totalLength = totalLength;
  update(0, false);
  return group;
}

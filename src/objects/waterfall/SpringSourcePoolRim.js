import * as THREE from 'three';

export const SPRING_SOURCE_POOL_RIM_LAYOUT = Object.freeze([
  { along: -0.78, lateral: -1.02, radius: 0.28, y: 1.91, scale: [1.25, 0.8, 1.05] },
  { along: -0.82, lateral: 1.02, radius: 0.28, y: 1.91, scale: [1.25, 0.8, 1.05] },
  { along: -1.28, lateral: -0.48, radius: 0.34, y: 1.90, scale: [1.3, 0.82, 1.0] },
  { along: -1.28, lateral: 0.48, radius: 0.34, y: 1.90, scale: [1.3, 0.82, 1.0] },
  { along: 0.05, lateral: -1.14, radius: 0.24, y: 1.88, scale: [1.1, 0.72, 0.95] },
  { along: 0.05, lateral: 1.14, radius: 0.24, y: 1.88, scale: [1.1, 0.72, 0.95] },
]);

export function createSpringSourcePoolRim({ parent, poolCenter, direction, mobile = false, layout = SPRING_SOURCE_POOL_RIM_LAYOUT } = {}) {
  const group = new THREE.Group(); group.name = 'SpringSourcePoolRim'; parent.add(group);
  const side = new THREE.Vector3(-direction.z, 0, direction.x);
  const stone = new THREE.MeshStandardMaterial({ color: 0x74828a, roughness: 0.98, flatShading: true });
  const moss = new THREE.MeshStandardMaterial({ color: 0x557c49, roughness: 1, flatShading: true });

  layout.forEach((item, index) => {
    const p = poolCenter.clone().addScaledVector(direction, item.along).addScaledVector(side, item.lateral);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(item.radius, 0), stone);
    rock.name = `SpringPoolRimStone_${index + 1}`;
    rock.position.set(p.x, item.y, p.z);
    rock.scale.set(...item.scale);
    rock.rotation.set(0.08 * (index % 2), index * 0.77, 0.05 * ((index + 1) % 2));
    rock.castShadow = !mobile; rock.receiveShadow = true; group.add(rock);
    if (index % 2 === 0) {
      const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), moss);
      cap.name = `SpringPoolMossCap_${index + 1}`;
      cap.position.set(p.x, item.y + item.radius * 0.56, p.z);
      cap.scale.set(1.5, 0.28, 1.1); group.add(cap);
    }
  });

  // Fine ripple lines sit on the pool surface; the downstream lip stays open.
  const ripples = [];
  [0.42, 0.72, 1.02].forEach((radius, index) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius, radius + 0.035, 48),
      new THREE.MeshBasicMaterial({ color: 0xdaf7ff, transparent: true, opacity: 0.22 - index * 0.035, depthWrite: false, side: THREE.DoubleSide }),
    );
    ring.name = `SpringPoolRipple_${index + 1}`;
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(poolCenter.x, poolCenter.y + 0.012 + index * 0.001, poolCenter.z);
    ring.scale.set(1.22, 0.88, 1);
    group.add(ring); ripples.push(ring);
  });
  return { group, ripples };
}

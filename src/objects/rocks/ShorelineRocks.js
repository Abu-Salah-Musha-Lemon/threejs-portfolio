import * as THREE from 'three';
export function createShorelineRocks({ parent, center, side, outward, mobile = false, count = 16 }) {
  const group = new THREE.Group(); group.name = 'ShorelineRocks'; parent.add(group);
  const material = new THREE.MeshStandardMaterial({ color: 0x6a7478, roughness: 1, flatShading: true });
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const lateral = (t - 0.5) * 11.5;
    const p = center.clone().addScaledVector(side, lateral).addScaledVector(outward, 0.8 + Math.sin(i * 1.7) * 0.7);
    const radius = 0.16 + (i % 4) * 0.095;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 0), material);
    rock.name = `ShorelinePebble_${i + 1}`; rock.position.set(p.x, -3.98 + radius * 0.1, p.z);
    rock.scale.set(1.4, 0.55, 1.0); rock.rotation.y = i * 1.17;
    rock.castShadow = false; group.add(rock);
  }
  return group;
}

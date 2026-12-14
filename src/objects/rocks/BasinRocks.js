import * as THREE from 'three';
export const BASIN_ROCK_LAYOUT = Object.freeze([
  { side: -4.1, outward: 1.9, radius: 1.25, scale: [1.5, 0.72, 1.0] },
  { side: 4.0, outward: 2.1, radius: 1.45, scale: [1.35, 0.78, 1.0] },
  { side: -5.2, outward: 4.2, radius: 0.92, scale: [1.25, 0.68, 1.1] },
  { side: 5.0, outward: 4.4, radius: 1.05, scale: [1.3, 0.7, 1.0] },
]);
export function createBasinRocks({ parent, center, outward, side, mobile = false, layout = BASIN_ROCK_LAYOUT }) {
  const group = new THREE.Group(); group.name = 'BasinRocks'; parent.add(group);
  const mat = new THREE.MeshStandardMaterial({ color: 0x58656d, roughness: 0.98, flatShading: true });
  layout.forEach((item, i) => {
    const p = center.clone().addScaledVector(side, item.side).addScaledVector(outward, item.outward);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(item.radius, 1), mat);
    rock.name = `BasinRock_${i + 1}`; rock.position.set(p.x, -4.18 + item.radius * 0.24, p.z);
    rock.scale.set(...item.scale); rock.rotation.set(i * 0.13, i * 0.71, i * 0.09);
    rock.castShadow = !mobile; rock.receiveShadow = true; group.add(rock);
  });
  return group;
}

import * as THREE from 'three';
import { getGlowTexture } from '../../lamps.js';
export function createWaterfallMist({ parent, center, mobile = false, random = Math.random }) {
  const group = new THREE.Group(); group.name = 'WaterfallMist'; parent.add(group);
  const sprites = [];
  const count = mobile ? 7 : 13;
  for (let i = 0; i < count; i++) {
    const material = new THREE.SpriteMaterial({ map: getGlowTexture(), color: 0xd8f3ff, transparent: true, opacity: 0.27, depthWrite: false, blending: THREE.AdditiveBlending });
    const sprite = new THREE.Sprite(material);
    sprite.position.set(center.x + (random() - 0.5) * 5.6, center.y + random() * 2.0, center.z + (random() - 0.5) * 5.6);
    sprite.scale.setScalar(3.2 + random() * 3.5);
    sprite.userData.phase = random() * Math.PI * 2;
    sprite.userData.baseY = sprite.position.y;
    group.add(sprite); sprites.push(sprite);
  }
  function update(time, day, reduced = false) {
    sprites.forEach((sprite, i) => {
      const t = reduced ? 0 : time;
      sprite.position.y = sprite.userData.baseY + Math.sin(t * 0.65 + sprite.userData.phase) * 0.24;
      sprite.material.opacity = (0.18 + 0.12 * Math.sin(t * 0.9 + sprite.userData.phase)) * (0.6 + 0.4 * day);
      const scale = (3.2 + (i % 4) * 0.55) * (1 + Math.sin(t * 0.8 + i) * 0.07);
      sprite.scale.setScalar(scale);
    });
  }
  return { group, sprites, update };
}

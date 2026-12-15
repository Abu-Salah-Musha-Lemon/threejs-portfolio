import * as THREE from 'three';
import { getGlowTexture } from '../../lamps.js';

export const WATERFALL_MIST_CONFIG = Object.freeze({
  lower: { count: 8, spreadX: 4.8, spreadZ: 3.8, height: 1.2, scale: 3.2, opacity: 0.24, drift: 0.18 },
  middle: { count: 6, spreadX: 6.4, spreadZ: 4.8, height: 2.2, scale: 4.6, opacity: 0.15, drift: 0.3 },
  upper: { count: 4, spreadX: 7.6, spreadZ: 5.8, height: 3.2, scale: 5.8, opacity: 0.09, drift: 0.42 },
});

export function createWaterfallMist({ parent, center, mobile = false, random = Math.random, config = WATERFALL_MIST_CONFIG }) {
  const group = new THREE.Group(); group.name = 'WaterfallMist'; parent.add(group);
  const layers = [];
  const texture = getGlowTexture();
  const layerEntries = Object.entries(config);

  layerEntries.forEach(([name, settings], layerIndex) => {
    const layer = new THREE.Group(); layer.name = `WaterfallMist_${name}`; group.add(layer);
    const sprites = [];
    const count = mobile ? Math.max(3, Math.ceil(settings.count * 0.55)) : settings.count;
    for (let i = 0; i < count; i++) {
      const material = new THREE.SpriteMaterial({
        map: texture,
        color: layerIndex === 0 ? 0xdff7ff : 0xc9eaff,
        transparent: true,
        opacity: settings.opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(material);
      sprite.position.set(
        center.x + (random() - 0.5) * settings.spreadX,
        center.y + (random() - 0.5) * settings.height,
        center.z + (random() - 0.5) * settings.spreadZ,
      );
      const size = settings.scale * (0.72 + random() * 0.58);
      sprite.scale.set(size * (1.1 + layerIndex * 0.08), size * 0.72, 1);
      sprite.userData.phase = random() * Math.PI * 2;
      sprite.userData.baseX = sprite.position.x;
      sprite.userData.baseY = sprite.position.y;
      sprite.userData.baseZ = sprite.position.z;
      sprite.userData.baseScale = size;
      layer.add(sprite); sprites.push(sprite);
    }
    layers.push({ name, group: layer, sprites, settings });
  });

  function update(time, day, reduced = false) {
    const t = reduced ? 0 : time;
    layers.forEach(({ sprites, settings }, layerIndex) => {
      sprites.forEach((sprite, i) => {
        const phase = sprite.userData.phase;
        sprite.position.x = sprite.userData.baseX + Math.sin(t * 0.28 + phase) * settings.drift;
        sprite.position.y = sprite.userData.baseY + Math.sin(t * (0.52 + layerIndex * 0.08) + phase) * settings.drift;
        sprite.position.z = sprite.userData.baseZ + Math.cos(t * 0.22 + phase) * settings.drift * 0.65;
        sprite.material.opacity = settings.opacity * (0.72 + 0.28 * Math.sin(t * 0.75 + phase)) * (0.72 + 0.28 * day);
        const pulse = 1 + Math.sin(t * 0.65 + phase + i * 0.15) * 0.07;
        const size = sprite.userData.baseScale * pulse;
        sprite.scale.set(size * (1.1 + layerIndex * 0.08), size * 0.72, 1);
      });
    });
  }
  return { group, layers, sprites: layers.flatMap((layer) => layer.sprites), update };
}

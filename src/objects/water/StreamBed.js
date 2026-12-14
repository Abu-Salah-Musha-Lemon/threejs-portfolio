import * as THREE from 'three';
import { createRibbonGeometry } from '../shared/waterGeometry.js';

export const STREAM_BED_CONFIG = Object.freeze({
  widthScale: 0.94,
  surfaceY: -0.124,
  uvRepeat: 0.34,
});

function createGravelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  let state = 0x51bed;
  const random = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  context.fillStyle = '#77796f';
  context.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const shade = Math.floor(94 + random() * 94);
    const warm = random() < 0.48;
    context.fillStyle = warm
      ? `rgba(${shade},${shade - 5},${shade - 15},${0.20 + random() * 0.42})`
      : `rgba(${shade - 8},${shade - 4},${shade},${0.18 + random() * 0.38})`;
    context.beginPath();
    context.ellipse(random() * 256, random() * 256, 1.2 + random() * 4.8, 0.8 + random() * 3.2, random() * Math.PI, 0, Math.PI * 2);
    context.fill();
  }
  for (let i = 0; i < 110; i++) {
    const shade = Math.floor(60 + random() * 55);
    context.fillStyle = `rgba(${shade},${shade + 2},${shade + 4},0.25)`;
    context.beginPath();
    context.arc(random() * 256, random() * 256, 0.6 + random() * 1.3, 0, Math.PI * 2);
    context.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.0, 1.0);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** A shallow gravel bed makes the stream read as clear water instead of a flat teal ribbon. */
export function createStreamBed({ parent, samples, width, mobile = false, config = STREAM_BED_CONFIG } = {}) {
  const geometry = createRibbonGeometry(
    samples,
    (t) => width * config.widthScale * (0.90 + 0.10 * Math.sin(t * Math.PI)),
    config.surfaceY,
    config.uvRepeat,
  );
  const material = new THREE.MeshStandardMaterial({
    map: createGravelTexture(),
    color: 0xd2d0c4,
    roughness: 1,
    metalness: 0,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'StreamGravelBed';
  mesh.renderOrder = 0.8;
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  parent.add(mesh);
  return { mesh, material };
}

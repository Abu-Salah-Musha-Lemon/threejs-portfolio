import * as THREE from 'three';
import { makeWaterMaterial, makeFallMaterial } from '../../water.js';
import { createFallStripGeometry } from '../shared/waterGeometry.js';
import { createSourceBoulders } from '../rocks/SourceBoulders.js';
import { createSpringSourceCliff } from '../rocks/SpringSourceCliff.js';
import { createSpringSourcePoolRim } from './SpringSourcePoolRim.js';

export const WATERFALL_SOURCE_CONFIG = Object.freeze({
  lipOffset: 1.55,
  poolRadiusX: 1.65,
  poolRadiusZ: 1.2,
  poolHeight: 1.95,
  poolFlowSpeed: 0.72,
  poolFlowStrength: 0.72,
  cascadeWidth: 2.35,
  cascadeTop: 1.92,
  cascadeBottom: -0.02,
  cascadePush: 1.95,
});

export function createWaterfallSource({ parent, streamPoints, springCenter, colliders, mobile = false, random = Math.random, config = WATERFALL_SOURCE_CONFIG }) {
  const v = (x, z) => new THREE.Vector3(x, 0, z);
  const direction = v(streamPoints[1][0] - streamPoints[0][0], streamPoints[1][1] - streamPoints[0][1]).normalize();
  const springLip = new THREE.Vector3(
    streamPoints[0][0] - direction.x * config.lipOffset,
    config.cascadeTop,
    streamPoints[0][1] - direction.z * config.lipOffset,
  );
  const group = new THREE.Group();
  group.name = 'WaterfallSource';
  parent.add(group);
  group.add(createSpringSourceCliff({ springLip, direction, colliders, mobile, random }));
  group.add(createSourceBoulders({ springLip, direction, colliderCenter: springCenter || new THREE.Vector3(streamPoints[0][0], 0, streamPoints[0][1]), colliders, mobile, random }));

  const poolMaterial = makeWaterMaterial(false);
  poolMaterial.uniforms.uFlowSpeed.value = config.poolFlowSpeed;
  poolMaterial.uniforms.uFlowDirection.value.set(0, -1);
  poolMaterial.uniforms.uFlowStrength.value = config.poolFlowStrength;
  poolMaterial.uniforms.uClarity.value = 0.42;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 48), poolMaterial);
  pool.name = 'SpringUpperPool';
  pool.rotation.x = -Math.PI / 2;
  pool.scale.set(config.poolRadiusX, config.poolRadiusZ, 1);
  pool.position.set(springLip.x - direction.x * 0.72, config.poolHeight, springLip.z - direction.z * 0.72);
  pool.renderOrder = 3;
  group.add(pool);
  const poolCenter = pool.position.clone();
  const poolRim = createSpringSourcePoolRim({ parent: group, poolCenter, direction, mobile });

  const fallMaterial = makeFallMaterial();
  const cascade = new THREE.Mesh(
    createFallStripGeometry(springLip, direction, config.cascadeTop, config.cascadeBottom, config.cascadeWidth, config.cascadePush, 28),
    fallMaterial,
  );
  cascade.name = 'SpringCascade';
  cascade.renderOrder = 4;
  group.add(cascade);

  const foam = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.92, 40),
    new THREE.MeshBasicMaterial({ color: 0xdff7ff, transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide }),
  );
  foam.name = 'SpringSourceFoam';
  foam.rotation.x = -Math.PI / 2;
  foam.position.set(streamPoints[0][0], 0.006, streamPoints[0][1]);
  group.add(foam);
  return { group, direction, springLip, poolCenter, poolRim, materials: [poolMaterial, fallMaterial] };
}

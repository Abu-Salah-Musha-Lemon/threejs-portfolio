import * as THREE from 'three';
import { makeFallMaterial } from '../../water.js';
import { createRibbonGeometry } from '../shared/waterGeometry.js';
import { createWaterfallSource } from './WaterfallSource.js';
import { createMainWaterfall } from './MainWaterfall.js';
import { createSideCascadeLeft } from './SideCascadeLeft.js';
import { createSideCascadeRight } from './SideCascadeRight.js';
import { createWaterfallImpactPool } from './WaterfallImpactPool.js';
import { createWaterfallFoam } from './WaterfallFoam.js';
import { createWaterfallMist } from './WaterfallMist.js';
import { createWaterfallSplashParticles } from './WaterfallSplashParticles.js';
import { createWaterfallCliffWall } from '../rocks/WaterfallCliffWall.js';
import { createBasinRocks } from '../rocks/BasinRocks.js';
import { createShorelineRocks } from '../rocks/ShorelineRocks.js';
import { createWaterfallForest } from '../vegetation/WaterfallForest.js';
import { createWaterfallUnderstoryForest } from '../vegetation/WaterfallUnderstoryForest.js';
import { createWaterfallVines } from '../vegetation/WaterfallVines.js';
import { createFernPatch } from '../vegetation/FernPatch.js';
import { createBroadleafPatch } from '../vegetation/BroadleafPatch.js';
import { createReedsPatch } from '../vegetation/ReedsPatch.js';
import { createMossPatch } from '../vegetation/MossPatch.js';
import { createSeededRandom } from '../shared/waterGeometry.js';
import { createWaterfallLip } from './WaterfallLip.js';
import { buildSpringCove } from '../spring-cove/SpringCove.js';

export const WATERFALL_ZONE_CONFIG = Object.freeze({
  rimOffset: 0.92,
  spillwayLength: 0.46,
  mainWidth: 4.8,
  impactOffset: 3.8,
  vegetationEnabled: true,
});

export function buildWaterfallZone(parent, {
  streamSamples,
  streamPoints,
  springCenter,
  streamWidth,
  streamMaterial,
  colliders,
  mobile = false,
  reduced = false,
  config = WATERFALL_ZONE_CONFIG,
} = {}) {
  const group = new THREE.Group();
  group.name = 'ModularWaterfallZone';
  parent.add(group);
  const random = createSeededRandom(0x32fa);
  const materials = [];

  const source = createWaterfallSource({ parent: group, streamPoints, springCenter, colliders, mobile, random });
  materials.push(...source.materials);
  const springCove = buildSpringCove({ parent: group, lip: source.springLip, outward: source.direction, side: new THREE.Vector3(-source.direction.z, 0, source.direction.x), colliders, mobile });

  const streamEnd = streamSamples.at(-1);
  const lipData = createWaterfallLip(streamEnd, { rimOffset: config.rimOffset });
  const { position: lip, outward, side } = lipData;
  const spillwayPath = [
    streamEnd.clone(),
    streamEnd.clone().addScaledVector(outward, config.spillwayLength),
    lip.clone(),
  ];
  const spillway = new THREE.Mesh(
    createRibbonGeometry(spillwayPath, () => streamWidth, -0.03, 0.35),
    streamMaterial,
  );
  spillway.name = 'WaterfallSpillwayConnector'; spillway.renderOrder = 3; group.add(spillway);

  const fallMaterial = makeFallMaterial();
  materials.push(fallMaterial);
  // Build a substantial rock face on both sides of the curtain; keep the center
  // opening clear so the waterfall remains the focal point.
  createWaterfallCliffWall({ parent: group, lip, outward, side, colliders, mobile });
  createMainWaterfall({ parent: group, lip, outward, material: fallMaterial, config: { width: config.mainWidth, drop: 4.65, push: 3.8, rows: 36 } });
  createSideCascadeLeft({ parent: group, lip, outward, side, material: fallMaterial });
  createSideCascadeRight({ parent: group, lip, outward, side, material: fallMaterial });

  const impactCenter = lip.clone().addScaledVector(outward, config.impactOffset);
  const impact = createWaterfallImpactPool({ parent: group, center: impactCenter });
  materials.push(impact.material);
  const foamCenter = impactCenter.clone();
  foamCenter.y = impact.surfaceY + 0.025;
  const mistCenter = impactCenter.clone();
  mistCenter.y = impact.surfaceY + 0.62;
  const foam = createWaterfallFoam({ parent: group, center: foamCenter, mobile });
  const mist = createWaterfallMist({ parent: group, center: mistCenter, mobile, random });
  const spray = createWaterfallSplashParticles({
    parent: group,
    origin: { x: impactCenter.x, y: -4.015, z: impactCenter.z },
    outward,
    mobile,
  });
  createBasinRocks({ parent: group, center: impactCenter, outward, side, mobile });
  createShorelineRocks({ parent: group, center: impactCenter, outward, side, mobile, count: mobile ? 10 : 16 });

  // Lush environment is placed relative to the waterfall direction, not fixed
  // world coordinates. Each tree, plant family, cliff and vine has its own file.
  let waterfallForest = null;
  let waterfallUnderstory = null;
  let waterfallFerns = null;
  let waterfallBroadleaf = null;
  let waterfallReeds = null;
  let waterfallVines = null;
  if (config.vegetationEnabled) {
    waterfallForest = createWaterfallForest({ parent: group, lip, outward, side, colliders, mobile });
    waterfallUnderstory = createWaterfallUnderstoryForest({ parent: group, lip, outward, side, colliders, mobile });
    waterfallVines = createWaterfallVines({ parent: group, lip, outward, side, mobile });
    const at = (depth, lateral) => {
      const p = lip.clone().addScaledVector(outward, -depth).addScaledVector(side, lateral);
      return [p.x, p.z];
    };
    waterfallFerns = createFernPatch({
      parent: group, mobile,
      positions: [at(1.8, -7.6), at(1.8, 7.6), at(3.6, -8.8), at(3.6, 8.8), at(5.2, -10.2), at(5.2, 10.2), at(7.0, 11.8)],
    });
    waterfallBroadleaf = createBroadleafPatch({
      parent: group, mobile,
      positions: [at(2.4, -8.8), at(2.4, 8.8), at(4.6, -10.0), at(4.6, 10.0), at(7.2, 12.0), at(9.5, 13.0)],
    });
    waterfallReeds = createReedsPatch({
      parent: group, mobile,
      positions: [at(0.9, -3.4), at(0.9, 3.4), at(2.8, -4.2), at(2.8, 4.2)],
    });
    createMossPatch({
      parent: group, mobile,
      positions: [at(0.2, -7.2), at(0.2, 7.2), at(1.8, -8.4), at(1.8, 8.4), at(3.0, -9.2), at(3.0, 9.2)],
    });
  }

  let previousTime = null;
  function update(time, day, reducedMotion = reduced, wind = 0.35) {
    const delta = previousTime === null ? 0 : Math.max(0, Math.min(0.05, time - previousTime));
    previousTime = time;
    foam.update(time, day, reducedMotion);
    mist.update(time, day, reducedMotion);
    spray.update(delta, day, reducedMotion);
    springCove.userData.update?.(time, wind, reducedMotion);
    waterfallForest?.userData.update?.(time, wind, reducedMotion);
    waterfallUnderstory?.userData.update?.(time, wind, reducedMotion);
    waterfallFerns?.userData.update?.(time, wind, reducedMotion);
    waterfallBroadleaf?.userData.update?.(time, wind, reducedMotion);
    waterfallReeds?.userData.update?.(time, wind, reducedMotion);
    waterfallVines?.userData.update?.(time, wind, reducedMotion);
  }

  return {
    group,
    materials,
    source,
    lip: { x: lip.x, z: lip.z },
    impact: { x: impactCenter.x, y: impactCenter.y, z: impactCenter.z },
    update,
  };
}

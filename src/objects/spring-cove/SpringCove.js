import * as THREE from 'three';
import { createSpringBackRockWall } from './rocks/SpringBackRockWall.js';
import { createSpringBackRockRidge } from './rocks/SpringBackRockRidge.js';
import { createSpringLeftRockFormation } from './rocks/SpringLeftRockFormation.js';
import { createSpringRightRockFormation } from './rocks/SpringRightRockFormation.js';
import { createSpringForegroundRocks } from './rocks/SpringForegroundRocks.js';
import { createSpringTreeClusters } from './trees/SpringTreeClusters.js';
import { createSpringFerns } from './vegetation/SpringFern.js';
import { createSpringBroadleaf } from './vegetation/SpringBroadleaf.js';
import { createSpringGroundCover } from './vegetation/SpringGroundCover.js';
import { createSpringVines } from './vegetation/SpringVines.js';
import { createSpringMoss } from './vegetation/SpringMoss.js';

export function buildSpringCove({ parent, lip, outward, side, colliders = [], mobile = false } = {}) {
  const group = new THREE.Group();
  group.name = 'SpringCove';
  parent.add(group);
  createSpringBackRockWall({ parent: group, lip, outward, side, mobile });
  createSpringBackRockRidge({ parent: group, lip, outward, side, mobile });
  createSpringLeftRockFormation({ parent: group, lip, outward, side, colliders, mobile });
  createSpringRightRockFormation({ parent: group, lip, outward, side, colliders, mobile });
  createSpringForegroundRocks({ parent: group, lip, outward, side, mobile });
  const treeClusters = createSpringTreeClusters({ parent: group, lip, outward, side, colliders, mobile });
  const ferns = createSpringFerns({ parent: group, lip, outward, side, mobile });
  const broadleaf = createSpringBroadleaf({ parent: group, lip, outward, side, mobile });
  const groundCover = createSpringGroundCover({ parent: group, lip, outward, side, mobile });
  const vines = createSpringVines({ parent: group, lip, outward, side, mobile });
  createSpringMoss({ parent: group, lip, outward, side, mobile });
  group.userData.update = (time, wind = 0.35, reduced = false) => {
    treeClusters.userData.update?.(time, wind, reduced);
    ferns.userData.update?.(time, wind, reduced);
    broadleaf.userData.update?.(time, wind, reduced);
    groundCover.userData.update?.(time, wind, reduced);
    vines.userData.update?.(time, wind, reduced);
  };

  return group;
}

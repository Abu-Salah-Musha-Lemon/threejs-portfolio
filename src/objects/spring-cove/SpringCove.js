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
  createSpringTreeClusters({ parent: group, lip, outward, side, colliders, mobile });
  createSpringFerns({ parent: group, lip, outward, side, mobile });
  createSpringBroadleaf({ parent: group, lip, outward, side, mobile });
  createSpringGroundCover({ parent: group, lip, outward, side, mobile });
  createSpringVines({ parent: group, lip, outward, side, mobile });
  createSpringMoss({ parent: group, lip, outward, side, mobile });
  return group;
}

import * as THREE from 'three';
import { createSpringCoveCliff } from '../rocks/SpringCoveCliff.js';
import { createSpringWaterfallForest } from '../vegetation/SpringWaterfallForest.js';
import { createSpringCoveVines } from '../vegetation/SpringCoveVines.js';
import { createSpringCoveUnderstory } from '../vegetation/SpringCoveUnderstory.js';

/**
 * Builds the Spring Waterfall Cove around the upper/source cascade.
 * This is an assembler only; all rock, tree, vine and plant geometry lives in
 * independent object modules.
 */
export function createSpringWaterfallCove({
  parent,
  source,
  colliders = [],
  mobile = false,
  enabled = true,
} = {}) {
  if (!enabled || !source?.springLip || !source?.direction) return null;

  const group = new THREE.Group();
  group.name = 'SpringWaterfallCoveEnvironment';
  parent.add(group);

  const springLip = source.springLip;
  const direction = source.direction.clone().normalize();
  const side = new THREE.Vector3(-direction.z, 0, direction.x).normalize();

  createSpringCoveCliff({ parent: group, springLip, direction, side, colliders, mobile });
  createSpringWaterfallForest({ parent: group, springLip, direction, side, colliders, mobile });
  createSpringCoveVines({ parent: group, springLip, direction, side, mobile });
  createSpringCoveUnderstory({ parent: group, springLip, direction, side, mobile });

  return group;
}

import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createDetailedSpringRock, createSpringRockMaterial } from '../src/objects/spring-cove/rocks/SpringRockFactory.js';

const material = createSpringRockMaterial(0x6d7880, { wetness: 0.82 });
const rock = createDetailedSpringRock({ radius: 1.2, detail: 2, seed: 91, material, mossAmount: 0.34 });
assert.ok(rock.geometry.getAttribute('position').count > 100, 'desktop rock uses a detailed surface mesh');
assert.ok(rock.children.some((child) => child.name.startsWith('RockMossPatch_')), 'rock includes separate moss patches');
assert.ok(material.roughness < 0.7, 'wet rock material is glossier than dry stone');
assert.ok(rock.geometry.getAttribute('normal'), 'rock surface normals are recomputed after geometry variation');
console.log('spring rock detail tests passed');

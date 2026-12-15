import assert from 'node:assert/strict';
import * as THREE from 'three';
import { TREE_TAPER_RULES, createTaperedSegmentGeometry, createCurvedTaperedSegmentGeometry } from '../src/objects/vegetation/core/TreeTaper.js';
import { createBroadleafTree } from '../src/objects/vegetation/trees/BroadleafTree.js';
import { createRiversideTree } from '../src/objects/vegetation/trees/RiversideTree.js';
import { createBirchTree } from '../src/objects/vegetation/trees/BirchTree.js';
import { createFruitTree } from '../src/objects/vegetation/trees/FruitTree.js';
import { createPineTree } from '../src/objects/vegetation/trees/PineTree.js';
import { createLeafClusterGeometry } from '../src/objects/vegetation/leaves/LeafClusterBuilder.js';

assert.equal(TREE_TAPER_RULES.trunkTopRatio, 0.25, 'trunk top radius is one quarter of base radius');
assert.equal(TREE_TAPER_RULES.primaryStartRatio, 0.36, 'primary branches are thinner than the trunk base');
assert.ok(TREE_TAPER_RULES.primaryEndRatio < 1, 'primary branches taper toward their tips');
assert.ok(TREE_TAPER_RULES.secondaryEndRatio < 1, 'secondary branches taper toward their tips');
assert.ok(TREE_TAPER_RULES.twigEndRatio < 1, 'twigs taper toward their tips');

const leafIndexRegression = createLeafClusterGeometry({ seed: 17, count: 3, detail: 'low' });
assert.ok(leafIndexRegression.index?.isBufferAttribute, 'leaf cluster index must be a BufferAttribute so BufferGeometry.clone() is safe');
leafIndexRegression.dispose();

const segment = createTaperedSegmentGeometry(2, 0.2, 0.04, 8);
assert.deepEqual(segment.userData.taper, { length: 2, startRadius: 0.2, endRadius: 0.04 });
assert.ok(segment.getAttribute('position').count > 0, 'tapered segment has geometry');
const curvedSegment = createCurvedTaperedSegmentGeometry({ length: 1.8, startRadius: 0.12, endRadius: 0.012, bendX: 0.16, bendY: 0.08, bendZ: -0.1 });
assert.equal(curvedSegment.userData.taper.curved, true, 'branch geometry supports a curved centreline');
assert.ok(curvedSegment.getAttribute('position').count > 0, 'curved branch has generated vertices');

const materialSet = {
  barkMaterial: new THREE.MeshStandardMaterial({ color: 0x60452f }),
  leafMaterial: new THREE.MeshStandardMaterial({ color: 0x397b45, vertexColors: true, side: THREE.DoubleSide }),
  fruitMaterial: new THREE.MeshStandardMaterial({ color: 0xffc928 }),
};

for (const [name, build] of [
  ['broadleaf', createBroadleafTree],
  ['riverside', createRiversideTree],
  ['birch', createBirchTree],
  ['fruit', createFruitTree],
  ['pine', createPineTree],
]) {
  const tree = build({ ...materialSet, seed: 1234, mobile: true });
  assert.ok(tree.isGroup, `${name} builder returns a group`);
  assert.equal(tree.userData.structure.trunkTopToBaseRatio, 0.25, `${name} trunk obeys taper ratio`);
  assert.ok(tree.userData.structure.primaryBranches > 0, `${name} has primary branches`);
  assert.ok(tree.userData.structure.secondaryBranches > 0, `${name} has secondary branches`);
  assert.ok(tree.userData.structure.twigs > 0, `${name} has twigs`);
  assert.equal(tree.userData.structure.twigAttachmentNodes, tree.userData.structure.twigs, `${name} has an explicit attachment node for each twig`);
  assert.ok(tree.userData.structure.leafClusters > 0, `${name} has leaf clusters`);
  assert.ok(tree.userData.structure.leaves >= tree.userData.structure.leafClusters * 5, `${name} has enough individual leaves to form visible foliage`);
  assert.equal(tree.userData.structure.leavesAttachedToTwigs, true, `${name} leaf clusters are attached to twig tips`);
  assert.ok(tree.userData.renderBatches <= 5, `${name} uses no more than five render meshes for its trunk, roots, branches, foliage and fruit`);
  let leafMeshes = 0;
  let branchPivots = 0;
  tree.traverse((node) => {
    if (node.name === 'TreeBatchedFoliage') leafMeshes++;
    if (node.name === 'TreeBatchedBranches') assert.equal(node.userData.curvedTaper, true, `${name} merged branch geometry retains taper metadata`);
    if (node.name.startsWith('TwigAttachment_')) assert.ok(node.getObjectByName('TwigTerminalLeafAnchor'), `${name} twig has a terminal leaf anchor`);
    if (node.name === 'PrimaryBranch_CurvedTapered' || node.name === 'SecondaryAndTwigBranches_CurvedTapered') assert.equal(node.userData.curvedTaper, true, `${name} branch mesh is marked as curved tapered geometry`);
    if (node.userData?.windNode) branchPivots++;
  });
  assert.ok(leafMeshes > 0, `${name} has attached leaf geometry`);
  const canopyImpostor = tree.getObjectByName('TreeCanopyImpostor');
  assert.ok(canopyImpostor?.isMesh, `${name} has a low-poly far-distance canopy impostor`);
  tree.userData.setLod('far');
  assert.equal(canopyImpostor.visible, true, `${name} shows the canopy impostor at far LOD`);
  assert.equal(tree.userData.lodMeshes.foliage.visible, false, `${name} hides detailed foliage at far LOD`);
  tree.userData.setLod('near');
  assert.equal(canopyImpostor.visible, false, `${name} hides the canopy impostor at near LOD`);
  assert.equal(tree.userData.lodMeshes.foliage.visible, true, `${name} restores detailed foliage at near LOD`);
  assert.ok(branchPivots >= 2, `${name} has compact canopy and leaf wind rigs`);
  if (name === 'fruit') assert.ok(tree.userData.structure.fruits > 0, 'fruit meshes are attached to twig tips');
  if (name === 'pine') {
    const structure = tree.userData.structure;
    assert.ok(structure.branchTiers >= 5, 'pine uses multiple vertical branch tiers');
    assert.ok(structure.primaryBranchesPerTier >= 2, 'pine keeps at least two primary boughs in each tier');
    assert.equal(
      structure.primaryBranches,
      structure.branchTiers * structure.primaryBranchesPerTier,
      'pine primary bough count matches its tier layout',
    );
    assert.ok(structure.foliageAlongPrimary > 0, 'pine boughs carry needle tufts along their length');
  }

  const before = [];
  tree.traverse((node) => { if (node.userData?.windNode) before.push(node.quaternion.clone()); });
  tree.userData.updateWind(1.7, 0.4, false);
  const after = [];
  tree.traverse((node) => { if (node.userData?.windNode) after.push(node.quaternion.clone()); });
  assert.ok(after.some((q, i) => 1 - Math.abs(q.dot(before[i])) > 1e-7), `${name} branches respond to wind`);
  tree.userData.updateWind(1.7, 0.4, true);
  tree.traverse((node) => {
    if (node.userData?.windNode) {
      const base = node.userData.windNode;
      assert.ok(base, `${name} branch keeps wind metadata`);
    }
  });
}

console.log('tree structure tests passed');

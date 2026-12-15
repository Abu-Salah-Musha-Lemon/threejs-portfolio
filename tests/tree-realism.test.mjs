import assert from 'node:assert/strict';
import { createTropicalCanopyTree } from '../src/objects/vegetation/TropicalCanopyTree.js';
import { createTropicalBush } from '../src/objects/spring-cove/trees/TropicalBush.js';

const tree = createTropicalCanopyTree({ height: 8, canopyRadius: 2.8, seed: 44, mobile: false });
assert.ok(tree.getObjectByName('TreeRootSystem'), 'tree has an explicit root parent group');
assert.ok(tree.getObjectByName('TreeTrunk_Tapered'), 'tree has a continuously tapered trunk');
assert.equal(tree.getObjectByName('TreeTrunk_Tapered').parent.name, 'TreeRootSystem', 'trunk is attached to the root system');
assert.equal(tree.getObjectByName('PrimaryBranch_1_1').parent.name, 'TreeTrunk_Tapered', 'primary branches are children of the trunk');
assert.ok(tree.getObjectByName('ButtressRootSystem')?.isMesh, 'tree has merged tapered buttress roots');
assert.equal(tree.userData.structure.trunkTopToBaseRatio, 0.25, 'trunk top diameter is one quarter of base diameter');
assert.ok(tree.userData.structure.primaryBranches >= 6, 'tree has primary branches connected to trunk');
assert.ok(tree.userData.structure.secondaryBranches >= 12, 'primary branches carry secondary branches');
assert.ok(tree.userData.structure.twigs >= 24, 'secondary branches carry terminal twigs');
assert.equal(tree.userData.structure.twigAttachmentNodes, tree.userData.structure.twigs, 'each terminal twig has a transform attachment node');
assert.ok(tree.userData.structure.leafClusters > 0, 'tree has leaf clusters');
assert.equal(tree.userData.structure.leavesAttachedToTwigs, true, 'leaf clusters are attached to twig endpoints');
assert.equal(tree.userData.windNodes, 2, 'batched tree uses only canopy and leaf wind pivots');
assert.ok(tree.userData.renderBatches <= 5, 'tree render geometry is batched into at most five meshes');

let leafMeshes = 0;
let primaryBranches = 0;
let secondaryBranches = 0;
tree.traverse((node) => {
  if (node.name === 'TreeBatchedFoliage') leafMeshes++;
  if (node.name.startsWith('PrimaryBranch_')) primaryBranches++;
  if (node.name.startsWith('SecondaryBranch_')) secondaryBranches++;
});
assert.ok(leafMeshes > 0, 'individual leaf geometry is grouped beneath twig attachment nodes');
assert.ok(primaryBranches > 0 && secondaryBranches > 0, 'branch parent-child hierarchy exists in the scene graph');
const secondaryNode = tree.getObjectByName('SecondaryBranch_1_1_1');
assert.ok(secondaryNode?.parent?.name.startsWith('PrimaryBranch_'), 'secondary branch is a child of its primary branch');
const attachedLeaves = tree.getObjectByName('TreeBatchedFoliage');
assert.equal(attachedLeaves?.parent?.name, 'TreeLeafFlutterRig', 'batched leaves are grouped beneath the leaf flutter rig');
assert.equal(attachedLeaves?.parent?.parent?.name, 'TreeCanopyWindRig', 'leaf flutter rig follows the canopy wind rig');
assert.ok(tree.getObjectByName('TwigTerminalLeafAnchor'), 'logical twig attachment anchors remain editable after render batching');

const windNodes = [];
tree.traverse((node) => {
  if (node.userData?.windNode) windNodes.push({ node, base: node.quaternion.clone() });
});
tree.userData.updateWind(2.4, 1.1, false);
assert.ok(windNodes.some(({ node, base }) => 1 - Math.abs(node.quaternion.dot(base)) > 1e-7), 'branch pivots respond to wind');
tree.userData.updateWind(2.4, 1.1, true);
assert.ok(windNodes.every(({ node, base }) => 1 - Math.abs(node.quaternion.dot(base)) < 1e-7), 'reduced motion resets branch pivots');

const bush = createTropicalBush({ seed: 12, mobile: false });
assert.ok(bush.getObjectByName('IndividualBushLeaves')?.isInstancedMesh, 'bush retains its individual leaf geometry');
bush.userData.updateWind(1.5, 0.8, false);
assert.ok(Number.isFinite(bush.userData.swayRig.rotation.z), 'bush wind animation remains finite');
console.log('tree realism tests passed');

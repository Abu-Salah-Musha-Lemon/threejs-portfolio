import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  TREE_TAPER_RULES,
  createCurvedTaperedSegmentGeometry,
  createTaperedTrunkGeometry,
} from './TreeTaper.js';
import { createLeafClusterGeometry } from '../leaves/LeafClusterBuilder.js';
import { attachTreeWindController } from './TreeWindController.js';
import { getTreeSpeciesProfile } from './TreeSpeciesProfiles.js';
import { createTreeCanopyImpostor } from '../lod/TreeCanopyImpostor.js';
import { registerTreeForLod } from '../../../performance/TreeLodRegistry.js';

const UP = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const ONE = new THREE.Vector3(1, 1, 1);

function seededRandom(seed = 1) {
  let state = seed >>> 0;
  return () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
}

function merged(geometries) {
  if (!geometries.length) return null;
  if (geometries.length === 1) return geometries[0];
  const result = mergeGeometries(geometries, false);
  geometries.forEach((geometry) => geometry.dispose());
  return result;
}

function addGeometryMesh(parent, geometry, material, name, castShadow = true) {
  if (!geometry) return null;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  if (name.includes('CurvedTapered')) mesh.userData.curvedTaper = true;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeDirection(angle, elevation, radial = 1) {
  return new THREE.Vector3(
    Math.cos(angle) * radial,
    elevation,
    Math.sin(angle) * radial,
  ).normalize();
}

function radiusAt(start, end, t) {
  return THREE.MathUtils.lerp(start, end, THREE.MathUtils.clamp(t, 0, 1));
}

function compose(position, quaternion, scale = ONE) {
  return new THREE.Matrix4().compose(position, quaternion, scale);
}

function trunkCenterAt(t, height, bend) {
  return new THREE.Vector3(
    Math.sin(t * Math.PI * 1.15) * bend * height,
    t * height,
    Math.sin(t * Math.PI * 0.82 + 0.5) * bend * height * 0.55,
  );
}

function makeFruitGeometry(size) {
  const geometry = new THREE.SphereGeometry(1, 10, 8);
  geometry.scale(size * 0.78, size * 1.22, size * 0.78);
  return geometry;
}

function addTransformedCluster({
  target,
  seed,
  count,
  length,
  width,
  style,
  spread,
  twigMatrix,
  localPosition,
  localQuaternion,
  scale = 1,
  detail = 'balanced',
}) {
  const geometry = createLeafClusterGeometry({ seed, count, length, width, style, spread, detail });
  const localMatrix = compose(localPosition, localQuaternion, new THREE.Vector3(scale, scale, scale));
  geometry.applyMatrix4(twigMatrix.clone().multiply(localMatrix));
  target.push(geometry);
  return count;
}

/**
 * Collapse the procedural skeleton into a handful of render meshes per tree.
 * The empty branch groups remain as an editable logical hierarchy, while the
 * rendered branch/leaf/fruit geometry is baked into a shared canopy rig.
 */
function compactTreeRenderMeshes(rootSystem, { trunkHeight, height, canopyRadius, species, barkMaterial, leafMaterial, fruitMaterial, mobile }) {
  rootSystem.updateMatrixWorld(true);
  const inverseRoot = new THREE.Matrix4().copy(rootSystem.matrixWorld).invert();
  const buckets = { branches: [], leaves: [], fruits: [] };
  const sourceMeshes = [];

  rootSystem.traverse((object) => {
    if (!object.isMesh || !object.geometry) return;
    const name = object.name;
    let bucket = null;
    if (name === 'PrimaryBranch_CurvedTapered' || name === 'SecondaryAndTwigBranches_CurvedTapered') bucket = 'branches';
    else if (name === 'PrimaryBoughNeedleClusters' || name === 'AttachedLeafClusters') bucket = 'leaves';
    else if (name === 'BranchAttachedFruit') bucket = 'fruits';
    if (!bucket) return;

    const geometry = object.geometry.clone();
    const relative = new THREE.Matrix4().multiplyMatrices(inverseRoot, object.matrixWorld);
    geometry.applyMatrix4(relative);
    buckets[bucket].push(geometry);
    sourceMeshes.push(object);
  });

  // Branch pivots remain in the scene graph as named botanical anchors, but
  // only the canopy and leaf rigs are animated after geometry batching.
  rootSystem.traverse((object) => {
    if (object.userData?.windNode) delete object.userData.windNode;
  });
  sourceMeshes.forEach((mesh) => {
    mesh.parent?.remove(mesh);
    mesh.geometry.dispose();
  });

  const pivotY = trunkHeight * 0.42;
  const canopyRig = new THREE.Group();
  canopyRig.name = 'TreeCanopyWindRig';
  canopyRig.position.y = pivotY;
  canopyRig.userData.windNode = { amplitude: 0.008, frequency: 0.46, axis: 'z', crossAmplitude: 0.004 };
  rootSystem.add(canopyRig);

  const addBatch = (key, material, name, parent, castShadow) => {
    if (!buckets[key].length || !material) {
      buckets[key].forEach((geometry) => geometry.dispose());
      return null;
    }
    const geometry = merged(buckets[key]);
    geometry.translate(0, -pivotY, 0);
    geometry.computeBoundingSphere();
    const mesh = addGeometryMesh(parent, geometry, material, name, castShadow);
    if (mesh) {
      mesh.userData.batchedTreeGeometry = true;
      if (key === 'branches') mesh.userData.curvedTaper = true;
    }
    return mesh;
  };

  const branchMesh = addBatch('branches', barkMaterial, 'TreeBatchedBranches', canopyRig, !mobile);
  const leafRig = new THREE.Group();
  leafRig.name = 'TreeLeafFlutterRig';
  leafRig.userData.windNode = { amplitude: 0.006, frequency: 1.25, axis: 'z', crossAmplitude: 0.003 };
  canopyRig.add(leafRig);
  const foliageMesh = addBatch('leaves', leafMaterial, 'TreeBatchedFoliage', leafRig, false);
  const fruitMesh = addBatch('fruits', fruitMaterial, 'TreeBatchedFruit', canopyRig, false);
  const impostor = createTreeCanopyImpostor({ species, height, canopyRadius, trunkHeight, pivotY, material: leafMaterial });
  canopyRig.add(impostor);

  return { canopyRig, leafRig, branchMesh, foliageMesh, fruitMesh, impostor, meshCount: 2 + Number(buckets.fruits.length > 0), pivotY };
}

/**
 * Connected, species-aware tree generator.
 *
 * Scene hierarchy:
 * Tree -> TreeRootSystem -> TreeTrunk -> PrimaryBranch -> SecondaryBranch
 *       -> TwigAttachment (logical attachment anchor)
 *
 * For draw-call efficiency, visible branch, leaf and fruit geometry is baked
 * into a small number of render meshes per tree. Empty named groups retain the
 * editable parent-child skeleton and twig attachment anchors. Leaf placement is
 * still calculated from the corresponding twig-local transforms.
 */
export function createTreeSkeleton({
  name = 'ProceduralTree',
  height = 6.8,
  canopyRadius = 2.35,
  trunkRadius = 0.28,
  seed = 1,
  species = 'broadleaf',
  barkMaterial,
  leafMaterial,
  fruitMaterial = null,
  leafStyle = 'broad',
  leafCount = 9,
  leafLength = 0.48,
  leafWidth = 0.12,
  primaryCount = 7,
  secondaryPerPrimary = 4,
  twigsPerSecondary = 3,
  branchTiers,
  mobile = false,
  detailTier = 'balanced',
  fruit = false,
} = {}) {
  const rnd = seededRandom(seed);
  const profile = getTreeSpeciesProfile(species);
  const h = Math.max(2, height);
  const radius = Math.max(0.06, trunkRadius);
  const crownRadius = Math.max(0.6, canopyRadius);
  const isPine = species === 'pine';
  const isBirch = species === 'birch';
  const isRiverside = species === 'riverside';
  const highDetail = detailTier === 'high' && !mobile;
  const trunkHeight = h * (isPine ? 0.97 : 0.80);
  const trunkBend = 0.014 + rnd() * 0.018;
  const trunkTopRadius = radius * TREE_TAPER_RULES.trunkTopRatio;

  const group = new THREE.Group();
  group.name = name;
  const rootSystem = new THREE.Group();
  rootSystem.name = 'TreeRootSystem';
  group.add(rootSystem);

  const trunk = new THREE.Mesh(createTaperedTrunkGeometry({
    height: trunkHeight,
    baseRadius: radius,
    topRadius: trunkTopRadius,
    radialSegments: mobile ? 9 : highDetail ? 18 : 16,
    heightSegments: mobile ? 12 : highDetail ? 22 : 20,
    bend: trunkBend,
  }), barkMaterial);
  trunk.name = 'TreeTrunk_Tapered';
  trunk.castShadow = !mobile;
  trunk.receiveShadow = true;
  trunk.userData.windNode = { amplitude: 0.0035, frequency: 0.42, axis: 'z', crossAmplitude: 0.0018 };
  rootSystem.add(trunk);

  // Buttress roots flare from the lower trunk and taper continuously into soil.
  const rootGeometries = [];
  const rootCount = mobile ? 3 : highDetail ? 6 : 5;
  for (let i = 0; i < rootCount; i++) {
    const angle = (i / rootCount) * TAU + rnd() * 0.22;
    const length = radius * (1.65 + rnd() * 0.72);
    const direction = makeDirection(angle, -0.20 - rnd() * 0.16, 1);
    const start = new THREE.Vector3(0, 0.10 + rnd() * 0.07, 0);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(UP, direction);
    const geometry = createCurvedTaperedSegmentGeometry({
      length,
      startRadius: radius * 0.48,
      endRadius: radius * TREE_TAPER_RULES.rootTipRatio,
      radialSegments: 7,
      segments: 6,
      bendX: Math.cos(angle) * length * 0.11,
      bendZ: Math.sin(angle) * length * 0.11,
      bendY: -length * 0.08,
    });
    geometry.applyMatrix4(compose(start, quaternion));
    rootGeometries.push(geometry);
  }
  addGeometryMesh(rootSystem, merged(rootGeometries), barkMaterial, 'ButtressRootSystem', !mobile);

  const tierCount = isPine
    ? Math.max(5, branchTiers || profile.tiers)
    : Math.max(2, branchTiers || profile.tiers);
  const perTier = isPine
    ? Math.max(mobile ? 2 : 3, Math.ceil(primaryCount / tierCount))
    : Math.max(mobile ? 2 : 3, Math.ceil(primaryCount / tierCount));

  const primaryStartRadius = radius * TREE_TAPER_RULES.primaryStartRatio;
  const primaryEndRadius = primaryStartRadius * TREE_TAPER_RULES.primaryEndRatio;
  let primaryMade = 0;
  let secondaryMade = 0;
  let twigMade = 0;
  let leafClustersMade = 0;
  let leavesMade = 0;
  let fruitMade = 0;
  let foliageAlongPrimary = 0;
  let twigAttachmentNodes = 0;

  for (let tier = 0; tier < tierCount; tier++) {
    const tierT = tierCount === 1 ? 0 : tier / (tierCount - 1);
    const tierY = trunkHeight * THREE.MathUtils.lerp(profile.crownStart, profile.crownEnd, tierT);
    const pineTierLength = isPine ? 1 - tierT * 0.58 : 1 - tierT * 0.12;
    const tierLength = crownRadius * profile.primaryLength * pineTierLength;

    for (let p = 0; p < perTier; p++) {
      const angle = (p / perTier) * TAU + tier * GOLDEN_ANGLE * 0.38 + rnd() * 0.16;
      const elevation = THREE.MathUtils.lerp(
        profile.primaryElevationMin,
        profile.primaryElevationMax,
        rnd(),
      );
      const primaryDirection = makeDirection(angle, elevation, 1);
      const primaryLength = tierLength * (0.88 + rnd() * 0.16);
      const primaryPivot = new THREE.Group();
      primaryPivot.name = `PrimaryBranch_${tier + 1}_${p + 1}`;
      primaryPivot.position.copy(trunkCenterAt(tierY / trunkHeight, trunkHeight, trunkBend));
      primaryPivot.quaternion.setFromUnitVectors(UP, primaryDirection);
      primaryPivot.userData.windNode = {
        amplitude: isPine ? 0.010 : 0.014,
        frequency: 0.62,
        axis: 'z',
        crossAmplitude: 0.006,
      };
      trunk.add(primaryPivot);

      const primaryBend = {
        x: (rnd() - 0.5) * primaryLength * 0.09,
        y: primaryLength * (profile.primaryCurve + (rnd() - 0.5) * 0.045),
        z: (rnd() - 0.5) * primaryLength * 0.09,
      };
      const primaryGeometry = createCurvedTaperedSegmentGeometry({
        length: primaryLength,
        startRadius: primaryStartRadius,
        endRadius: primaryEndRadius,
        radialSegments: mobile ? 6 : highDetail ? 12 : 10,
        segments: mobile ? 6 : highDetail ? 12 : 10,
        bendX: primaryBend.x,
        bendY: primaryBend.y,
        bendZ: primaryBend.z,
      });
      addGeometryMesh(primaryPivot, primaryGeometry, barkMaterial, 'PrimaryBranch_CurvedTapered', !mobile);
      primaryMade++;

      // Pine needles also grow along the main bough, not only at its outer tips.
      if (isPine) {
        const boughLeafParts = [];
        const alongMain = mobile ? [0.56, 0.90] : highDetail ? [0.32, 0.52, 0.72, 0.90] : [0.38, 0.64, 0.88];
        for (const t of alongMain) {
          const direction = makeDirection(t * TAU + rnd() * GOLDEN_ANGLE, 0.42 + rnd() * 0.22, 0.78);
          const position = new THREE.Vector3(
            primaryBend.x * t * t,
            primaryLength * t + primaryBend.y * t * t,
            primaryBend.z * t * t,
          );
          const quaternion = new THREE.Quaternion().setFromUnitVectors(UP, direction);
          const clusterCount = mobile ? 6 : highDetail ? 9 : 8;
          const geometry = createLeafClusterGeometry({
            seed: Math.floor(rnd() * 0x7fffffff),
            count: clusterCount,
            length: leafLength * 0.72,
            width: leafWidth,
            style: 'needle',
            spread: 0.10,
            detail: mobile ? 'low' : highDetail ? 'high' : 'balanced',
          });
          geometry.applyMatrix4(compose(position, quaternion));
          boughLeafParts.push(geometry);
          leafClustersMade++;
          leavesMade += clusterCount;
          foliageAlongPrimary++;
        }
        const pineFoliageRig = new THREE.Group();
        pineFoliageRig.name = 'PrimaryBoughNeedleRig';
        pineFoliageRig.userData.windNode = { amplitude: 0.026, frequency: 1.12, axis: 'z', crossAmplitude: 0.014 };
        primaryPivot.add(pineFoliageRig);
        addGeometryMesh(pineFoliageRig, merged(boughLeafParts), leafMaterial, 'PrimaryBoughNeedleClusters', !mobile);
      }

      const secondaryCount = Math.max(mobile ? 1 : 2, Math.min(secondaryPerPrimary, mobile ? 1 : 2));
      for (let s = 0; s < secondaryCount; s++) {
        const along = 0.24 + (s / Math.max(1, secondaryCount - 1)) * 0.68;
        const phi = s * GOLDEN_ANGLE + tier * 0.63 + rnd() * 0.24;
        const secondaryElevation = THREE.MathUtils.lerp(
          profile.secondaryElevationMin,
          profile.secondaryElevationMax,
          rnd(),
        );
        const secondaryDirection = makeDirection(phi, secondaryElevation, 0.88);
        const secondaryLength = primaryLength * profile.secondaryLength * (0.88 + rnd() * 0.18);
        const secondaryStartRadius = radiusAt(primaryStartRadius, primaryEndRadius, along)
          * TREE_TAPER_RULES.secondaryStartRatio;
        const secondaryEndRadius = secondaryStartRadius * TREE_TAPER_RULES.secondaryEndRatio;

        const secondaryPivot = new THREE.Group();
        secondaryPivot.name = `SecondaryBranch_${tier + 1}_${p + 1}_${s + 1}`;
        secondaryPivot.position.set(
          primaryBend.x * along * along,
          primaryLength * along + primaryBend.y * along * along,
          primaryBend.z * along * along,
        );
        secondaryPivot.quaternion.setFromUnitVectors(UP, secondaryDirection);
        secondaryPivot.userData.windNode = {
          amplitude: isPine ? 0.022 : 0.028,
          frequency: 0.90,
          axis: 'z',
          crossAmplitude: 0.016,
        };
        primaryPivot.add(secondaryPivot);

        const secondaryBend = {
          x: (rnd() - 0.5) * secondaryLength * 0.12,
          y: secondaryLength * (profile.secondaryCurve + (rnd() - 0.5) * 0.045),
          z: (rnd() - 0.5) * secondaryLength * 0.12,
        };
        const branchParts = [createCurvedTaperedSegmentGeometry({
          length: secondaryLength,
          startRadius: secondaryStartRadius,
          endRadius: secondaryEndRadius,
          radialSegments: mobile ? 5 : highDetail ? 9 : 8,
          segments: mobile ? 5 : highDetail ? 9 : 8,
          bendX: secondaryBend.x,
          bendY: secondaryBend.y,
          bendZ: secondaryBend.z,
        })];
        const leafParts = [];
        const fruitParts = [];
        const twigLimit = mobile ? 1 : highDetail ? 3 : 2;
        const twigCount = Math.max(1, Math.min(twigsPerSecondary, twigLimit));

        for (let tw = 0; tw < twigCount; tw++) {
          const twigAlong = 0.26 + (tw / Math.max(1, twigCount - 1)) * 0.66;
          const twigAngle = tw * GOLDEN_ANGLE + s * 0.71 + rnd() * 0.28;
          const twigElevation = THREE.MathUtils.lerp(
            profile.twigElevationMin,
            profile.twigElevationMax,
            rnd(),
          );
          const twigDirection = makeDirection(twigAngle, twigElevation, 0.78);
          const twigLength = secondaryLength * profile.twigLength * (0.88 + rnd() * 0.20);
          const twigStartRadius = radiusAt(secondaryStartRadius, secondaryEndRadius, twigAlong)
            * TREE_TAPER_RULES.twigStartRatio;
          const twigEndRadius = twigStartRadius * TREE_TAPER_RULES.twigEndRatio;
          const twigStart = new THREE.Vector3(
            secondaryBend.x * twigAlong * twigAlong,
            secondaryLength * twigAlong + secondaryBend.y * twigAlong * twigAlong,
            secondaryBend.z * twigAlong * twigAlong,
          );
          const twigQuaternion = new THREE.Quaternion().setFromUnitVectors(UP, twigDirection);
          const twigMatrix = compose(twigStart, twigQuaternion);
          const twigBend = {
            x: (rnd() - 0.5) * twigLength * 0.12,
            y: -profile.droop * twigLength + (rnd() - 0.5) * twigLength * 0.035,
            z: (rnd() - 0.5) * twigLength * 0.12,
          };
          const twigGeometry = createCurvedTaperedSegmentGeometry({
            length: twigLength,
            startRadius: twigStartRadius,
            endRadius: twigEndRadius,
            radialSegments: 5,
            segments: 5,
            bendX: twigBend.x,
            bendY: twigBend.y,
            bendZ: twigBend.z,
          });
          twigGeometry.applyMatrix4(twigMatrix);
          branchParts.push(twigGeometry);

          // Explicit attachment node preserves the editable botanical hierarchy.
          const twigPivot = new THREE.Group();
          twigPivot.name = `TwigAttachment_${tier + 1}_${p + 1}_${s + 1}_${tw + 1}`;
          twigPivot.position.copy(twigStart);
          twigPivot.quaternion.copy(twigQuaternion);
          twigPivot.userData.branchGeometryMergedToParent = true;
          twigPivot.userData.attachment = Object.freeze({
            parentBranch: secondaryPivot.name,
            alongParent: twigAlong,
            length: twigLength,
            startRadius: twigStartRadius,
            endRadius: twigEndRadius,
          });
          secondaryPivot.add(twigPivot);
          const terminalAnchor = new THREE.Group();
          terminalAnchor.name = 'TwigTerminalLeafAnchor';
          terminalAnchor.position.set(twigBend.x, twigLength + twigBend.y, twigBend.z);
          twigPivot.add(terminalAnchor);
          twigAttachmentNodes++;
          twigMade++;

          const clusterCount = Math.max(1, Math.min(profile.foliageClustersPerTwig, mobile ? 1 : 2));
          for (let cluster = 0; cluster < clusterCount; cluster++) {
            const clusterT = clusterCount === 1
              ? 0.72
              : 0.24 + (cluster / (clusterCount - 1)) * 0.68;
            const clusterPosition = new THREE.Vector3(
              twigBend.x * clusterT * clusterT,
              twigLength * clusterT + twigBend.y * clusterT * clusterT,
              twigBend.z * clusterT * clusterT,
            );
            const clusterAngle = cluster * GOLDEN_ANGLE + tw * 0.54 + rnd() * 0.35;
            const clusterDirection = makeDirection(
              clusterAngle,
              isPine ? 0.34 + rnd() * 0.22 : 0.24 + rnd() * 0.48,
              0.92,
            );
            const clusterQuaternion = new THREE.Quaternion().setFromUnitVectors(UP, clusterDirection);
            const leavesInCluster = Math.max(mobile ? 5 : 6, Math.min(profile.leavesPerCluster, leafCount, mobile ? 6 : highDetail ? 10 : 8));
            const clusterScale = profile.leafScale * (0.84 + rnd() * 0.30);
            leavesMade += addTransformedCluster({
              target: leafParts,
              seed: Math.floor(rnd() * 0x7fffffff),
              count: leavesInCluster,
              length: leafLength * (isPine ? 0.78 : 0.86 + rnd() * 0.22),
              width: leafWidth,
              style: leafStyle,
              spread: profile.foliageSpread,
              twigMatrix,
              localPosition: clusterPosition,
              localQuaternion: clusterQuaternion,
              scale: clusterScale,
              detail: mobile ? 'low' : highDetail ? 'high' : 'balanced',
            });
            leafClustersMade++;
          }

          if (fruit && (rnd() < 0.22 || (tier === 0 && p === 0 && s === 0 && tw === 0))) {
            const fruitLocalPosition = new THREE.Vector3(
              twigBend.x,
              twigLength + twigBend.y - 0.035,
              twigBend.z,
            );
            const fruitGeometry = makeFruitGeometry(0.065 + rnd() * 0.035);
            const fruitMatrix = compose(
              fruitLocalPosition,
              new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 0.2, rnd() * TAU, rnd() * 0.2)),
            );
            fruitGeometry.applyMatrix4(twigMatrix.clone().multiply(fruitMatrix));
            fruitParts.push(fruitGeometry);
            fruitMade++;
          }
        }

        addGeometryMesh(
          secondaryPivot,
          merged(branchParts),
          barkMaterial,
          'SecondaryAndTwigBranches_CurvedTapered',
          !mobile,
        );
        const leafRig = new THREE.Group();
        leafRig.name = 'LeafClusterWindRig';
        leafRig.userData.windNode = {
          amplitude: isPine ? 0.042 : 0.050,
          frequency: 1.38,
          axis: 'z',
          crossAmplitude: 0.028,
        };
        leafRig.userData.clusterAttachmentCount = twigCount * profile.foliageClustersPerTwig;
        secondaryPivot.add(leafRig);
        addGeometryMesh(leafRig, merged(leafParts), leafMaterial, 'AttachedLeafClusters', !mobile);
        if (fruitParts.length) {
          addGeometryMesh(secondaryPivot, merged(fruitParts), fruitMaterial, 'BranchAttachedFruit', !mobile);
        }
        secondaryMade++;
      }
    }
  }

  const renderBatches = compactTreeRenderMeshes(rootSystem, { trunkHeight, height: h, canopyRadius: crownRadius, species, barkMaterial, leafMaterial, fruitMaterial, mobile });
  group.userData.renderBatches = renderBatches.meshCount + 2; // trunk + root batch + canopy batches
  group.userData.lodLevel = 'near';
  group.userData.setLod = (level = 'near') => {
    const nearOrMid = level === 'near' || level === 'mid';
    if (renderBatches.branchMesh) renderBatches.branchMesh.visible = nearOrMid;
    if (renderBatches.foliageMesh) renderBatches.foliageMesh.visible = nearOrMid;
    if (renderBatches.fruitMesh) renderBatches.fruitMesh.visible = level === 'near';
    renderBatches.impostor.visible = level === 'far';
    group.userData.lodLevel = level;
  };
  group.userData.lodMeshes = {
    branches: renderBatches.branchMesh,
    foliage: renderBatches.foliageMesh,
    fruit: renderBatches.fruitMesh,
    impostor: renderBatches.impostor,
  };
  registerTreeForLod(group);
  group.userData.branchSegmentCount = primaryMade + secondaryMade + twigMade;
  group.userData.structure = Object.freeze({
    species,
    height: h,
    canopyRadius: crownRadius,
    trunkBaseRadius: radius,
    trunkTopRadius,
    trunkTopToBaseRatio: trunkTopRadius / radius,
    primaryBranches: primaryMade,
    branchTiers: tierCount,
    primaryBranchesPerTier: perTier,
    secondaryBranches: secondaryMade,
    twigs: twigMade,
    twigAttachmentNodes,
    leafClusters: leafClustersMade,
    leaves: leavesMade,
    fruits: fruitMade,
    foliageAlongPrimary,
    foliageClustersPerTwig: profile.foliageClustersPerTwig,
    leavesAttachedToTwigs: true,
    speciesProfile: species,
    taperRules: TREE_TAPER_RULES,
  });

  attachTreeWindController(group, { seed: seed + 97 });
  return group;
}

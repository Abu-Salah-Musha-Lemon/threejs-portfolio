import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  TREE_TAPER_RULES,
  createCurvedTaperedSegmentGeometry,
  createTaperedTrunkGeometry,
} from './TreeTaper.js';
import { createLeafClusterGeometry } from '../leaves/LeafClusterBuilder.js';
import { attachTreeWindController } from './TreeWindController.js';

const UP = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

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

function makeFruitGeometry(position, quaternion, size) {
  const geometry = new THREE.SphereGeometry(1, 10, 8);
  const scale = new THREE.Vector3(size * 0.78, size * 1.22, size * 0.78);
  geometry.applyMatrix4(new THREE.Matrix4().compose(position, quaternion, scale));
  return geometry;
}

function trunkCenterAt(t, height, bend) {
  return new THREE.Vector3(
    Math.sin(t * Math.PI * 1.15) * bend * height,
    t * height,
    Math.sin(t * Math.PI * 0.82 + 0.5) * bend * height * 0.55,
  );
}

/**
 * Connected procedural tree builder.
 * Scene graph: TreeRootSystem -> PrimaryBranch -> SecondaryBranch -> leaf rig.
 * Secondary and terminal twigs are merged per secondary branch for draw-call control.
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
  leafCount = 10,
  leafLength = 0.48,
  leafWidth = 0.12,
  primaryCount = 7,
  secondaryPerPrimary = 4,
  twigsPerSecondary = 3,
  branchTiers = 1,
  mobile = false,
  fruit = false,
} = {}) {
  const rnd = seededRandom(seed);
  const h = Math.max(2, height);
  const radius = Math.max(0.06, trunkRadius);
  const crownRadius = Math.max(0.6, canopyRadius);
  const group = new THREE.Group();
  group.name = name;
  const rootSystem = new THREE.Group();
  rootSystem.name = 'TreeRootSystem';
  group.add(rootSystem);

  const isPine = species === 'pine';
  const isBirch = species === 'birch';
  const trunkHeight = h * (isPine ? 0.96 : 0.80);
  const trunkBend = 0.018 + rnd() * 0.022;
  const trunkTopRadius = radius * TREE_TAPER_RULES.trunkTopRatio;
  const trunk = new THREE.Mesh(createTaperedTrunkGeometry({
    height: trunkHeight,
    baseRadius: radius,
    topRadius: trunkTopRadius,
    radialSegments: mobile ? 9 : 14,
    heightSegments: 14,
    bend: trunkBend,
  }), barkMaterial);
  trunk.name = 'TreeTrunk_Tapered';
  trunk.castShadow = !mobile;
  trunk.receiveShadow = true;
  rootSystem.add(trunk);

  // Roots emerge from the lower trunk and narrow continuously into the soil.
  const rootGeometries = [];
  const rootCount = mobile ? 4 : 6;
  for (let i = 0; i < rootCount; i++) {
    const angle = (i / rootCount) * TAU + rnd() * 0.25;
    const length = radius * (1.75 + rnd() * 0.65);
    const direction = makeDirection(angle, -0.22 - rnd() * 0.12, 1);
    const start = new THREE.Vector3(0, 0.12 + rnd() * 0.06, 0);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(UP, direction);
    const geometry = createCurvedTaperedSegmentGeometry({
      length,
      startRadius: radius * 0.42,
      endRadius: radius * TREE_TAPER_RULES.rootTipRatio,
      radialSegments: 7,
      segments: 5,
      bendX: Math.cos(angle) * length * 0.10,
      bendZ: Math.sin(angle) * length * 0.10,
      bendY: -length * 0.10,
    });
    geometry.applyMatrix4(new THREE.Matrix4().compose(start, quaternion, new THREE.Vector3(1, 1, 1)));
    rootGeometries.push(geometry);
  }
  addGeometryMesh(rootSystem, merged(rootGeometries), barkMaterial, 'ButtressRootSystem', !mobile);

  // Pine whorls are layered up the trunk; broadleaf crowns use staggered attachments.
  const tierCount = isPine ? Math.max(5, branchTiers) : 1;
  const perTier = isPine
    ? Math.max(mobile ? 4 : 5, Math.floor(primaryCount / 2))
    : Math.max(mobile ? 4 : 6, primaryCount);
  const primaryStartRadius = radius * TREE_TAPER_RULES.primaryStartRatio;
  const primaryEndRadius = primaryStartRadius * TREE_TAPER_RULES.primaryEndRatio;
  let primaryMade = 0;
  let secondaryMade = 0;
  let twigMade = 0;
  let leafClustersMade = 0;
  let leavesMade = 0;
  let fruitMade = 0;
  let foliageAlongPrimary = 0;

  for (let tier = 0; tier < tierCount; tier++) {
    const tierT = tierCount === 1 ? 0 : tier / (tierCount - 1);
    const tierY = isPine
      ? trunkHeight * (0.27 + tierT * 0.66)
      : trunkHeight * (0.47 + (tier % 3) * 0.105 + rnd() * 0.035);
    const tierLength = isPine
      ? crownRadius * (0.92 - tierT * 0.52)
      : crownRadius * (0.72 + rnd() * 0.12);

    for (let p = 0; p < perTier; p++) {
      const angle = (p / perTier) * TAU + tier * 0.39 + rnd() * 0.20;
      const elevation = isPine ? -0.08 + rnd() * 0.12 : 0.42 + rnd() * 0.25;
      const primaryDirection = makeDirection(angle, elevation, 1);
      const primaryLength = tierLength * (0.86 + rnd() * 0.16);
      const primaryPivot = new THREE.Group();
      primaryPivot.name = `PrimaryBranch_${tier + 1}_${p + 1}`;
      primaryPivot.position.copy(trunkCenterAt(tierY / trunkHeight, trunkHeight, trunkBend));
      primaryPivot.quaternion.setFromUnitVectors(UP, primaryDirection);
      primaryPivot.userData.windNode = { amplitude: isPine ? 0.014 : 0.018, frequency: 0.66 };
      trunk.add(primaryPivot);

      const primaryBend = {
        x: (rnd() - 0.5) * primaryLength * 0.10,
        y: isPine ? -primaryLength * 0.075 : primaryLength * (0.06 + rnd() * 0.05),
        z: (rnd() - 0.5) * primaryLength * 0.10,
      };
      const primaryGeometry = createCurvedTaperedSegmentGeometry({
        length: primaryLength,
        startRadius: primaryStartRadius,
        endRadius: primaryEndRadius,
        radialSegments: mobile ? 6 : 9,
        segments: 8,
        bendX: primaryBend.x,
        bendY: primaryBend.y,
        bendZ: primaryBend.z,
      });
      addGeometryMesh(primaryPivot, primaryGeometry, barkMaterial, 'PrimaryBranch_CurvedTapered', !mobile);
      primaryMade++;

      // Pine boughs are denser and more numerous; other species form a rounded crown.
      const secondaryCount = isPine
        ? Math.max(mobile ? 2 : 3, secondaryPerPrimary)
        : Math.max(mobile ? 2 : 4, secondaryPerPrimary);
      for (let s = 0; s < secondaryCount; s++) {
        const along = isPine
          ? 0.26 + (s / Math.max(1, secondaryCount - 1)) * 0.66
          : 0.30 + (s / Math.max(1, secondaryCount - 1)) * 0.60;
        const phi = s * GOLDEN_ANGLE + tier * 0.47 + rnd() * 0.38;
        const secondaryDirection = makeDirection(phi, 0.46 + rnd() * 0.24, 0.88);
        const secondaryLength = primaryLength * (isPine ? 0.38 : 0.34) * (0.88 + rnd() * 0.18);
        const secondaryStartRadius = radiusAt(primaryStartRadius, primaryEndRadius, along) * TREE_TAPER_RULES.secondaryStartRatio;
        const secondaryEndRadius = secondaryStartRadius * TREE_TAPER_RULES.secondaryEndRatio;
        const secondaryPivot = new THREE.Group();
        secondaryPivot.name = `SecondaryBranch_${tier + 1}_${p + 1}_${s + 1}`;
        secondaryPivot.position.set(
          primaryBend.x * along * along,
          primaryLength * along + primaryBend.y * along * along,
          primaryBend.z * along * along,
        );
        secondaryPivot.quaternion.setFromUnitVectors(UP, secondaryDirection);
        secondaryPivot.userData.windNode = { amplitude: isPine ? 0.030 : 0.036, frequency: 0.92 };
        primaryPivot.add(secondaryPivot);

        const secondaryBend = {
          x: (rnd() - 0.5) * secondaryLength * 0.14,
          y: secondaryLength * (isPine ? -0.025 : 0.075),
          z: (rnd() - 0.5) * secondaryLength * 0.14,
        };
        const branchParts = [createCurvedTaperedSegmentGeometry({
          length: secondaryLength,
          startRadius: secondaryStartRadius,
          endRadius: secondaryEndRadius,
          radialSegments: mobile ? 5 : 7,
          segments: 6,
          bendX: secondaryBend.x,
          bendY: secondaryBend.y,
          bendZ: secondaryBend.z,
        })];
        const leafParts = [];
        const fruitParts = [];
        const twigCount = mobile
          ? Math.max(2, twigsPerSecondary)
          : Math.max(3, twigsPerSecondary);

        for (let tw = 0; tw < twigCount; tw++) {
          const twigAlong = 0.30 + (tw / Math.max(1, twigCount - 1)) * 0.62;
          const twigAngle = tw * GOLDEN_ANGLE + s * 0.71 + rnd() * 0.42;
          const twigDirection = makeDirection(twigAngle, 0.66 + rnd() * 0.20, 0.76);
          const twigLength = secondaryLength * (isPine ? 0.34 : 0.29) * (0.86 + rnd() * 0.20);
          const twigStartRadius = radiusAt(secondaryStartRadius, secondaryEndRadius, twigAlong) * TREE_TAPER_RULES.twigStartRatio;
          const twigEndRadius = twigStartRadius * TREE_TAPER_RULES.twigEndRatio;
          const twigStart = new THREE.Vector3(
            secondaryBend.x * twigAlong * twigAlong,
            secondaryLength * twigAlong + secondaryBend.y * twigAlong * twigAlong,
            secondaryBend.z * twigAlong * twigAlong,
          );
          const twigQuaternion = new THREE.Quaternion().setFromUnitVectors(UP, twigDirection);
          const twigBend = {
            x: (rnd() - 0.5) * twigLength * 0.14,
            y: twigLength * 0.05,
            z: (rnd() - 0.5) * twigLength * 0.14,
          };
          const twigGeometry = createCurvedTaperedSegmentGeometry({
            length: twigLength,
            startRadius: twigStartRadius,
            endRadius: twigEndRadius,
            radialSegments: 5,
            segments: 4,
            bendX: twigBend.x,
            bendY: twigBend.y,
            bendZ: twigBend.z,
          });
          twigGeometry.applyMatrix4(new THREE.Matrix4().compose(
            twigStart,
            twigQuaternion,
            new THREE.Vector3(1, 1, 1),
          ));
          branchParts.push(twigGeometry);
          twigMade++;

          const twigTip = twigStart.clone().add(new THREE.Vector3(
            twigBend.x,
            twigLength + twigBend.y,
            twigBend.z,
          ).applyQuaternion(twigQuaternion));
          const clusterCount = isPine
            ? Math.max(mobile ? 12 : 18, leafCount)
            : Math.max(mobile ? 7 : 11, leafCount);
          const clusterGeometry = createLeafClusterGeometry({
            seed: Math.floor(rnd() * 0x7fffffff),
            count: clusterCount,
            length: leafLength * (isPine ? 0.92 : 0.92 + rnd() * 0.18),
            width: leafWidth,
            style: leafStyle,
            spread: isPine ? 0.14 : 0.22,
          });
          const leafMatrix = new THREE.Matrix4().compose(twigTip, twigQuaternion, new THREE.Vector3(1, 1, 1));
          clusterGeometry.applyMatrix4(leafMatrix);
          leafParts.push(clusterGeometry);
          leafClustersMade++;
          leavesMade += clusterCount;

          if (fruit && (rnd() < 0.24 || (tier === 0 && p === 0 && s === 0 && tw === 0))) {
            const fruitPosition = twigTip.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.08, -0.045, (rnd() - 0.5) * 0.08));
            fruitParts.push(makeFruitGeometry(fruitPosition, twigQuaternion, 0.075 + rnd() * 0.035));
            fruitMade++;
          }
        }

        addGeometryMesh(secondaryPivot, merged(branchParts), barkMaterial, 'SecondaryAndTwigBranches_CurvedTapered', !mobile);
        const leafRig = new THREE.Group();
        leafRig.name = 'LeafClusterWindRig';
        leafRig.userData.windNode = { amplitude: isPine ? 0.052 : 0.060, frequency: 1.48 };
        secondaryPivot.add(leafRig);
        addGeometryMesh(leafRig, merged(leafParts), leafMaterial, 'AttachedLeafClusters', !mobile);
        if (fruitParts.length) addGeometryMesh(secondaryPivot, merged(fruitParts), fruitMaterial, 'BranchAttachedFruit', !mobile);
        secondaryMade++;
      }

      // Pines carry short needle tufts along the main bough as well as at branch tips.
      if (isPine) {
        const alongMain = mobile ? [0.54, 0.82] : [0.38, 0.56, 0.74, 0.90];
        const boughLeafParts = [];
        for (const t of alongMain) {
          const direction = makeDirection(t * TAU + rnd() * GOLDEN_ANGLE, 0.52 + rnd() * 0.18, 0.72);
          const position = new THREE.Vector3(
            primaryBend.x * t * t,
            primaryLength * t + primaryBend.y * t * t,
            primaryBend.z * t * t,
          );
          const quaternion = new THREE.Quaternion().setFromUnitVectors(UP, direction);
          const tuft = createLeafClusterGeometry({
            seed: Math.floor(rnd() * 0x7fffffff),
            count: mobile ? 11 : 17,
            length: leafLength * 0.78,
            width: leafWidth,
            style: 'needle',
            spread: 0.12,
          });
          tuft.applyMatrix4(new THREE.Matrix4().compose(position, quaternion, new THREE.Vector3(1, 1, 1)));
          boughLeafParts.push(tuft);
          leafClustersMade++;
          leavesMade += mobile ? 11 : 17;
          foliageAlongPrimary++;
        }
        const pineFoliageRig = new THREE.Group();
        pineFoliageRig.name = 'PrimaryBoughNeedleRig';
        pineFoliageRig.userData.windNode = { amplitude: 0.032, frequency: 1.25 };
        primaryPivot.add(pineFoliageRig);
        addGeometryMesh(pineFoliageRig, merged(boughLeafParts), leafMaterial, 'PrimaryBoughNeedleTufts', !mobile);
      }
    }
  }

  group.userData.branchSegmentCount = primaryMade + secondaryMade + twigMade;
  group.userData.structure = Object.freeze({
    species,
    height: h,
    trunkBaseRadius: radius,
    trunkTopRadius,
    trunkTopToBaseRatio: trunkTopRadius / radius,
    primaryBranches: primaryMade,
    secondaryBranches: secondaryMade,
    twigs: twigMade,
    leafClusters: leafClustersMade,
    leaves: leavesMade,
    fruits: fruitMade,
    foliageAlongPrimary,
    leavesAttachedToTwigs: true,
    taperRules: TREE_TAPER_RULES,
  });
  attachTreeWindController(group, { seed: seed + 97 });
  return group;
}

# Phase 3.2.12 — Tree Structure & Foliage Realism

## Objective
Replace the previous loosely placed canopy leaves and coarse branch segments with a connected, editable tree hierarchy. Preserve the Phase 3.2.11 waterfall, spring cove, stream, fish, player, bridge, mission and camera systems.

## Implemented structure

```text
Tree
└── TreeRootSystem
    ├── ButtressRootSystem
    ├── TreeTrunk_Tapered
    └── PrimaryBranch_* (wind pivot)
    ├── PrimaryBranch_Tapered
    └── SecondaryBranch_* (wind pivot)
        ├── SecondaryAndTwigBranches_Tapered
        ├── LeafClusterWindRig (wind pivot)
        │   └── AttachedLeafClusters
        └── BranchAttachedFruit (fruit trees only)
```

Every leaf cluster is built at the calculated endpoint of a twig. Leaves are no longer scattered as unrelated points throughout the canopy. Primary and secondary branches are child groups of their parent branch pivots; leaf clusters inherit parent movement and have a small additional flutter pivot.

## Taper specification

All dimensions below are radii, not diameters.

| Part | Radius relationship |
|---|---:|
| Trunk top / trunk base | 0.25 |
| Primary branch start / trunk base | 0.36 |
| Primary branch tip / primary start | 0.22 |
| Secondary start / primary tip | 0.72 |
| Secondary tip / secondary start | 0.24 |
| Twig start / secondary tip | 0.72 |
| Twig tip / twig start | 0.16 |
| Root tip / trunk base | 0.08 |

Example: trunk base diameter 2.0 → trunk top diameter 0.5.

## Modular files

- `src/objects/vegetation/core/TreeTaper.js`
- `src/objects/vegetation/core/TreeSkeleton.js`
- `src/objects/vegetation/core/TreeWindController.js`
- `src/objects/vegetation/leaves/LeafClusterBuilder.js`
- `src/objects/vegetation/trees/BroadleafTree.js`
- `src/objects/vegetation/trees/RiversideTree.js`
- `src/objects/vegetation/trees/BirchTree.js`
- `src/objects/vegetation/trees/FruitTree.js`
- `src/objects/vegetation/trees/PineTree.js`
- `src/objects/vegetation/trees/TreeFactory.js`
- `src/objects/vegetation/trees/treeMaterials.js`
- `src/objects/vegetation/TropicalCanopyTree.js` (shared compatibility entry point)

## Integration

- Main world tree groves in `src/nature.js` now use the species factory.
- Waterfall forest and understory trees use the shared connected tropical tree builder.
- Spring Cove large, medium and small trees continue to use the shared builder through their existing wrappers.
- Spring tree clusters and waterfall forests call each tree's `userData.updateWind` method.
- Pine, broadleaf, birch, riverside and fruit tree geometry defaults remain independently editable in their own species files.
- Existing bush, ground cover, waterfall, river, fish, bridge, mission and player modules are retained.

## How to edit

- Change a species' height, canopy radius, trunk radius, branch count or leaf dimensions in its own `*_TREE_DEFAULTS` file.
- Change shared trunk/branch taper ratios in `core/TreeTaper.js`.
- Change leaf shape and cluster density in `leaves/LeafClusterBuilder.js` and the relevant species defaults.
- Change placement only in the existing layout files such as `WaterfallForest.js`, `WaterfallUnderstoryForest.js` or `SpringCoveConfig.js`.

## Validation status

- JavaScript syntax checks: passed.
- Relative local-import resolution checks: passed.
- Automated Three.js runtime tests: not executed in this build environment because `npm ci` did not complete before the environment timeout.
- Production Vite build and browser/WebGL visual inspection: pending on the user's machine.

Run from the project root:

```powershell
npm ci
npm test
npm run build
npm run dev
```

Do not mark the phase visually complete until the user checks close-up tree views and confirms branch-to-leaf attachment, trunk/branch taper, and wind motion in the running browser build.

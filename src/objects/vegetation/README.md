# Modular vegetation and tree system

## Tree hierarchy

```text
Tree
└── TreeRootSystem
    ├── ButtressRootSystem
    └── TreeTrunk_Tapered (subtle trunk sway)
        └── PrimaryBranch_* (primary wind pivot)
            ├── PrimaryBranch_CurvedTapered
            ├── PrimaryBoughNeedleRig (pine only)
            └── SecondaryBranch_* (secondary wind pivot)
                ├── SecondaryAndTwigBranches_CurvedTapered
                ├── TwigAttachment_*
                │   └── TwigTerminalLeafAnchor
                ├── LeafClusterWindRig
                │   └── AttachedLeafClusters
                └── BranchAttachedFruit (fruit trees only)
```

Primary, secondary and terminal twig segments use curved centre-lines and continuous taper. Twig attachment groups are placed on the curved secondary-branch centre-line; their bark geometry is merged into the parent secondary mesh to keep draw calls under control. Foliage clusters are generated from each twig's local transform, distributed along the twig rather than scattered across the canopy, then merged per secondary branch. The visible leaves therefore stay at their supporting twig positions while the secondary branch and leaf rig inherit hierarchical wind movement.

Species morphology is controlled independently in `core/TreeSpeciesProfiles.js`. Broadleaf and fruit trees form rounded crowns, birch uses a lighter upright crown with narrow leaves, riverside trees use softer drooping branch tips, and pine uses descending whorls with needle clusters along the main boughs and terminal twigs.

The shared taper rules are radius ratios (diameters use the same ratio). A base trunk diameter of 2 units results in a top diameter of 0.5 units. Primary, secondary and twig branches taper further toward their tips.

## Geometry modules

- `core/TreeTaper.js` — curved tapered trunk/branch geometry and shared radius ratios.
- `core/TreeSkeleton.js` — root, trunk, primary, secondary and twig hierarchy.
- `core/TreeWindController.js` — hierarchical trunk, branch and foliage wind animation.
- `core/TreeSpeciesProfiles.js` — per-species crown, branch and foliage morphology.
- `leaves/LeafClusterBuilder.js` — pointed broad, narrow and needle leaf blades plus varied cluster geometry.
- `trees/BroadleafTree.js` — broadleaf tree.
- `trees/RiversideTree.js` — narrow-leaf riverside tree.
- `trees/BirchTree.js` — pale-bark birch.
- `trees/FruitTree.js` — fruit attached to twig endpoints.
- `trees/PineTree.js` — tiered conifer with needle foliage.
- `trees/TreeFactory.js` — species selection.
- `trees/treeMaterials.js` — shared default material creation.
- `TropicalCanopyTree.js` — shared entry point used by waterfall and Spring Cove tree wrappers.

## Editing rules

- Change per-species height, trunk radius, canopy radius, branch counts and leaf dimensions in that species' `*_TREE_DEFAULTS`.
- Change shared radius relationships in `core/TreeTaper.js`.
- Change blade shape and cluster distribution in `leaves/LeafClusterBuilder.js`.
- Change tree placement in `WaterfallForest.js`, `WaterfallUnderstoryForest.js`, `TropicalTreeCluster.js`, `JungleBackdrop.js` or `spring-cove/SpringCoveConfig.js`.

Radii are actual radii, not diameters. Default trunk top radius is 25% of base radius: a base diameter of 2 units results in a top diameter of 0.5 units.

## Distance-based canopy LOD

- `lod/TreeCanopyImpostor.js` builds a cached, low-poly species silhouette for far-distance rendering.
- `performance/TreeLodController.js` owns the throttled near/mid/far visibility policy.
- `performance/TreeLodRegistry.js` receives every tree created by `TreeSkeleton`, so separately authored forest modules share the same policy.
- Near trees keep all detailed batches. Mid trees keep branches and foliage but hide fruit. Far trees swap detailed branch/leaf batches for the species canopy silhouette while trunk, roots and colliders remain unchanged.
- Edit silhouette proportions in `TreeCanopyImpostor.js` and distance thresholds in `TreeLodController.js`.

# Modular vegetation and tree system

## Tree hierarchy

```text
Tree
└── TreeRootSystem
    ├── ButtressRootSystem
    └── TreeTrunk_Tapered
        └── PrimaryBranch_* (wind pivot)
            ├── PrimaryBranch_CurvedTapered
            ├── PrimaryBoughNeedleRig (pine only)
            └── SecondaryBranch_* (wind pivot)
                ├── SecondaryAndTwigBranches_CurvedTapered
                ├── LeafClusterWindRig (wind pivot)
                │   └── AttachedLeafClusters
                └── BranchAttachedFruit (fruit trees only)
```


Leaves are generated at terminal twig endpoints. They are not scattered independently through the canopy. Primary, secondary and twig segments use curved centre-lines and continuous taper; child branch pivots are placed on the curved parent centre-line. Branches are parented to their supporting pivots, so wind motion propagates through the tree hierarchy. Pine needle tufts are also distributed along each main bough to avoid exposed bare branch scaffolds.

## Geometry modules

- `core/TreeTaper.js` — curved tapered trunk/branch geometry and shared radius ratios.
- `core/TreeSkeleton.js` — root, trunk, primary, secondary and twig hierarchy.
- `core/TreeWindController.js` — layered wind animation.
- `leaves/LeafClusterBuilder.js` — broad, narrow and needle leaf blades plus dense cluster geometry.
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

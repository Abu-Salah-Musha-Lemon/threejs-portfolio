# Phase 3.2.14 — Advanced Botanical Tree Realism

## Objective
Refine the existing Phase 3.2.13 procedural tree system without rebuilding the environment. Improve the visible botanical hierarchy, species-specific crown silhouettes, twig-level foliage placement, taper consistency and hierarchical wind response.

## Changes

### 1. Botanical hierarchy
- Preserved `TreeRootSystem -> TreeTrunk_Tapered -> PrimaryBranch -> SecondaryBranch` hierarchy.
- Added explicit `TwigAttachment_*` groups at positions along each curved secondary branch.
- Added a `TwigTerminalLeafAnchor` beneath every twig attachment node.
- Terminal twig bark is transformed from its local frame and merged into the parent secondary-branch mesh to control draw calls.
- Two to three leaf clusters are generated from each twig's local transform and distributed along the twig rather than being placed only at the terminal tip.

### 2. Taper and geometry
- Set primary branch start radius to 36% of the trunk base radius.
- Preserved trunk top radius at 25% of trunk base radius.
- Preserved continuous taper for secondary branches, twigs and roots.
- Increased trunk radial and vertical geometry detail on desktop; mobile retains a reduced segment count.
- Added subtle curvature and species-specific droop to branch segments.

### 3. Species morphology
- Added `core/TreeSpeciesProfiles.js`.
- Broadleaf and fruit trees use rounded, multi-tier crowns.
- Birch trees use a lighter upright crown and narrow leaves.
- Pine trees use descending whorls and needle clusters along primary boughs and terminal twigs.
- Riverside trees use softer, downward-curving branch tips and narrow foliage.

### 4. Foliage
- Reworked leaf blade width profile for pointed tips and a gently cupped midrib.
- Added subtle per-leaf tint variation.
- Distributed clusters along terminal twigs with species-specific density, scale and spread.
- Kept leaf geometry merged per secondary branch for draw-call efficiency.

### 5. Wind
- Added subtle trunk sway.
- Primary and secondary branches receive progressively larger movement.
- Leaf rigs receive higher-frequency, lower-amplitude flutter.
- Reduced-motion mode restores every animated node to its base quaternion.

## Editable modules

- `src/objects/vegetation/core/TreeSkeleton.js`
- `src/objects/vegetation/core/TreeTaper.js`
- `src/objects/vegetation/core/TreeWindController.js`
- `src/objects/vegetation/core/TreeSpeciesProfiles.js`
- `src/objects/vegetation/leaves/LeafClusterBuilder.js`
- `src/objects/vegetation/trees/BroadleafTree.js`
- `src/objects/vegetation/trees/BirchTree.js`
- `src/objects/vegetation/trees/PineTree.js`
- `src/objects/vegetation/trees/RiversideTree.js`
- `src/objects/vegetation/trees/FruitTree.js`
- `src/objects/vegetation/trees/TreeFactory.js`

## Validation status
Source-level changes and static checks are included in this package. Runtime rendering, performance profiling and the full test suite must be confirmed on the user's local machine with the installed Three.js dependencies and WebGL-enabled browser. No claim of completed browser visual QA is made by this report.

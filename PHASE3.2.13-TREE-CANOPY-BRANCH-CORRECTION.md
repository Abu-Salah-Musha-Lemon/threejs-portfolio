# Phase 3.2.13 — Tree Canopy & Branch Hierarchy Correction

## Problems identified from the user's screenshots

- Pine and broadleaf trees exposed too much bare horizontal branch geometry.
- Foliage was concentrated at too few terminal points, leaving visible wooden scaffolds.
- Birch-style leaves were using the generic broad blade profile.
- Child branch bases were placed on an approximate straight line even when the parent branch geometry curved.

## Changes

- Primary, secondary and twig segments now use curved ring-built geometry with a continuous radius taper.
- Secondary branch pivots are positioned on the curved primary centre-line; twig bases and leaf-cluster tips follow the curved secondary/twig centre-lines.
- Broadleaf, birch, riverside and fruit trees receive denser branch/leaf distributions.
- Birch and riverside foliage uses a narrower lanceolate blade profile.
- Pine branches receive needle tufts along the bough length as well as at terminal twig clusters.
- Pine boughs droop subtly and shorten toward the crown, producing a more readable conical silhouette.
- Geometry remains merged per secondary branch to avoid creating one mesh per individual leaf.
- Existing wind pivots remain on primary, secondary and leaf-rig groups.

## Taper specification

- Trunk top radius / base radius: 0.25.
- Primary branch start / trunk base radius: 0.30.
- Primary branch tip / primary base radius: 0.14.
- Secondary and twig radii taper again at each parent-child attachment.
- The user's diameter example is preserved: base diameter 2.0 produces a top diameter 0.5.

## Validation

- Added checks for curved tapered branch geometry.
- Added foliage-density checks for every tree species.
- Added pine bough needle-tuft coverage checks.
- JavaScript syntax and import checks should be run with `npm ci`, `npm test` and `npm run build` on the development machine.
- Real-browser visual acceptance remains required; tree realism is a visual property and cannot be certified by unit tests alone.

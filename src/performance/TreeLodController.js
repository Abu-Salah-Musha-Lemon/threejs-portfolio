const DISTANCE_PROFILES = Object.freeze({
  low: Object.freeze({ near: 12, mid: 30 }),
  balanced: Object.freeze({ near: 18, mid: 46 }),
  high: Object.freeze({ near: 25, mid: 64 }),
});

/**
 * Distance-based tree detail controller. It changes only decorative render
 * meshes; trunk colliders, tree transforms, wind state, and gameplay remain
 * untouched. Updates are throttled to avoid per-frame scene traversal.
 */
export class TreeLodController {
  constructor({ tier = 'balanced', getDistanceSquared, interval = 0.25 } = {}) {
    this.tier = DISTANCE_PROFILES[tier] ? tier : 'balanced';
    this.thresholds = DISTANCE_PROFILES[this.tier];
    this.getDistanceSquared = getDistanceSquared || ((tree, camera) => {
      const dx = (tree.position?.x || 0) - (camera?.x || 0);
      const dz = (tree.position?.z || 0) - (camera?.z || 0);
      return dx * dx + dz * dz;
    });
    this.interval = Math.max(0.1, interval);
    this.trees = new Set();
    this.lastUpdate = -Infinity;
    this.updates = 0;
    this.counts = { near: 0, mid: 0, far: 0 };
  }

  register(tree) {
    if (!tree || typeof tree.userData?.setLod !== 'function') return false;
    this.trees.add(tree);
    tree.userData.setLod('near');
    return true;
  }

  unregister(tree) {
    return this.trees.delete(tree);
  }

  clear() {
    this.trees.clear();
    this.counts = { near: 0, mid: 0, far: 0 };
    this.lastUpdate = -Infinity;
  }

  update(cameraPosition, time = 0) {
    if (!cameraPosition || !Number.isFinite(time) || time - this.lastUpdate < this.interval) return false;
    this.lastUpdate = time;
    this.updates++;
    this.counts = { near: 0, mid: 0, far: 0 };

    const nearSquared = this.thresholds.near * this.thresholds.near;
    const midSquared = this.thresholds.mid * this.thresholds.mid;
    for (const tree of this.trees) {
      const distanceSquared = this.getDistanceSquared(tree, cameraPosition);
      const level = distanceSquared <= nearSquared ? 'near' : distanceSquared <= midSquared ? 'mid' : 'far';
      if (tree.userData.lodLevel !== level) tree.userData.setLod(level);
      this.counts[level]++;
    }
    return true;
  }

  getStatus() {
    return {
      tier: this.tier,
      tracked: this.trees.size,
      near: this.counts.near,
      mid: this.counts.mid,
      far: this.counts.far,
      updates: this.updates,
      thresholds: { ...this.thresholds },
    };
  }
}

export { DISTANCE_PROFILES as TREE_LOD_DISTANCE_PROFILES };

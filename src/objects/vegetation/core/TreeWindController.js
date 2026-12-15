import * as THREE from 'three';

const AXES = Object.freeze({
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
});
const UPDATE_INTERVAL = 1 / 24;

/**
 * Low-cost hierarchical wind controller.
 * Render geometry is batched into a canopy rig and a leaf rig, so a tree uses
 * only a few quaternion updates rather than updating every logical branch.
 * Updates are capped at 24 Hz; the renderer can continue at 60 Hz.
 */
export function attachTreeWindController(root, { seed = 1 } = {}) {
  const nodes = [];
  let state = seed >>> 0;
  let lastUpdate = -Infinity;
  let wasReduced = false;
  const qPrimary = new THREE.Quaternion();
  const qSecondary = new THREE.Quaternion();

  const random = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);

  root.traverse((object) => {
    const settings = object.userData?.windNode;
    if (!settings) return;
    nodes.push({
      object,
      baseQuaternion: object.quaternion.clone(),
      phase: random() * Math.PI * 2,
      amplitude: settings.amplitude ?? 0.02,
      frequency: settings.frequency ?? 1,
      crossAmplitude: settings.crossAmplitude ?? (settings.amplitude ?? 0.02) * 0.55,
      axis: AXES[settings.axis] || AXES.z,
      crossAxis: AXES[settings.crossAxis] || AXES.x,
    });
  });

  root.userData.windNodes = nodes.length;
  root.userData.updateWind = (time = 0, gust = 0, reducedMotion = false) => {
    if (reducedMotion) {
      if (!wasReduced) {
        for (const node of nodes) node.object.quaternion.copy(node.baseQuaternion);
      }
      wasReduced = true;
      return;
    }
    wasReduced = false;
    if (time - lastUpdate < UPDATE_INTERVAL) return;
    lastUpdate = time;

    const gustScale = 1 + Math.max(0, gust) * 1.25;
    for (const node of nodes) {
      const primarySway = Math.sin(time * node.frequency + node.phase) * node.amplitude * gustScale;
      const secondarySway = Math.cos(time * node.frequency * 1.31 + node.phase * 0.73)
        * node.crossAmplitude * gustScale;
      qPrimary.setFromAxisAngle(node.axis, primarySway);
      qSecondary.setFromAxisAngle(node.crossAxis, secondarySway);
      node.object.quaternion.copy(node.baseQuaternion).multiply(qPrimary).multiply(qSecondary);
    }
  };
  return root.userData.updateWind;
}

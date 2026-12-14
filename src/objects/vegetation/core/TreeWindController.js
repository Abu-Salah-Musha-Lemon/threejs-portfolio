/**
 * Branch pivots are animated from their own attachment points. Trunk movement
 * stays subtle; secondary branches receive more sway than primary branches.
 */
export function attachTreeWindController(root, { seed = 1 } = {}) {
  const nodes = [];
  let state = seed >>> 0;
  const random = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);

  root.traverse((object) => {
    if (!object.userData?.windNode) return;
    nodes.push({
      object,
      baseQuaternion: object.quaternion.clone(),
      phase: random() * Math.PI * 2,
      amplitude: object.userData.windNode.amplitude,
      frequency: object.userData.windNode.frequency,
    });
  });

  root.userData.windNodes = nodes.length;
  root.userData.updateWind = (time = 0, gust = 0, reducedMotion = false) => {
    const gustScale = 1 + Math.max(0, gust) * 1.8;
    for (const node of nodes) {
      const { object, baseQuaternion, phase, amplitude, frequency } = node;
      object.quaternion.copy(baseQuaternion);
      if (reducedMotion) continue;
      const sway = Math.sin(time * frequency + phase) * amplitude * gustScale;
      const flutter = Math.cos(time * frequency * 1.37 + phase * 0.73) * amplitude * 0.58 * gustScale;
      object.rotateZ(sway);
      object.rotateX(flutter);
    }
  };
  return root.userData.updateWind;
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Small CPU-side wave proxy for buoyant props. It mirrors the timing and
 * location of GPU impulses without reading pixels back from the GPU.
 */
export class WaterSurfaceEvents {
  constructor({ maxEvents = 32, waveSpeed = 0.8, decay = 1.15 } = {}) {
    this.maxEvents = Math.max(1, Math.floor(maxEvents));
    this.waveSpeed = Math.max(0.1, waveSpeed);
    this.decay = Math.max(0.1, decay);
    this.events = [];
  }

  add(x, z, strength, radius = 0.24) {
    if (![x, z, strength, radius].every(Number.isFinite)) return false;
    const event = {
      x,
      z,
      strength: clamp(strength, -1.5, 1.5),
      radius: clamp(radius, 0.04, 1.25),
      age: 0,
    };
    const mergeDistance = Math.max(0.08, Math.min(event.radius, 0.32) * 0.42);
    let nearest = null;
    let nearestDistanceSq = mergeDistance * mergeDistance;

    for (const pending of this.events) {
      if (pending.age > 0.14) continue;
      const dx = pending.x - x;
      const dz = pending.z - z;
      const distanceSq = dx * dx + dz * dz;
      if (distanceSq < nearestDistanceSq) {
        nearest = pending;
        nearestDistanceSq = distanceSq;
      }
    }

    if (nearest) {
      const oldWeight = Math.max(0.05, Math.abs(nearest.strength));
      const newWeight = Math.max(0.05, Math.abs(event.strength));
      const totalWeight = oldWeight + newWeight;
      nearest.x = (nearest.x * oldWeight + x * newWeight) / totalWeight;
      nearest.z = (nearest.z * oldWeight + z * newWeight) / totalWeight;
      nearest.strength = clamp(nearest.strength + event.strength * 0.65, -1.5, 1.5);
      nearest.radius = Math.max(nearest.radius, event.radius);
      return true;
    }

    if (this.events.length >= this.maxEvents) {
      let weakestIndex = 0;
      let weakestScore = Infinity;
      for (let i = 0; i < this.events.length; i++) {
        const candidate = this.events[i];
        const score = Math.abs(candidate.strength) * Math.exp(-candidate.age * this.decay);
        if (score < weakestScore) {
          weakestScore = score;
          weakestIndex = i;
        }
      }
      if (Math.abs(event.strength) <= weakestScore) return false;
      this.events.splice(weakestIndex, 1);
    }

    this.events.push(event);
    return true;
  }

  update(deltaSeconds) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    const delta = Math.min(deltaSeconds, 0.08);
    for (const event of this.events) event.age += delta;
    this.events = this.events.filter((event) => event.age < 2.6);
  }

  sample(x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;
    let height = 0;
    for (const event of this.events) {
      const dx = x - event.x;
      const dz = z - event.z;
      const distance = Math.hypot(dx, dz);
      const waveFront = event.age * this.waveSpeed;
      const width = Math.max(0.12, event.radius * 0.76 + event.age * 0.045);
      const offset = distance - waveFront;
      const normalized = offset / width;
      const envelope = Math.exp(-normalized * normalized * 1.65) * Math.exp(-event.age * this.decay);
      const phase = offset * 17.5;
      const ring = Math.cos(phase) * envelope;
      const core = Math.exp(-(distance * distance) / Math.max(event.radius * event.radius * 2.4, 0.001)) * Math.exp(-event.age * 3.1);
      height += event.strength * (0.028 * ring + 0.009 * core);
    }
    return clamp(height, -0.065, 0.065);
  }

  clear() {
    this.events.length = 0;
  }
}

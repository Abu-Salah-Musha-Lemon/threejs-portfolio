const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Convert a stream tangent into a bounded world-space current vector.
 * The tangent is expected to use { x, z } world coordinates.
 */
export function sampleStreamCurrent(tangent, speed = 0.85) {
  const x = Number(tangent?.x);
  const z = Number(tangent?.z);
  if (!Number.isFinite(x) || !Number.isFinite(z)) return { x: 0, z: 0 };
  const length = Math.hypot(x, z);
  if (length < 1e-6) return { x: 0, z: 0 };
  const magnitude = clamp(Number.isFinite(speed) ? speed : 0, 0, 4);
  return { x: (x / length) * magnitude, z: (z / length) * magnitude };
}

/**
 * Deterministic, bounded waterfall spray emitter. Particles are represented as
 * plain data so their motion can be tested without Three.js or a WebGL context.
 */
export class StreamSprayField {
  constructor({ count = 64, seed = 0x51a7, gravity = 3.2, lifeMin = 0.48, lifeMax = 1.08 } = {}) {
    this.count = Math.max(1, Math.min(256, Math.floor(count)));
    this.gravity = clamp(Number.isFinite(gravity) ? gravity : 3.2, 0.1, 12);
    this.lifeMin = clamp(Number.isFinite(lifeMin) ? lifeMin : 0.48, 0.1, 3);
    this.lifeMax = clamp(Number.isFinite(lifeMax) ? lifeMax : 1.08, this.lifeMin, 3.5);
    this.seed = seed >>> 0;
    this.particles = Array.from({ length: this.count }, () => this.#spawn(true));
  }

  #random() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  #spawn(initial = false) {
    const life = this.lifeMin + this.#random() * (this.lifeMax - this.lifeMin);
    return {
      age: initial ? this.#random() * life : 0,
      life,
      offsetX: (this.#random() - 0.5) * 1.35,
      offsetZ: (this.#random() - 0.5) * 1.35,
      vx: (this.#random() - 0.5) * 0.95,
      vy: 0.65 + this.#random() * 1.45,
      vz: (this.#random() - 0.5) * 0.95,
      x: 0,
      y: 0,
      z: 0,
    };
  }

  update(deltaSeconds, origin, tangent) {
    if (!origin || ![origin.x, origin.y, origin.z].every(Number.isFinite)) return this.particles;
    const dt = Number.isFinite(deltaSeconds) ? clamp(deltaSeconds, 0, 0.05) : 0;
    const current = sampleStreamCurrent(tangent, 0.24);

    for (let i = 0; i < this.particles.length; i++) {
      let particle = this.particles[i];
      if (particle.age >= particle.life) {
        particle = this.#spawn(false);
        this.particles[i] = particle;
      }
      particle.age = Math.min(particle.life, particle.age + dt);
      const age = particle.age;
      particle.x = origin.x + particle.offsetX + (particle.vx + current.x) * age;
      particle.y = origin.y + particle.vy * age - 0.5 * this.gravity * age * age;
      particle.z = origin.z + particle.offsetZ + (particle.vz + current.z) * age;

      // Recycle droplets once they fall back into the impact pool instead of
      // allowing points to travel below the water plane and reappear visibly.
      if (particle.y < origin.y - 0.1) {
        particle = this.#spawn(false);
        this.particles[i] = particle;
        particle.x = origin.x + particle.offsetX;
        particle.y = origin.y;
        particle.z = origin.z + particle.offsetZ;
      }
    }
    return this.particles;
  }
}

/**
 * Weather logic without Three.js or the DOM, so Node can test it.
 *
 * The ideas come from the Code Frames "anime rain" and "anime weather" guides:
 *  - every moment is a pure function of time: hashed values, never Math.random();
 *  - one set of numbers per mood, and every number eases toward the next mood on its own schedule
 *    (the front leads with darkness and mist, rain follows once the sky is dark, rain stops first when leaving);
 *  - lightning is two short pulses and one weak afterflash, never a slow fade and never a white screen.
 */

/** Integer hash to [0, 1). Same inputs always give the same value. */
export function hash(a, b = 0, c = 0, d = 0) {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul((b | 0) + 0x9e37, 0x165667b1) ^ Math.imul((c | 0) + 0x3c6e, 0x9e3779b1) ^ Math.imul((d | 0) + 0x7f4a, 0x85ebca77);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/**
 * rain: 0 dry, 0.35 drizzle, 1 steady, 1.5 downpour (scales drop count and ring count)
 * fog: extra mist, 0 to 1      dark: storm darkness, 0 to 1      wind: gust strength
 * bolt: chance of lightning per window, 0 to 1
 */
export const WEATHERS = {
  clear:   { label: 'CLEAR',   rain: 0,    fog: 0,   dark: 0,   wind: 0.25, bolt: 0 },
  drizzle: { label: 'DRIZZLE', rain: 0.35, fog: 0.25, dark: 0.25, wind: 0.4, bolt: 0 },
  rain:    { label: 'RAIN',    rain: 1,    fog: 0.4, dark: 0.5, wind: 0.7,  bolt: 0 },
  storm:   { label: 'STORM',   rain: 1.5,  fog: 0.45, dark: 0.9, wind: 1.2, bolt: 1 },
  mist:    { label: 'MIST',    rain: 0,    fog: 1,   dark: 0.3, wind: 0.15, bolt: 0 },
};
export const WEATHER_ORDER = ['clear', 'drizzle', 'rain', 'storm', 'mist'];

export const isWeather = (name) => Object.prototype.hasOwnProperty.call(WEATHERS, name);
export const nextWeather = (name) => WEATHER_ORDER[(WEATHER_ORDER.indexOf(name) + 1) % WEATHER_ORDER.length] || 'clear';

/** Seconds per unit change for each number. Darkness and mist lead, wind follows, rain lags behind the front. */
const RATE = { dark: 0.35, fog: 0.3, wind: 0.5, bolt: 1, rainUp: 0.4, rainDown: 0.9 };

const approach = (value, target, step) => (value < target ? Math.min(target, value + step) : Math.max(target, value - step));

/**
 * Moves the current values one step toward the target mood. Mutates and returns `cur`.
 * Rain only starts to build once the sky has reached 80 percent of its target darkness (rain lags the front)
 * and it stops first when the mood clears.
 */
export function morph(cur, target, dt) {
  cur.dark = approach(cur.dark, target.dark, RATE.dark * dt);
  cur.fog = approach(cur.fog, target.fog, RATE.fog * dt);
  cur.wind = approach(cur.wind, target.wind, RATE.wind * dt);
  cur.bolt = approach(cur.bolt, target.bolt, RATE.bolt * dt);
  if (target.rain > cur.rain) {
    const frontArrived = cur.dark >= target.dark * 0.8 - 1e-6;
    if (frontArrived) cur.rain = approach(cur.rain, target.rain, RATE.rainUp * dt);
  } else {
    cur.rain = approach(cur.rain, target.rain, RATE.rainDown * dt);
  }
  return cur;
}

export const makeState = (name = 'clear') => { const w = WEATHERS[name] || WEATHERS.clear; return { rain: w.rain, fog: w.fog, dark: w.dark, wind: w.wind, bolt: w.bolt }; };

/**
 * One gust envelope drives the rain lean, the trees, the grass and the reeds together.
 * Always in [0, 1]. Deterministic in time.
 */
export function gustEnvelope(time) {
  const a = Math.max(0, Math.sin(time * 0.45) * Math.sin(time * 0.17 + 1.3));
  return Math.min(1, a * a * 1.6);
}

export const STRIKE_WINDOW = 7; // seconds, at most one strike per window

/** Start time of the strike inside window `slot`, or null when that window has no strike. */
export function strikeStart(slot, bolt) {
  if (bolt <= 0.001) return null;
  if (hash(slot, 11) > 0.85 * Math.min(1, bolt)) return null;
  return slot * STRIKE_WINDOW + 1 + hash(slot, 12) * 4.5;
}

/**
 * Lightning brightness 0 to 1 at `age` seconds after the strike starts:
 * two pulses on, two off, then one weak afterflash. The pulses are short and the afterflash is dim
 * so the sequence stays well below three strong flashes in a second.
 */
export function boltPulse(age) {
  if (age < 0) return 0;
  if (age < 0.066) return 1;
  if (age < 0.133) return 0;
  if (age < 0.2) return 0.55;
  if (age < 0.5) return 0;
  if (age < 0.6) return 0.12;
  return 0;
}

/** Lightning brightness at absolute `time`. Looks at the current and the previous window, so a strike is never cut off. */
export function lightningAt(time, bolt) {
  const slot = Math.floor(time / STRIKE_WINDOW);
  let v = 0;
  for (let s = slot - 1; s <= slot; s++) {
    const t0 = strikeStart(s, bolt);
    if (t0 !== null) v = Math.max(v, boltPulse(time - t0));
  }
  return v;
}

/** Index of the strike (used to give every bolt its own jagged shape). Returns -1 when none is active. */
export function activeStrike(time, bolt) {
  const slot = Math.floor(time / STRIKE_WINDOW);
  for (let s = slot; s >= slot - 1; s--) {
    const t0 = strikeStart(s, bolt);
    if (t0 !== null && time - t0 >= 0 && time - t0 < 0.6) return s;
  }
  return -1;
}

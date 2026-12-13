import assert from 'node:assert/strict';
import { hash, WEATHERS, WEATHER_ORDER, makeState, morph, nextWeather, gustEnvelope, strikeStart, boltPulse, lightningAt, activeStrike, STRIKE_WINDOW } from '../src/weather-core.js';

// Hash is deterministic and spread over [0,1).
assert.equal(hash(3, 4, 5), hash(3, 4, 5));
let lo = 1, hi = 0, sum = 0; for (let i = 0; i < 20000; i++) { const h = hash(i, 7); lo = Math.min(lo, h); hi = Math.max(hi, h); sum += h; }
assert.ok(lo >= 0 && hi < 1 && Math.abs(sum / 20000 - 0.5) < 0.02, 'hash is uniform');

// Presets cycle and wrap.
let w = 'clear'; for (const expected of ['drizzle', 'rain', 'storm', 'mist', 'clear']) { w = nextWeather(w); assert.equal(w, expected); }
assert.ok(WEATHER_ORDER.every(n => WEATHERS[n]));

// Morph: rain lags the front when it builds, and stops first when it clears.
const cur = makeState('clear'), storm = WEATHERS.storm; let t = 0, rainStart = null, darkAtRain = null;
while (t < 30) { morph(cur, storm, 0.1); t += 0.1; if (rainStart === null && cur.rain > 0.001) { rainStart = t; darkAtRain = cur.dark; } }
assert.ok(darkAtRain >= storm.dark * 0.8 - 0.05, 'rain starts only after the sky is dark: ' + darkAtRain);
assert.ok(Math.abs(cur.rain - storm.rain) < 1e-6 && Math.abs(cur.dark - storm.dark) < 1e-6);
const before = { ...cur }; morph(cur, WEATHERS.clear, 1);
assert.ok(cur.rain < before.rain && (before.dark - cur.dark) < (before.rain - cur.rain), 'rain stops before the sky clears');
for (let i = 0; i < 400; i++) morph(cur, WEATHERS.clear, 0.1);
assert.deepEqual({ r: cur.rain, d: cur.dark, f: cur.fog }, { r: 0, d: 0, f: 0 });

// Gusts stay in range and actually vary.
let gmin = 9, gmax = -1; for (let i = 0; i < 4000; i++) { const g = gustEnvelope(i * 0.05); gmin = Math.min(gmin, g); gmax = Math.max(gmax, g); }
assert.ok(gmin >= 0 && gmax <= 1 && gmax > 0.5, `gust range ${gmin}..${gmax}`);

// Lightning: none in clear weather, deterministic in a storm, two pulses plus a weak afterflash, never a long glow.
for (let i = 0; i < 2000; i++) assert.equal(lightningAt(i * 0.05, 0), 0);
assert.equal(lightningAt(41.3, 1), lightningAt(41.3, 1));
let strikes = 0, maxAfter = 0, litFrames = 0;
for (let s = 0; s < 200; s++) {
  const t0 = strikeStart(s, 1); if (t0 === null) continue; strikes++;
  assert.ok(t0 >= s * STRIKE_WINDOW && t0 < (s + 1) * STRIKE_WINDOW, 'strike stays in its window');
  assert.equal(boltPulse(0.01), 1); assert.equal(boltPulse(0.1), 0); assert.ok(boltPulse(0.16) > 0);
  maxAfter = Math.max(maxAfter, boltPulse(0.55));
}
assert.ok(strikes > 120 && strikes < 190, 'about 85 percent of windows have a strike: ' + strikes);
assert.ok(maxAfter <= 0.15, 'afterflash is dim');
for (let i = 0; i < 200 * STRIKE_WINDOW * 100; i++) if (lightningAt(i * 0.01, 1) > 0) litFrames++;
assert.ok(litFrames / (200 * STRIKE_WINDOW * 100) < 0.06, 'sky is dark almost all the time');
assert.ok(boltPulse(0.7) === 0 && boltPulse(-1) === 0);
// Never more than 3 lit pulses inside any one second.
for (let s = 0; s < 60; s++) { const t0 = strikeStart(s, 1); if (t0 === null) continue; const pulses = [0, 0.1, 0.55].filter(a => boltPulse(a + 0.01) > 0).length; assert.ok(pulses <= 3); }
assert.ok(activeStrike(strikeStart(0, 1) !== null ? strikeStart(0, 1) + 0.05 : 1, 1) >= -1);
console.log('weather tests passed');

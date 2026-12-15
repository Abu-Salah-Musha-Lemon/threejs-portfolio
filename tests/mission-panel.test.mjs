import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

assert.match(html, /id="mission-panel" class="mission-panel collapsed"/);
assert.match(html, /id="mission-toggle"[^>]*aria-expanded="false"/);
assert.match(html, /id="mission-content" class="mission-content"/);
assert.match(html, /id="discovered"/);
assert.doesNotMatch(html, /Discover all four stations to reveal his work/);
assert.match(main, /PANEL_PREF_KEY='lemonverse-mission-panel'/);
assert.match(main, /localStorage\.getItem\(PANEL_PREF_KEY\)!=='expanded'/);
assert.match(main, /localStorage\.setItem\(PANEL_PREF_KEY,v\?'collapsed':'expanded'\)/);
assert.match(main, /mission-toggle-icon/);
assert.match(css, /\.mission-panel\.collapsed \.mission-content\{display:none\}/);
assert.match(css, /\.mission-panel\.collapsed\{width:154px/);
assert.match(packageJson.scripts.test, /mission-panel\.test\.mjs/);

console.log('mission panel tests passed');

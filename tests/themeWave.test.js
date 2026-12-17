import assert from 'node:assert/strict';
import test from 'node:test';
import { themeWave } from '../src/utils/useTheme.js';

test('the theme circle just clears every corner without changing its center', () => {
  for (const [width, height, x, y] of [
    [1366, 768, 1291.36, 38],
    [2560, 1080, 1980, 38],
    [820, 1180, 780, 32],
    [390, 844, 354, 138],
    [1024, 768, 20, 745],
  ]) {
    const [start, end] = themeWave(width, height, x, y);
    const [, radius, left, top] = end.match(/^circle\(([\d.]+)% at ([\d.]+)% ([\d.]+)%\)$/);
    assert.equal(start, `circle(0% at ${left}% ${top}%)`);
    assert.ok(Math.abs(width * left / 100 - x) < .01);
    assert.ok(Math.abs(height * top / 100 - y) < .01);
    const pixels = radius / 100 * Math.sqrt((width ** 2 + height ** 2) / 2);
    const distances = [0, width].flatMap(cx => [0, height].map(cy => Math.hypot(cx - x, cy - y)));
    const margin = pixels - Math.max(...distances);
    assert.ok(margin > 0 && margin < 3, `${width}×${height} has ${margin}px of overshoot`);
  }
});

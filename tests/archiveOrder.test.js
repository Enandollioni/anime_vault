import assert from 'node:assert/strict';
import test from 'node:test';
import { compareArchiveOrder } from '../src/utils/archiveOrder.js';

test('archive order groups by status and sorts each bucket by score descending', () => {
  const items = [
    { id: 10, status: 'dropped', score: 0 },
    { id: 9, status: 'completed', score: 0 },
    { id: 8, status: 'completed', score: 10.89 },
    { id: 7, status: 'planned', score: 0 },
    { id: 6, status: 'watching', score: 0 },
    { id: 5, status: 'watching', score: 10.0 },
    { id: 4, status: 'on_hold', score: 0 },
    { id: 3, status: 'completed', score: 10.99 },
    { id: 2, status: 'completed', score: 10.9 },
    { id: 1, status: 'completed', score: 8.0 },
  ];

  const sorted = [...items].sort(compareArchiveOrder);
  assert.deepEqual(sorted.map(x => x.id), [3, 2, 8, 1, 5, 6, 7, 9, 4, 10]);
});

test('archive order preserves original relative order on equal status and score', () => {
  const items = [
    { id: 5, status: 'completed', score: 10.89 },
    { id: 6, status: 'completed', score: 10.89 },
    { id: 450, status: 'completed', score: 10.9 },
    { id: 3, status: 'completed', score: 10.92 },
  ];

  const sorted = [...items].sort(compareArchiveOrder);
  assert.deepEqual(sorted.map(x => x.id), [3, 450, 5, 6]);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SegmentTree } from '../src/index.js';

test('sum segment tree with range add and range sum', () => {
  const st = new SegmentTree(
    8,
    (a, b) => a + b,
    0,
    (value, tag, len) => value + tag * len,
    (newTag, oldTag) => newTag + oldTag
  );

  // initial tree is all zeros
  assert.equal(st.query(0, 8), 0);
  assert.equal(st.query(2, 5), 0);

  st.update(1, 4, 5);
  assert.equal(st.query(0, 8), 15);
  assert.equal(st.query(1, 4), 15);
  assert.equal(st.query(0, 1), 0);
  assert.equal(st.query(4, 8), 0);

  st.update(2, 6, 3);
  // positions 1,2,3 had 5; positions 2,3,4,5 get +3
  // values: [0,5,8,8,3,3,0,0]
  assert.equal(st.query(0, 8), 27);
  assert.equal(st.query(2, 5), 19);
  assert.equal(st.query(0, 2), 5);
  assert.equal(st.query(5, 8), 3);
});

test('min segment tree with range assign and range min', () => {
  const st = new SegmentTree(
    6,
    (a, b) => Math.min(a, b),
    Infinity,
    (value, tag, _len) => tag,
    (newTag, _oldTag) => newTag
  );

  st.update(0, 6, 10);
  assert.equal(st.query(0, 6), 10);
  assert.equal(st.query(1, 3), 10);

  st.update(2, 5, 3);
  // values: [10,10,3,3,3,10]
  assert.equal(st.query(0, 6), 3);
  assert.equal(st.query(0, 2), 10);
  assert.equal(st.query(2, 5), 3);
  assert.equal(st.query(3, 6), 3);

  st.update(1, 4, 7);
  // values: [10,7,7,7,3,10]
  assert.equal(st.query(0, 6), 3);
  assert.equal(st.query(1, 4), 7);
  assert.equal(st.query(2, 6), 3);
});

test('empty range queries return identity', () => {
  const st = new SegmentTree(
    4,
    (a, b) => a + b,
    0,
    (v, tag, len) => v + tag * len,
    (nt, ot) => nt + ot
  );
  st.update(0, 4, 2);
  assert.equal(st.query(2, 2), 0);
  assert.equal(st.query(0, 0), 0);
  assert.equal(st.query(4, 4), 0);
});

test('update with empty range is a no-op', () => {
  const st = new SegmentTree(
    4,
    (a, b) => a + b,
    0,
    (v, tag, len) => v + tag * len,
    (nt, ot) => nt + ot
  );
  st.update(2, 2, 100);
  assert.equal(st.query(0, 4), 0);
});

test('invalid ranges throw RangeError', () => {
  const st = new SegmentTree(
    4,
    (a, b) => a + b,
    0,
    (v, tag, len) => v + tag * len,
    (nt, ot) => nt + ot
  );
  assert.throws(() => st.update(-1, 2, 1), RangeError);
  assert.throws(() => st.update(0, 5, 1), RangeError);
  assert.throws(() => st.update(3, 2, 1), RangeError);
  assert.throws(() => st.query(-1, 2), RangeError);
  assert.throws(() => st.query(0, 5), RangeError);
  assert.throws(() => st.query(3, 2), RangeError);
});

test('non-power-of-two size', () => {
  const st = new SegmentTree(
    5,
    (a, b) => a + b,
    0,
    (v, tag, len) => v + tag * len,
    (nt, ot) => nt + ot
  );
  st.update(0, 5, 1);
  assert.equal(st.query(0, 5), 5);
  st.update(1, 4, 2);
  // values: [1,3,3,3,1]
  assert.equal(st.query(0, 5), 11);
  assert.equal(st.query(1, 4), 9);
  assert.equal(st.query(0, 1), 1);
  assert.equal(st.query(4, 5), 1);
});

test('zero-size segment tree', () => {
  const st = new SegmentTree(
    0,
    (a, b) => a + b,
    0,
    (v, tag, len) => v + tag * len,
    (nt, ot) => nt + ot
  );
  assert.equal(st.query(0, 0), 0);
  st.update(0, 0, 5);
  assert.equal(st.query(0, 0), 0);
});

test('lazy tags compose correctly with overlapping updates', () => {
  const st = new SegmentTree(
    6,
    (a, b) => a + b,
    0,
    (v, tag, len) => v + tag * len,
    (nt, ot) => nt + ot
  );
  st.update(0, 6, 1);
  st.update(1, 5, 2);
  st.update(2, 4, 3);
  // values: [1,3,6,6,3,1]
  assert.equal(st.query(0, 6), 20);
  assert.equal(st.query(2, 4), 12);
  assert.equal(st.query(1, 5), 18);
  assert.equal(st.query(0, 1), 1);
  assert.equal(st.query(5, 6), 1);
});

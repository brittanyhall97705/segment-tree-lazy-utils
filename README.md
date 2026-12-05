# segment-tree-lazy-utils

A zero-dependency ES module implementing a segment tree with lazy propagation for associative operations, supporting range updates and range queries.

## Usage

```js
import { SegmentTree } from 'segment-tree-lazy-utils';

// Sum tree: values are numbers, identity is 0.
const st = new SegmentTree(
  8,
  (a, b) => a + b,                // combine
  0,                              // identity
  (value, tag, len) => value + tag * len, // apply tag to node value
  (newTag, oldTag) => newTag + oldTag     // compose tags
);

st.update(1, 4, 5); // add 5 to indices 1..3 (half-open [1, 4))
console.log(st.query(0, 8)); // 15
console.log(st.query(2, 5)); // 10
```

## Why this library exists

Lazy propagation segment trees are a standard technique but are fiddly to get right for arbitrary associative operations. This library exposes a single generic class that takes the operation and its lazy-tag algebra as arguments, so you can use it for sums, minima, maxima, or any associative monoid without rewriting the tree logic. The trade-off is that you must supply four functions (`combine`, `identity`, `apply`, `compose`) instead of using a fixed operation; in return the implementation is small and has no dependencies.

## Edge cases and decisions

- **Half-open intervals.** Ranges are `[l, r)`: `l` inclusive, `r` exclusive. This is stated once and tested throughout. Empty ranges (`l === r`) are valid: `query` returns the identity, `update` is a no-op.
- **Non-power-of-two sizes.** The tree is padded to the next power of two. Leaves beyond `n` are never updated or queried, and their values remain the identity. This is handled internally by the segment-length calculation.
- **Zero-size tree.** `new SegmentTree(0, ...)` is allowed; `query(0, 0)` returns the identity and `update(0, 0, tag)` does nothing.
- **Invalid ranges** (`l < 0`, `r > n`, or `l > r`) throw a `RangeError`.
- **Tag composition order.** When a new tag is applied to a node that already has a pending tag, the new tag is composed with the old one via `compose(newTag, oldTag)`. This matches the common convention where the new update is applied after the old one. For commutative tags (such as addition) the order does not matter; for non-commutative tags you must pass a `compose` that respects the order.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.


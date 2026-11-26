export class SegmentTree {
  /**
   * @param {number} n - number of leaves
   * @param {function} combine - associative binary operation (a, b) => result
   * @param {*} identity - identity element for combine
   * @param {function} apply - apply a lazy tag to a node value: (value, tag, length) => newValue
   * @param {function} compose - compose two lazy tags: (newTag, oldTag) => combinedTag
   */
  constructor(n, combine, identity, apply, compose) {
    if (!Number.isInteger(n) || n < 0) {
      throw new RangeError('n must be a non-negative integer');
    }
    this.n = n;
    this.combine = combine;
    this.identity = identity;
    this.apply = apply;
    this.compose = compose;

    // Size is the smallest power of two >= n, but at least 1.
    this.size = 1;
    while (this.size < n) this.size <<= 1;

    // tree[i] holds the aggregate for the segment of length segLen(i).
    this.tree = new Array(2 * this.size).fill(identity);
    // lazy[i] holds the pending tag for node i, or null if none.
    this.lazy = new Array(2 * this.size).fill(null);
  }

  /**
   * Length of the segment covered by node i.
   * Leaves are at indices [size, size+n); internal nodes cover powers of two.
   */
  _segLen(i) {
    // Shift right until we reach a leaf level; each shift doubles the segment length.
    let len = 1;
    let node = i;
    while (node < this.size) {
      len <<= 1;
      node <<= 1;
    }
    return len;
  }

  /** Push the lazy tag at node i down to its children. */
  _push(i) {
    const tag = this.lazy[i];
    if (tag === null) return;
    const left = 2 * i;
    const right = 2 * i + 1;
    // Apply to children only if they exist within the array bounds.
    if (left < this.tree.length) {
      const leftLen = this._segLen(left);
      this.tree[left] = this.apply(this.tree[left], tag, leftLen);
      this.lazy[left] = this.lazy[left] === null ? tag : this.compose(tag, this.lazy[left]);
    }
    if (right < this.tree.length) {
      const rightLen = this._segLen(right);
      this.tree[right] = this.apply(this.tree[right], tag, rightLen);
      this.lazy[right] = this.lazy[right] === null ? tag : this.compose(tag, this.lazy[right]);
    }
    this.lazy[i] = null;
  }

  /** Recompute node i from its children. */
  _pull(i) {
    this.tree[i] = this.combine(this.tree[2 * i], this.tree[2 * i + 1]);
  }

  /**
   * Apply a range update to [l, r) with the given tag.
   * Uses half-open interval [l, r).
   */
  update(l, r, tag) {
    if (l < 0 || r > this.n || l > r) {
      throw new RangeError('invalid update range');
    }
    if (l === r) return;
    this._update(1, 0, this.size, l, r, tag);
  }

  _update(node, nodeL, nodeR, l, r, tag) {
    if (r <= nodeL || nodeR <= l) return;
    if (l <= nodeL && nodeR <= r) {
      const len = nodeR - nodeL;
      this.tree[node] = this.apply(this.tree[node], tag, len);
      this.lazy[node] = this.lazy[node] === null ? tag : this.compose(tag, this.lazy[node]);
      return;
    }
    this._push(node);
    const mid = (nodeL + nodeR) >> 1;
    this._update(2 * node, nodeL, mid, l, r, tag);
    this._update(2 * node + 1, mid, nodeR, l, r, tag);
    this._pull(node);
  }

  /**
   * Query the aggregate over [l, r).
   * Uses half-open interval [l, r).
   */
  query(l, r) {
    if (l < 0 || r > this.n || l > r) {
      throw new RangeError('invalid query range');
    }
    if (l === r) return this.identity;
    return this._query(1, 0, this.size, l, r);
  }

  _query(node, nodeL, nodeR, l, r) {
    if (r <= nodeL || nodeR <= l) return this.identity;
    if (l <= nodeL && nodeR <= r) {
      return this.tree[node];
    }
    this._push(node);
    const mid = (nodeL + nodeR) >> 1;
    const left = this._query(2 * node, nodeL, mid, l, r);
    const right = this._query(2 * node + 1, mid, nodeR, l, r);
    return this.combine(left, right);
  }
}

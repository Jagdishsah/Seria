/* Rule 90 on a sixteen-cell ring. No recorded history is needed to enumerate ancestors. */
(function (root) {
  'use strict';
  const N = 16, MASK = (1 << N) - 1;
  function check(row) {
    if (!Number.isInteger(row) || row < 0 || row > MASK) throw new RangeError('Expected a 16-bit unsigned row');
  }
  function forward(row) {
    check(row);
    return (((row << 1) | (row >>> 15)) ^ ((row >>> 1) | (row << 15))) & MASK;
  }
  function ancestors(observed) {
    check(observed);
    const results = [];
    for (let seed = 0; seed < 4; seed++) {
      let candidate = seed;
      // y[i] = x[i-1] XOR x[i+1]. Fix x[0], x[1]; propagate.
      for (let i = 1; i < N - 1; i++) {
        const next = ((observed >>> i) ^ (candidate >>> (i - 1))) & 1;
        candidate |= next << (i + 1);
      }
      if (forward(candidate) === observed) results.push(candidate);
    }
    return results;
  }
  function bits(row) {
    check(row);
    return Array.from({length:N}, (_, i) => (row >>> i) & 1);
  }
  function flip(row, index) {
    check(row);
    if (!Number.isInteger(index) || index < 0 || index >= N) throw new RangeError('Cell index outside ring');
    return row ^ (1 << index);
  }
  function reversibleForward(previous, now) {
    check(previous); check(now);
    return [now, previous ^ forward(now)];
  }
  function reversibleBackward(previous, now) {
    check(previous); check(now);
    return [now ^ forward(previous), previous];
  }
  const api = {N, MASK, forward, ancestors, bits, flip, reversibleForward, reversibleBackward};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Pasts = api;
})(globalThis);

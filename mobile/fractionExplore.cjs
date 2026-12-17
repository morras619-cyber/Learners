// Presentation-only exploration; never used for marking or learner evidence.
function subdivide(n, d, factor) {
  if (
    !Number.isInteger(n) ||
    !Number.isInteger(d) ||
    d < 1 ||
    n < 0 ||
    n > d ||
    ![1, 2, 4].includes(factor) ||
    d * factor > 32
  )
    return null;
  return { n: n * factor, d: d * factor };
}
function dotCounts(rows, cols, selected) {
  if (
    !Number.isInteger(rows) ||
    !Number.isInteger(cols) ||
    rows < 1 ||
    rows > 10 ||
    cols < 1 ||
    cols > 10 ||
    !Number.isInteger(selected) ||
    selected < 0 ||
    selected > rows
  )
    return null;
  return { selected, totalRows: rows, dots: selected * cols, totalDots: rows * cols };
}
module.exports = { subdivide, dotCounts };

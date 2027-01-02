// Local milliseconds. Negative time is a short idle glance. Zero is the perch.
// Positions use the balcony illustration's 1536 x 1024 coordinate system.
const perch = [910, 821, 1];
const path = [
  [-2000, ...perch],
  [-1450, ...perch],
  [-1300, 910, 831, 1],
  [-600, 910, 831, 1],
  [-450, ...perch],
  [0, ...perch],
  [120, 910, 842, 1],
  [200, 905, 866, 1],
  [300, 870, 782, 0.94],
  [440, 811, 700, 0.78],
  [620, 716, 630, 0.58],
  [820, 625, 602, 0.41],
  [1060, 510, 590, 0.31],
  [1400, 342, 546, 0.24],
  [1730, 170, 490, 0.19],
  [2100, -80, 448, 0.16],
  // Re-enter from the treehouse side after a moment out of sight.
  [3000, 1616, 600, 0.18],
  [3290, 1420, 638, 0.26],
  [3630, 1234, 677, 0.44],
  [3850, 1120, 679, 0.6],
  [4070, 1012, 707, 0.78],
  [4210, 950, 761, 0.9],
  [4370, 915, 818, 0.99],
  [4440, 910, 840, 1],
  [4500, 910, 832, 1],
  [4690, ...perch],
];
const frames = [
  [-2000, "sing"],
  [-1380, "look"],
  [-530, "sing"],
  [90, "look"],
  [165, "spring"],
];
function beat(start, end) {
  for (let t = start, i = 0; t < end; t += 65, i++) {
    frames.push([t, i % 2 ? "down" : "up"]);
  }
}
beat(235, 2100);
beat(3000, 4210);
frames.push([4210, "land"], [4450, "look"], [4590, "sing"]);

// Hold each drawing until its replacement. Native interpolation keeps the
// wingbeats synchronised with the flight even when JS is busy.
function exposure(name) {
  const changes = [[frames[0][0], Number(frames[0][1] === name)]];
  for (const [ms, pose] of frames.slice(1)) {
    const last = changes[changes.length - 1][1];
    if (last !== Number(pose === name)) changes.push([ms - 1, last], [ms, 1 - last]);
  }
  return changes;
}
const delay = () => 30000 + Math.floor(Math.random() * 30000);
module.exports = { path, exposure, delay };

import React from "react";
import { View, Text } from "react-native";
const {
  drawnPoints,
  rightAngleMark,
  shapes,
  anglePoint,
  edges,
  sideLabels,
  transformPoints,
  turned,
  pieSectors,
} = require("./visualGeometry.cjs");
const ink = "#193C38";
const teal = "#105B56";
const coral = "#E98270";
function Segment({ a, b, color = ink, thickness = 2 }) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  return (
    <View
      style={{
        position: "absolute",
        left: a[0],
        top: a[1] - thickness / 2,
        width: Math.hypot(dx, dy),
        height: thickness,
        backgroundColor: color,
        transformOrigin: "left center",
        transform: [{ rotate: (Math.atan2(dy, dx) * 180) / Math.PI + "deg" }],
      }}
    />
  );
}
function Outline({ points, color = ink }) {
  return edges(points).map(([a, b], i) => <Segment key={i} a={a} b={b} color={color} />);
}
function Mark({ x, y, color = ink }) {
  return (
    <View
      style={{
        position: "absolute",
        left: x - 3,
        top: y - 3,
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: color,
      }}
    />
  );
}
/** A mirror line in short pieces. */
const dashes = ([a, b]) =>
  Array.from({ length: 13 }, (_, i) =>
    [i / 13, (i + 0.5) / 13].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]),
  );
function Arrow({ a, b }) {
  const back = Math.atan2(a[1] - b[1], a[0] - b[0]);
  const tip = (by) => [b[0] + 14 * Math.cos(back + by), b[1] + 14 * Math.sin(back + by)];
  return (
    <>
      <Segment a={a} b={b} color={coral} />
      <Segment a={b} b={tip(0.5)} color={coral} />
      <Segment a={b} b={tip(-0.5)} color={coral} />
    </>
  );
}
function Frame({ children, width = 240, height = 190 }) {
  return (
    <View style={{ width, height, alignSelf: "center", position: "relative" }}>{children}</View>
  );
}
function Ring({ color = ink, thickness = 2, radius = 65 }) {
  return (
    <View
      style={{
        position: "absolute",
        left: 100 - radius,
        top: 80 - radius,
        width: 2 * radius,
        height: 2 * radius,
        borderRadius: radius,
        borderWidth: thickness,
        borderColor: color,
      }}
    />
  );
}
// A wedge is the intersection of two rotated semicircles. Split larger wedges at 180 degrees.
// The visible radius is 85, with the sector starting at twelve o'clock.
function PieWedge({ start, sweep, color }) {
  const half = (a, angle, key) => (
    <View
      key={key}
      pointerEvents="none"
      style={{
        position: "absolute",
        left: 15,
        top: 15,
        width: 170,
        height: 170,
        transform: [{ rotate: a + "deg" }],
      }}
    >
      <View
        style={{
          position: "absolute",
          left: 85,
          top: 0,
          width: 85,
          height: 170,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: -85,
            top: 0,
            width: 170,
            height: 170,
            transform: [{ rotate: angle - 180 + "deg" }],
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 85,
              top: 0,
              width: 85,
              height: 170,
              borderTopRightRadius: 85,
              borderBottomRightRadius: 85,
              backgroundColor: color,
            }}
          />
        </View>
      </View>
    </View>
  );
  return sweep <= 180 ? (
    half(start, sweep, 0)
  ) : (
    <>
      {half(start, 180, 0)}
      {half(start + 180, sweep - 180, 1)}
    </>
  );
}
export default function GeometryVisual({ v }) {
  if (v.kind === "pie") {
    const sectors = pieSectors(v.slices);
    if (!sectors) return null;
    const palette = ["#105B56", "#FFB84D", "#8B80E8", "#E98270"];
    const point = (degrees, r) => [
      100 + r * Math.sin((degrees * Math.PI) / 180),
      100 - r * Math.cos((degrees * Math.PI) / 180),
    ];
    return (
      <Frame width={200} height={200}>
        {sectors.map((s) => (
          <PieWedge key={s.index} start={s.start} sweep={s.sweep} color={palette[s.index % 4]} />
        ))}
        {sectors.flatMap((s) =>
          Array.from({ length: s.parts }, (_, i) => (
            <Segment
              key={s.index + ":" + i}
              a={[100, 100]}
              b={point(s.start + i * s.unit, 85)}
              color="white"
              thickness={1}
            />
          )),
        )}
        {sectors.map((s) => {
          const [x, y] = point(s.start + s.sweep / 2, 52);
          return (
            <Text
              key={s.index}
              style={{
                position: "absolute",
                left: x - 27,
                top: y - 10,
                width: 54,
                textAlign: "center",
                fontSize: 12,
                fontWeight: "bold",
                color: s.index % 4 === 0 ? "white" : ink,
              }}
            >
              {s.label}
            </Text>
          );
        })}
      </Frame>
    );
  }
  if (v.kind === "shape") {
    if (v.shape === "circle")
      return (
        <Frame width={200} height={160}>
          <Ring color={teal} radius={v.small ? 39 : 65} />
        </Frame>
      );
    if (!shapes[v.shape]) return null;
    const points = drawnPoints(v.shape, v);
    return (
      <Frame>
        <View style={{ position: "absolute", left: 20, top: 15, width: 200, height: 160 }}>
          <Outline points={points} color={teal} />
          {v.shape === "rightTriangle" &&
            edges(rightAngleMark(points))
              .slice(0, 2)
              .map(([a, b], i) => <Segment key={"r" + i} a={a} b={b} />)}
          {sideLabels(v.shape, v.sideLabels).map(({ label, x, y }, i) => (
            <Text
              key={i}
              style={{
                position: "absolute",
                left: x - 28,
                top: y - 9,
                width: 56,
                textAlign: "center",
                fontSize: 12,
                color: ink,
              }}
            >
              {label}
            </Text>
          ))}
        </View>
      </Frame>
    );
  }
  if (v.kind === "angle") {
    if (!Number.isFinite(v.degrees) || v.degrees < 0 || v.degrees > 360) return null;
    const origin = [100, 80],
      end = anglePoint(v.degrees);
    const points = Array.from({ length: Math.max(2, Math.ceil(v.degrees / 8) + 1) }, (_, i) =>
      anglePoint((v.degrees * i) / Math.max(1, Math.ceil(v.degrees / 8)), 24),
    );
    return (
      <Frame width={200} height={160}>
        <Segment a={origin} b={[165, 80]} thickness={3} />
        <Segment a={origin} b={end} thickness={3} />
        {v.degrees === 90 ? (
          <>
            <Segment a={[116, 80]} b={[116, 64]} color={coral} />
            <Segment a={[116, 64]} b={[100, 64]} color={coral} />
          </>
        ) : (
          points.slice(1).map((p, i) => <Segment key={i} a={points[i]} b={p} color={coral} />)
        )}
        <Mark x={100} y={80} />
      </Frame>
    );
  }
  if (v.kind === "circle") {
    if (!["centre", "radius", "diameter", "circumference", "chord"].includes(v.part)) return null;
    const line =
      v.part === "radius"
        ? [
            [100, 80],
            [146, 34],
          ]
        : v.part === "diameter"
          ? [
              [35, 80],
              [165, 80],
            ]
          : v.part === "chord"
            ? [
                [44, 112],
                [156, 112],
              ]
            : null;
    // The same picture turned (the website: rotate about the centre).
    const [from, to] = (line ?? []).map((p) => turned(p, v.turn ?? 0, [100, 80]));
    return (
      <Frame width={200} height={160}>
        <Ring
          color={v.part === "circumference" ? coral : ink}
          thickness={v.part === "circumference" ? 5 : 2}
        />
        {line && <Segment a={from} b={to} color={coral} thickness={4} />}
        <Mark x={100} y={80} color={v.part === "centre" ? coral : ink} />
      </Frame>
    );
  }
  if (v.kind === "transform") {
    if (!["translation", "rotation", "reflection"].includes(v.move)) return null;
    const { before, after, arrow, mirror, centre } = transformPoints(v.move, v.look);
    return (
      <Frame width={230} height={170}>
        <Outline points={before} color={teal} />
        <Outline points={after} color={coral} />
        {mirror && dashes(mirror).map(([a, b], i) => <Segment key={i} a={a} b={b} color={ink} />)}
        {centre && <Mark x={centre[0]} y={centre[1]} color={coral} />}
        {arrow && <Arrow a={arrow[0]} b={arrow[1]} />}
      </Frame>
    );
  }
  if (v.kind === "lines") {
    // Turned: the same drawing in a square frame, turned about its own middle (as the website).
    const middle = { parallel: 62.5, perpendicular: 67.5, segment: 40, ray: 40, line: 40 }[v.lines];
    if (v.turn && middle)
      return (
        <Frame width={200} height={200}>
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 100 - middle,
              width: 200,
              height: 2 * middle,
              transform: [{ rotate: v.turn + "deg" }],
            }}
          >
            {GeometryVisual({ v: { ...v, turn: 0 } })}
          </View>
        </Frame>
      );
    const arrow = (x, y, dir) => (
      <>
        <Segment a={[x, y]} b={[x - 12 * dir, y - 7]} />
        <Segment a={[x, y]} b={[x - 12 * dir, y + 7]} />
      </>
    );
    if (v.lines === "parallel")
      return (
        <Frame width={200} height={120}>
          {[35, 90].map((y) => (
            <React.Fragment key={y}>
              <Segment a={[20, y]} b={[180, y]} />
              {arrow(180, y, 1)}
              {arrow(20, y, -1)}
            </React.Fragment>
          ))}
        </Frame>
      );
    if (v.lines === "perpendicular")
      return (
        <Frame width={200} height={150}>
          <Segment a={[20, 120]} b={[180, 120]} />
          <Segment a={[100, 15]} b={[100, 120]} />
          <Segment a={[100, 104]} b={[116, 104]} color={coral} />
          <Segment a={[116, 104]} b={[116, 120]} color={coral} />
        </Frame>
      );
    if (!["segment", "ray", "line"].includes(v.lines)) return null;
    return (
      <Frame width={200} height={80}>
        <Segment a={[30, 40]} b={[170, 40]} />
        {v.lines === "line" ? arrow(30, 40, -1) : <Mark x={30} y={40} />}{" "}
        {v.lines === "segment" ? <Mark x={170} y={40} /> : arrow(170, 40, 1)}
      </Frame>
    );
  }
  if (v.kind === "solid" || v.kind === "cuboid") {
    const solid = v.kind === "cuboid" ? "rectangularPrism" : v.solid;
    const box = (l, w, h, cubes) => {
      if (![l, w, h].every((n) => Number.isFinite(n) && n > 0 && n <= 1000)) return null;
      if (cubes && ![l, w, h].every((n) => Number.isInteger(n) && n <= 20)) return null;
      const unit = Math.min(130 / (l + w * 0.5), 100 / (h + w * 0.5), 30);
      const L = l * unit,
        H = h * unit,
        dx = (w * unit) / 2,
        dy = (w * unit) / 2;
      const x = 25,
        y = 15 + dy;
      const a = [x, y],
        b = [x + L, y],
        c = [x + L, y + H],
        d = [x, y + H];
      const shift = ([px, py]) => [px + dx, py - dy];
      return (
        <Frame width={240} height={175}>
          <Outline points={[a, b, c, d]} color={teal} />
          <Outline points={[a, shift(a), shift(b), b]} color={teal} />
          <Outline points={[b, shift(b), shift(c), c]} color={teal} />
          {cubes &&
            Array.from({ length: l - 1 }, (_, i) => {
              const p = [x + (i + 1) * unit, y];
              return (
                <React.Fragment key={"l" + i}>
                  <Segment a={p} b={[p[0], y + H]} color={teal} />
                  <Segment a={p} b={shift(p)} color={teal} />
                </React.Fragment>
              );
            })}
          {cubes &&
            Array.from({ length: h - 1 }, (_, i) => {
              const p = [x + L, y + (i + 1) * unit];
              return (
                <React.Fragment key={"h" + i}>
                  <Segment a={[x, p[1]]} b={p} color={teal} />
                  <Segment a={p} b={shift(p)} color={teal} />
                </React.Fragment>
              );
            })}
          {cubes &&
            Array.from({ length: w - 1 }, (_, i) => {
              const offset = ((i + 1) * unit) / 2;
              return (
                <React.Fragment key={"w" + i}>
                  <Segment
                    a={[x + offset, y - offset]}
                    b={[x + L + offset, y - offset]}
                    color={teal}
                  />
                  <Segment
                    a={[x + L + offset, y - offset]}
                    b={[x + L + offset, y + H - offset]}
                    color={teal}
                  />
                </React.Fragment>
              );
            })}
          {v.kind === "cuboid" && !cubes && (
            <>
              <Text
                style={{
                  position: "absolute",
                  left: x,
                  top: y + H + 4,
                  width: L,
                  textAlign: "center",
                  color: ink,
                  fontSize: 12,
                }}
              >
                {l} cm
              </Text>
              <Text
                style={{
                  position: "absolute",
                  left: x + L + dx + 4,
                  top: y + H / 2 - dy / 2 - 8,
                  color: ink,
                  fontSize: 12,
                }}
              >
                {h} cm
              </Text>
              <Text
                style={{
                  position: "absolute",
                  left: x + L + dx / 2,
                  top: y + H - dy / 2 + 5,
                  color: ink,
                  fontSize: 12,
                }}
              >
                {w} cm
              </Text>
            </>
          )}
        </Frame>
      );
    };
    if (v.kind === "cuboid") return box(v.l, v.w, v.h, v.cubes);
    if (solid === "cube") return box(3, 3, 3, false);
    if (solid === "rectangularPrism") return box(5, 2, 3, false);
    if (solid === "sphere")
      return (
        <Frame width={200} height={160}>
          <Ring color={teal} />
          <View
            style={{
              position: "absolute",
              left: 35,
              top: 62,
              width: 130,
              height: 36,
              borderRadius: 65,
              borderWidth: 1,
              borderColor: teal,
            }}
          />
        </Frame>
      );
    if (solid === "cylinder" || solid === "cone") {
      const cone = solid === "cone";
      return (
        <Frame width={200} height={160}>
          {cone ? (
            <>
              <Segment a={[100, 15]} b={[40, 128]} color={teal} />
              <Segment a={[100, 15]} b={[160, 128]} color={teal} />
            </>
          ) : (
            <>
              <View
                style={{
                  position: "absolute",
                  left: 40,
                  top: 17,
                  width: 120,
                  height: 30,
                  borderRadius: 60,
                  borderWidth: 2,
                  borderColor: teal,
                }}
              />
              <Segment a={[40, 32]} b={[40, 128]} color={teal} />
              <Segment a={[160, 32]} b={[160, 128]} color={teal} />
            </>
          )}
          <View
            style={{
              position: "absolute",
              left: 40,
              top: 113,
              width: 120,
              height: 30,
              borderRadius: 60,
              borderWidth: 2,
              borderColor: teal,
            }}
          />
        </Frame>
      );
    }
    if (solid === "triangularPrism")
      return (
        <Frame width={200} height={160}>
          <Outline
            points={[
              [20, 140],
              [80, 140],
              [50, 80],
            ]}
            color={teal}
          />
          <Outline
            points={[
              [50, 80],
              [150, 40],
              [180, 100],
              [80, 140],
            ]}
            color={teal}
          />
          <Segment a={[20, 140]} b={[120, 100]} color={teal} />
          <Segment a={[120, 100]} b={[180, 100]} color={teal} />
          <Segment a={[120, 100]} b={[150, 40]} color={teal} />
        </Frame>
      );
    if (solid === "squarePyramid")
      return (
        <Frame width={200} height={160}>
          <Outline
            points={[
              [30, 135],
              [130, 135],
              [170, 108],
              [70, 108],
            ]}
            color={teal}
          />
          {[
            [30, 135],
            [130, 135],
            [170, 108],
            [70, 108],
          ].map((p, i) => (
            <Segment key={i} a={[100, 15]} b={p} color={teal} />
          ))}
        </Frame>
      );
    if (solid === "tetrahedron")
      return (
        <Frame width={200} height={160}>
          <Outline
            points={[
              [25, 135],
              [150, 140],
              [175, 100],
            ]}
            color={teal}
          />
          {[
            [25, 135],
            [150, 140],
            [175, 100],
          ].map((p, i) => (
            <Segment key={i} a={[95, 15]} b={p} color={teal} />
          ))}
        </Frame>
      );
    return null;
  }
  if (v.kind === "stickPattern") {
    if (
      !Array.isArray(v.stages) ||
      !v.stages.every((n) => Number.isInteger(n) && n > 0 && n <= 10) ||
      !["squares", "triangles", "dotSquares"].includes(v.pattern)
    )
      return null;
    return (
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
        {v.stages.map((n, i) => {
          const u = 20;
          return (
            <View key={i} style={{ alignItems: "center", gap: 4 }}>
              <Frame
                width={v.pattern === "triangles" ? ((n + 1) * u) / 2 + 4 : n * u + 4}
                height={v.pattern === "dotSquares" ? n * u + 4 : u + 4}
              >
                {v.pattern === "dotSquares"
                  ? Array.from({ length: n * n }, (_, j) => (
                      <Mark
                        key={j}
                        x={(j % n) * u + u / 2}
                        y={Math.floor(j / n) * u + u / 2}
                        color={teal}
                      />
                    ))
                  : Array.from({ length: n }, (_, j) =>
                      v.pattern === "squares" ? (
                        <Outline
                          key={j}
                          points={[
                            [j * u + 2, 2],
                            [(j + 1) * u + 2, 2],
                            [(j + 1) * u + 2, u + 2],
                            [j * u + 2, u + 2],
                          ]}
                          color={teal}
                        />
                      ) : (
                        <Outline
                          key={j}
                          points={[
                            [(j * u) / 2 + 2, j % 2 ? 2 : u + 2],
                            [((j + 1) * u) / 2 + 2, j % 2 ? u + 2 : 2],
                            [((j + 2) * u) / 2 + 2, j % 2 ? 2 : u + 2],
                          ]}
                          color={teal}
                        />
                      ),
                    )}
              </Frame>
              <Text style={{ color: ink, fontSize: 14 }}>{n}</Text>
            </View>
          );
        })}
      </View>
    );
  }
  return null;
}

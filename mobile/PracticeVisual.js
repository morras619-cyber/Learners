import React from "react";
import GeometryVisual from "./GeometryVisual";
import { View, Text, StyleSheet } from "react-native";
const { looseGroups, barWidth, pictureFits } = require("./lessonPictures.cjs");

const colours = ["#105B56", "#FFB84D", "#8B80E8", "#E98270"];
export const things = {
  apple: "🍎",
  star: "⭐",
  fish: "🐟",
  ball: "⚽",
  flower: "🌸",
  car: "🚗",
  bird: "🐦",
  orange: "🍊",
};
const range = (n) => Array.from({ length: n }, (_, i) => i);
const integer = (n, max = 100) => Number.isInteger(n) && n >= 0 && n <= max;
function Strip({ parts, colourAt }) {
  return (
    <View style={s.strip}>
      {range(parts).map((i) => (
        <View key={i} style={[s.segment, { backgroundColor: colourAt(i) }]} />
      ))}
    </View>
  );
}
function Dot({ colour = colours[0] }) {
  return <View style={[s.dot, { backgroundColor: colour }]} />;
}
function Picture({ v, lang }) {
  switch (v.kind) {
    case "fractionBars":
      if (!integer(v.d, 40) || !v.d || !integer(v.a) || !integer(v.b) || v.a + v.b > v.d)
        return null;
      return (
        <>
          <Strip
            parts={v.d}
            colourAt={(i) => (i < v.a ? colours[0] : i < v.a + v.b ? colours[1] : "white")}
          />
          <Text style={s.label}>
            {v.a}/{v.d} {lang ? "en" : "and"} {v.b}/{v.d}
          </Text>
        </>
      );
    case "fractionStrips":
      if (
        !Array.isArray(v.strips) ||
        !v.strips.every((x) => integer(x.d, 40) && x.d > 0 && integer(x.n) && x.n <= x.d)
      )
        return null;
      return v.strips.map((x, i) => (
        <View key={i} style={s.group}>
          <Strip parts={x.d} colourAt={(j) => (j < x.n ? colours[i % colours.length] : "white")} />
          {!!x.label && <Text style={s.label}>{x.label}</Text>}
        </View>
      ));
    case "dots":
      if (!pictureFits(v)) return null;
      return range(v.rows).map((r) => (
        <View key={r} style={s.row}>
          {range(v.cols).map((c) => (
            <Dot key={c} colour={colours[r % 2]} />
          ))}
        </View>
      ));
    case "pairs":
      if (!integer(v.count, 40)) return null;
      return (
        <View style={s.wrap}>
          {range(Math.ceil(v.count / 2)).map((i) => (
            <View key={i} style={s.pair}>
              <Dot />
              {i * 2 + 1 < v.count && <Dot />}
            </View>
          ))}
        </View>
      );
    case "objects":
      if (!integer(v.count, 100) || !things[v.thing]) return null;
      return range(Math.ceil(v.count / 5)).map((r) => (
        <View key={r} style={s.row}>
          {range(Math.min(5, v.count - r * 5)).map((i) => (
            <Text key={i} style={s.thing}>
              {things[v.thing]}
            </Text>
          ))}
        </View>
      ));
    case "row":
      if (!Array.isArray(v.things) || !v.things.every((x) => things[x])) return null;
      return (
        <View style={s.wrap}>
          {v.things.map((x, i) => (
            <Text key={i} style={[s.thing, i + 1 === v.marked && s.marked]}>
              {things[x]}
            </Text>
          ))}
        </View>
      );
    case "barModel":
      if (
        !Number.isFinite(v.total) ||
        !Number.isFinite(v.part) ||
        v.total <= 0 ||
        v.part < 0 ||
        v.part > v.total
      )
        return null;
      return (
        <>
          <View style={s.whole}>
            <Text style={s.label}>{v.total}</Text>
          </View>
          <View style={s.row}>
            <View style={[s.known, { flex: Math.max(0.15, Math.min(0.85, v.part / v.total)) }]}>
              <Text style={s.label}>{v.part}</Text>
            </View>
            <View
              style={[s.missing, { flex: 1 - Math.max(0.15, Math.min(0.85, v.part / v.total)) }]}
            >
              <Text style={s.label}>?</Text>
            </View>
          </View>
        </>
      );
    case "numberLine":
      if (!Array.isArray(v.numbers)) return null;
      return (
        <View style={s.wrap}>
          {v.numbers.map((n, i) => (
            <View key={i} style={s.row}>
              {i > 0 && (
                <Text style={s.label}>
                  {v.forwards ? "+" : "−"}
                  {v.step} →
                </Text>
              )}
              <View style={n === null ? s.missing : s.known}>
                <Text style={s.label}>{n === null ? "?" : n}</Text>
              </View>
            </View>
          ))}
        </View>
      );
    case "columns":
      return (
        <View style={s.sum}>
          <Text style={s.digits}>{v.a}</Text>
          <Text style={s.digits}>
            {v.op} {v.b}
          </Text>
          <View style={s.rule} />
        </View>
      );
    case "grid": {
      if (
        !integer(v.width, 20) ||
        !integer(v.height, 20) ||
        !v.width ||
        !v.height ||
        !Array.isArray(v.cells)
      )
        return null;
      const marked = new Set(v.cells.map(([x, y]) => x + ":" + y));
      return (
        <View style={{ width: "100%", maxWidth: 260, alignSelf: "center" }}>
          {range(v.height).map((y) => (
            <View key={y} style={{ flexDirection: "row" }}>
              {range(v.width).map((x) => (
                <View
                  key={x}
                  style={{
                    flex: 1,
                    aspectRatio: 1,
                    borderWidth: 0.5,
                    borderColor: "#193C38",
                    backgroundColor: marked.has(x + ":" + y) ? "#8B80E8" : "white",
                  }}
                />
              ))}
            </View>
          ))}
        </View>
      );
    }
    case "bars": {
      if (!pictureFits(v)) return null;
      // One fixed scale, as the website (MathsVisual.tsx: 9% a unit), so a bar's length means
      // the same in every picture: D2's decimal bars make one whole 10 units (0,5 is half).
      return v.bars.map((b, i) => (
        <View key={i} style={s.row}>
          <View style={{ flex: 1, borderLeftWidth: 3, borderColor: "#193C38" }}>
            <View
              style={{
                width: barWidth(b.length),
                height: 24,
                backgroundColor: colours[0],
                borderRadius: 4,
              }}
            />
          </View>
          <Text style={s.label}>{b.label}</Text>
        </View>
      ));
    }
    case "flow":
      if (!Array.isArray(v.ops)) return null;
      return (
        <View style={s.wrap}>
          <View style={s.known}>
            <Text style={s.label}>{v.input ?? "?"}</Text>
          </View>
          {v.ops.map((op, i) => (
            <View key={i} style={s.row}>
              <Text style={s.label}>→</Text>
              <View style={s.known}>
                <Text style={s.label}>{op}</Text>
              </View>
            </View>
          ))}
          <Text style={s.label}>→</Text>
          <View style={v.output === null ? s.missing : s.known}>
            <Text style={s.label}>{v.output ?? "?"}</Text>
          </View>
        </View>
      );
    case "table":
      if (!Array.isArray(v.columns) || !v.columns.length) return null;
      return [v.top, v.bottom].map((label, r) => (
        <View key={r} style={{ flexDirection: "row" }}>
          <View style={[s.cell, { flex: 2, backgroundColor: "#DCECE5" }]}>
            <Text style={s.label}>{label}</Text>
          </View>
          {v.columns.map((column, i) => (
            <View key={i} style={[s.cell, column[r] === null && { backgroundColor: "#FFF0CC" }]}>
              <Text style={s.label}>{column[r] ?? "?"}</Text>
            </View>
          ))}
        </View>
      ));
    case "placeValue": {
      if (
        !Array.isArray(v.numbers) ||
        !v.numbers.length ||
        !v.numbers.every((n) => Number.isSafeInteger(n) && n >= 0)
      )
        return null;
      const places = Math.max(...v.numbers.map((n) => String(n).length));
      const headers = lang
        ? ["E", "T", "H", "D", "TD", "HD", "M", "TM", "HM"]
        : ["U", "T", "H", "Th", "TTh", "HTh", "M", "TM", "HM"];
      if (places > headers.length) return null;
      return (
        <View>
          {[
            range(places).map((i) => headers[places - 1 - i]),
            ...v.numbers.map((n) => String(n).padStart(places, " ").split("")),
          ].map((row, r) => (
            <View key={r} style={{ flexDirection: "row" }}>
              {row.map((digit, i) => (
                <View
                  key={i}
                  style={[
                    s.cell,
                    places - 1 - i === v.highlightPlace && { backgroundColor: "#FFDC9C" },
                  ]}
                >
                  <Text style={s.label}>{digit}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      );
    }
    case "roundLine": {
      if (
        ![v.below, v.above, v.value].every(Number.isFinite) ||
        v.above <= v.below ||
        v.value < v.below ||
        v.value > v.above
      )
        return null;
      const position = ((v.value - v.below) / (v.above - v.below)) * 100;
      return (
        <View style={{ paddingHorizontal: 20, gap: 4 }}>
          <View style={{ height: 38 }}>
            <View
              style={{ position: "absolute", left: position + "%", width: 80, marginLeft: -40 }}
            >
              <Text style={s.label}>{v.value}</Text>
              <Text style={s.label}>▼</Text>
            </View>
          </View>
          <View style={{ height: 4, backgroundColor: "#193C38" }}>
            <View
              style={{
                position: "absolute",
                left: "50%",
                height: 12,
                width: 2,
                top: -4,
                backgroundColor: "#193C38",
              }}
            />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={s.label}>{v.below}</Text>
            <Text style={s.label}>{v.above}</Text>
          </View>
        </View>
      );
    }
    case "clock": {
      if (!integer(v.hour, 23) || !integer(v.minute, 59)) return null;
      const point = (turns, radius) => ({
        left: 100 + radius * Math.sin(2 * Math.PI * turns),
        top: 100 - radius * Math.cos(2 * Math.PI * turns),
      });
      const hand = (turns, length, width, colour) => (
        <View
          style={{
            position: "absolute",
            left: 100 - width / 2,
            top: 100 - length,
            width,
            height: length,
            borderRadius: width / 2,
            backgroundColor: colour,
            transformOrigin: "center bottom",
            transform: [{ rotate: turns * 360 + "deg" }],
          }}
        />
      );
      return (
        <View style={s.clock}>
          {range(60).map((i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                ...point(i / 60, 87),
                width: i % 5 === 0 ? 4 : 2,
                height: i % 5 === 0 ? 4 : 2,
                backgroundColor: "#193C38",
                borderRadius: 2,
              }}
            />
          ))}
          {range(12).map((i) => (
            <Text
              key={i}
              style={[
                s.label,
                {
                  position: "absolute",
                  ...point((i + 1) / 12, 68),
                  width: 28,
                  marginLeft: -14,
                  marginTop: -10,
                },
              ]}
            >
              {i + 1}
            </Text>
          ))}
          {hand(((v.hour % 12) + v.minute / 60) / 12, 46, 7, "#193C38")}
          {hand(v.minute / 60, 70, 4, "#E98270")}
          <View
            style={{
              position: "absolute",
              left: 96,
              top: 96,
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: "#193C38",
            }}
          />
        </View>
      );
    }
    case "pictograph":
      if (
        !things[v.thing] ||
        !Number.isFinite(v.per) ||
        v.per <= 0 ||
        !Array.isArray(v.rows) ||
        !v.rows.every((r) => integer(r.count / v.per, 30))
      )
        return null;
      return (
        <>
          <Text style={s.label}>
            {things[v.thing]} = {v.per}
          </Text>
          {v.rows.map((r, i) => (
            <View key={i} style={s.graphRow}>
              <Text style={[s.label, { width: 75 }]}>{r.label}</Text>
              <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap" }}>
                {range(r.count / v.per).map((k) => (
                  <Text key={k} style={s.thing}>
                    {things[v.thing]}
                  </Text>
                ))}
              </View>
            </View>
          ))}
        </>
      );
    case "tally":
      if (!Array.isArray(v.rows) || !v.rows.every((r) => integer(r.count, 50))) return null;
      return v.rows.map((r, i) => (
        <View key={i} style={s.graphRow}>
          <Text style={[s.label, { width: 75 }]}>{r.label}</Text>
          <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {range(Math.ceil(r.count / 5)).map((g) => {
              const count = Math.min(5, r.count - 5 * g);
              return (
                <View
                  key={g}
                  style={{
                    width: 30,
                    height: 28,
                    justifyContent: "space-evenly",
                    flexDirection: "row",
                  }}
                >
                  {range(Math.min(count, 4)).map((k) => (
                    <View key={k} style={{ width: 2, height: 25, backgroundColor: "#193C38" }} />
                  ))}
                  {count === 5 && (
                    <View
                      style={{
                        position: "absolute",
                        top: 12,
                        left: -1,
                        width: 32,
                        height: 2,
                        backgroundColor: "#193C38",
                        transform: [{ rotate: "-28deg" }],
                      }}
                    />
                  )}
                </View>
              );
            })}
          </View>
        </View>
      ));
    case "barGraph": {
      if (
        !Array.isArray(v.bars) ||
        !v.bars.length ||
        v.bars.length > 8 ||
        !Number.isFinite(v.step) ||
        v.step <= 0 ||
        !v.bars.every(
          (b) =>
            Number.isFinite(b.value) &&
            b.value >= 0 &&
            (b.value2 === undefined || (Number.isFinite(b.value2) && b.value2 >= 0)),
        )
      )
        return null;
      const steps = Math.max(
        1,
        Math.ceil(Math.max(...v.bars.map((b) => Math.max(b.value, b.value2 ?? 0))) / v.step),
      );
      if (steps > 100) return null;
      const top = steps * v.step;
      const tickEvery = Math.ceil(steps / 10);
      const ticks = range(steps + 1).filter((i) => i % tickEvery === 0 || i === steps);
      const height = 150;
      return (
        <>
          <View style={{ flexDirection: "row", paddingTop: 10 }}>
            <View style={{ width: 38, height }}>
              {ticks.map((i) => (
                <Text
                  key={i}
                  style={{
                    position: "absolute",
                    right: 4,
                    bottom: (i / steps) * height - 7,
                    fontSize: 10,
                    color: "#193C38",
                  }}
                >
                  {i * v.step}
                </Text>
              ))}
            </View>
            <View
              style={{
                flex: 1,
                height,
                borderLeftWidth: 1,
                borderBottomWidth: 1,
                borderColor: "#193C38",
              }}
            >
              {ticks.map((i) => (
                <View
                  key={i}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: (i / steps) * height,
                    height: 1,
                    backgroundColor: "#CBD5D1",
                  }}
                />
              ))}
              <View style={{ flex: 1, flexDirection: "row" }}>
                {v.bars.map((b, i) => (
                  <View
                    key={i}
                    style={{
                      flex: 1,
                      flexDirection: "row",
                      justifyContent: "center",
                      alignItems: "flex-end",
                      gap: 2,
                    }}
                  >
                    <View
                      style={{
                        width: b.value2 === undefined ? "60%" : "35%",
                        height: (b.value / top) * height,
                        backgroundColor: colours[0],
                      }}
                    />
                    {b.value2 !== undefined && (
                      <View
                        style={{
                          width: "35%",
                          height: (b.value2 / top) * height,
                          backgroundColor: colours[1],
                        }}
                      />
                    )}
                  </View>
                ))}
              </View>
            </View>
          </View>
          <View style={{ flexDirection: "row", paddingLeft: 38 }}>
            {v.bars.map((b, i) => (
              <Text
                key={i}
                style={{ flex: 1, fontSize: 11, textAlign: "center", color: "#193C38" }}
              >
                {b.label}
              </Text>
            ))}
          </View>
          {v.legend && (
            <View style={s.wrap}>
              {v.legend.map((label, i) => (
                <View key={i} style={s.row}>
                  <View style={{ width: 12, height: 12, backgroundColor: colours[i] }} />
                  <Text style={s.label}>{label}</Text>
                </View>
              ))}
            </View>
          )}
        </>
      );
    }
    case "bundles":
      if (!pictureFits(v)) return null;
      return (
        <View style={s.wrap}>
          {range(v.hundreds ?? 0).map((i) => (
            <View
              key={"h" + i}
              style={{
                width: 56,
                height: 56,
                borderWidth: 1,
                borderColor: "#105B56",
                backgroundColor: "#DCECE5",
              }}
            >
              {range(10).map((r) => (
                <View key={r} style={{ flex: 1, flexDirection: "row" }}>
                  {range(10).map((c) => (
                    <View key={c} style={{ flex: 1, borderWidth: 0.25, borderColor: "#105B56" }} />
                  ))}
                </View>
              ))}
            </View>
          ))}
          {range(v.tens).map((i) => (
            <View key={"t" + i} style={{ flexDirection: "row", gap: 1, padding: 2 }}>
              {range(10).map((j) => (
                <View key={j} style={{ width: 3, height: 42, backgroundColor: "#B66B22" }} />
              ))}
              <View
                style={{
                  position: "absolute",
                  top: 18,
                  left: 0,
                  right: 0,
                  height: 5,
                  backgroundColor: "#E98270",
                }}
              />
            </View>
          ))}
          {/* Loose sticks stand in groups of five so a child can count them (website review B1). */}
          {looseGroups(v.ones).map((n, g) => (
            <View key={"o" + g} style={{ flexDirection: "row", gap: 4, paddingHorizontal: 3 }}>
              {range(n).map((i) => (
                <View key={i} style={{ width: 3, height: 42, backgroundColor: "#B66B22" }} />
              ))}
            </View>
          ))}
        </View>
      );
    case "shape":
    case "angle":
    case "circle":
    case "transform":
    case "lines":
    case "solid":
    case "cuboid":
    case "stickPattern":
    case "pie":
      return GeometryVisual({ v });
    default:
      return null;
  }
}
export const nativeKinds = [
  "fractionBars",
  "fractionStrips",
  "dots",
  "pairs",
  "objects",
  "row",
  "barModel",
  "numberLine",
  "columns",
  "grid",
  "bars",
  "flow",
  "table",
  "placeValue",
  "roundLine",
  "clock",
  "pictograph",
  "tally",
  "barGraph",
  "shape",
  "angle",
  "circle",
  "transform",
  "lines",
  "bundles",
  "solid",
  "cuboid",
  "stickPattern",
  "pie",
];
export default function PracticeVisual({ visual, description, lang }) {
  const picture = visual && Picture({ v: visual, lang });
  if (!picture) return description ? <Text style={s.label}>{description}</Text> : null;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={description} style={s.canvas}>
      {picture}
    </View>
  );
}
const s = StyleSheet.create({
  clock: {
    width: 204,
    height: 204,
    borderRadius: 102,
    borderWidth: 2,
    borderColor: "#193C38",
    backgroundColor: "white",
    alignSelf: "center",
  },
  graphRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
    borderColor: "#DCECE5",
    paddingVertical: 6,
  },
  cell: {
    flex: 1,
    borderWidth: 0.5,
    borderColor: "#193C38",
    paddingVertical: 6,
    justifyContent: "center",
  },
  canvas: { padding: 12, borderRadius: 16, backgroundColor: "#FFF7E6", gap: 10 },
  group: { gap: 4 },
  strip: {
    flexDirection: "row",
    height: 42,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#193C38",
    overflow: "hidden",
  },
  segment: { flex: 1, borderRightWidth: 1, borderColor: "#193C38" },
  label: {
    fontFamily: "NunitoSans_800ExtraBold",
    color: "#193C38",
    fontSize: 16,
    textAlign: "center",
  },
  row: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 4 },
  wrap: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pair: { gap: 4, borderRadius: 8, borderWidth: 1, borderColor: "#105B56", padding: 6 },
  thing: { fontSize: 28, textAlign: "center", padding: 3 },
  marked: { borderWidth: 2, borderColor: "#105B56", borderRadius: 8 },
  whole: {
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#DCECE5",
    borderWidth: 2,
    borderColor: "#105B56",
  },
  known: {
    borderRadius: 8,
    padding: 6,
    backgroundColor: "#DCECE5",
    borderWidth: 1,
    borderColor: "#105B56",
  },
  missing: {
    borderRadius: 8,
    padding: 6,
    backgroundColor: "#FFF0CC",
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#B66B22",
  },
  sum: { alignSelf: "center", minWidth: 130, gap: 4 },
  digits: {
    fontVariant: ["tabular-nums"],
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 27,
    textAlign: "right",
    color: "#193C38",
  },
  rule: { height: 2, backgroundColor: "#193C38" },
});

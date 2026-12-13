import React from "react";
import { View, Text, StyleSheet } from "react-native";

const colours = ["#105B56", "#FFB84D", "#8B80E8", "#E98270"];
const things = { apple: "🍎", star: "⭐", fish: "🐟", ball: "⚽", flower: "🌸", car: "🚗", bird: "🐦", orange: "🍊" };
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
      if (!integer(v.d, 40) || !v.d || !integer(v.a) || !integer(v.b) || v.a + v.b > v.d) return null;
      return (
        <>
          <Strip parts={v.d} colourAt={(i) => i < v.a ? colours[0] : i < v.a + v.b ? colours[1] : "white"} />
          <Text style={s.label}>{v.a}/{v.d} {lang ? "en" : "and"} {v.b}/{v.d}</Text>
        </>
      );
    case "fractionStrips":
      if (!Array.isArray(v.strips) || !v.strips.every((x) => integer(x.d, 40) && x.d > 0 && integer(x.n) && x.n <= x.d)) return null;
      return v.strips.map((x, i) => (
        <View key={i} style={s.group}>
          <Strip parts={x.d} colourAt={(j) => j < x.n ? colours[i % colours.length] : "white"} />
          {!!x.label && <Text style={s.label}>{x.label}</Text>}
        </View>
      ));
    case "dots":
      if (!integer(v.rows, 40) || !integer(v.cols, 40) || v.rows * v.cols > 40) return null;
      return range(v.rows).map((r) => (
        <View key={r} style={s.row}>{range(v.cols).map((c) => <Dot key={c} colour={colours[r % 2]} />)}</View>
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
          {range(Math.min(5, v.count - r * 5)).map((i) => <Text key={i} style={s.thing}>{things[v.thing]}</Text>)}
        </View>
      ));
    case "row":
      if (!Array.isArray(v.things) || !v.things.every((x) => things[x])) return null;
      return (
        <View style={s.wrap}>
          {v.things.map((x, i) => <Text key={i} style={[s.thing, i === v.marked && s.marked]}>{things[x]}</Text>)}
        </View>
      );
    case "barModel":
      if (!Number.isFinite(v.total) || !Number.isFinite(v.part) || v.total <= 0 || v.part < 0 || v.part > v.total) return null;
      return (
        <>
          <View style={s.whole}><Text style={s.label}>{v.total}</Text></View>
          <View style={s.row}>
            <View style={[s.known, { flex: Math.max(0.15, Math.min(0.85, v.part / v.total)) }]}><Text style={s.label}>{v.part}</Text></View>
            <View style={[s.missing, { flex: 1 - Math.max(0.15, Math.min(0.85, v.part / v.total)) }]}><Text style={s.label}>?</Text></View>
          </View>
        </>
      );
    case "numberLine":
      if (!Array.isArray(v.numbers)) return null;
      return (
        <View style={s.wrap}>
          {v.numbers.map((n, i) => (
            <View key={i} style={s.row}>
              {i > 0 && <Text style={s.label}>{v.forwards ? "+" : "−"}{v.step} →</Text>}
              <View style={n === null ? s.missing : s.known}><Text style={s.label}>{n === null ? "?" : n}</Text></View>
            </View>
          ))}
        </View>
      );
    case "columns":
      return (
        <View style={s.sum}>
          <Text style={s.digits}>{v.a}</Text>
          <Text style={s.digits}>{v.op} {v.b}</Text>
          <View style={s.rule} />
        </View>
      );
    default:
      return null;
  }
}
export const nativeKinds = ["fractionBars", "fractionStrips", "dots", "pairs", "objects", "row", "barModel", "numberLine", "columns"];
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
  canvas: { padding: 12, borderRadius: 16, backgroundColor: "#FFF7E6", gap: 10 },
  group: { gap: 4 },
  strip: { flexDirection: "row", height: 42, borderRadius: 8, borderWidth: 2, borderColor: "#193C38", overflow: "hidden" },
  segment: { flex: 1, borderRightWidth: 1, borderColor: "#193C38" },
  label: { fontFamily: "NunitoSans_800ExtraBold", color: "#193C38", fontSize: 16, textAlign: "center" },
  row: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 4 },
  wrap: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pair: { gap: 4, borderRadius: 8, borderWidth: 1, borderColor: "#105B56", padding: 6 },
  thing: { fontSize: 28, textAlign: "center", padding: 3 },
  marked: { borderWidth: 2, borderColor: "#105B56", borderRadius: 8 },
  whole: { borderRadius: 8, padding: 10, backgroundColor: "#DCECE5", borderWidth: 2, borderColor: "#105B56" },
  known: { borderRadius: 8, padding: 6, backgroundColor: "#DCECE5", borderWidth: 1, borderColor: "#105B56" },
  missing: { borderRadius: 8, padding: 6, backgroundColor: "#FFF0CC", borderWidth: 2, borderStyle: "dashed", borderColor: "#B66B22" },
  sum: { alignSelf: "center", minWidth: 130, gap: 4 },
  digits: { fontVariant: ["tabular-nums"], fontFamily: "NunitoSans_800ExtraBold", fontSize: 27, textAlign: "right", color: "#193C38" },
  rule: { height: 2, backgroundColor: "#193C38" },
});

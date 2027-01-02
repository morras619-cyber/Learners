/** Bars and strips cut into equal parts, and the moving picture of equivalent fractions. */
import React from "react";
import { View } from "react-native";
import { INK, POINT, Pop, range, T, Tap, Words } from "./kit";
import { Under } from "./Pointing";
const { num } = require("./lessonState.cjs");

const EDGE = "#3f3f46";
/** `inside`: words in part `i`. */
function Parts({ n, colorOf, height, line = 2, radius = 14, inside }) {
  return (
    <View style={{ flexDirection: "row", height, borderRadius: radius, borderWidth: 3, borderColor: EDGE, overflow: "hidden" }}>
      {range(n).map((i) => (
        <View
          key={i}
          style={{
            flex: 1, backgroundColor: colorOf(i), alignItems: "center", justifyContent: "center",
            borderRightWidth: i === n - 1 ? 0 : line, borderRightColor: EDGE,
          }}
        >
          {inside?.(i)}
        </View>
      ))}
    </View>
  );
}

export function Bar({ pic, hit, room }) {
  const { mark } = pic;
  const ringed = mark?.on === "part" ? mark.n : mark?.on === "one" ? 1 : 0;
  const text = mark?.text && (mark.on === "one" ? `1 → ${mark.text}` : mark.text);
  const wide = (room - 16) / pic.d;
  const rest = pic.d - pic.a - pic.b;
  const under = (n, words) =>
    n > 0 && (
      <View style={{ flex: n, alignItems: "center" }}>
        <T size={30}>{words}</T>
      </View>
    );
  return (
    <View style={{ width: room - 16 }}>
      <View>
        <Parts
          n={pic.d}
          height={104}
          colorOf={(i) => (i < pic.a ? "#3b82f6" : i < pic.a + pic.b ? "#fb923c" : "white")}
          inside={
            mark?.on === "rest"
              ? (i) => i >= pic.a + pic.b && <T size={Math.min(24, wide * 0.7)}>{i - pic.a - pic.b + 1}</T>
              : undefined
          }
        />
        {ringed > 0 && (
          <View
            pointerEvents="none"
            style={{ position: "absolute", top: -8, bottom: -8, left: -7, width: ringed * wide + 14, borderRadius: 16, borderWidth: 4, borderColor: POINT }}
          />
        )}
        {hit && <Tap hit={hit} round={20} style={{ top: -8, bottom: -8, left: -8, right: -8 }} />}
      </View>
      {/* How many in each part, so the colour is never the only clue. */}
      <View style={{ flexDirection: "row", marginTop: 8 }}>
        {under(pic.a, num(pic.a))}
        {under(pic.b, num(pic.b))}
        {under(rest, "")}
      </View>
      <Under text={text} />
    </View>
  );
}

const STRIP = ["#2ec4b6", "#8b80e8", "#f59e2b", "#105b56"];
/** `each`: a number in every piece. */
export function Strips({ strips, last, hit, each, room, high }) {
  const after = last?.kind === "visual" && last.visual.kind === "fractionStrips" ? last.visual.strips : strips;
  const target = after.findIndex((x, i) => strips[i]?.d !== x.d);
  const more = hit?.ask === "together";
  const tall = Math.max(44, Math.min(92, (high - 20 * after.length) / after.length));
  return (
    <View style={{ width: room - 8, gap: 18 }}>
      {strips.map((x, k) => (
        <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Pop key={x.d} style={{ flex: 1 }}>
            <Parts n={x.d} height={tall} colorOf={(i) => (i < x.n ? STRIP[k % STRIP.length] : "white")}
              inside={each ? () => <T size={Math.min(28, (room / x.d) * 0.6)} color={POINT}>{each}</T> : undefined} />
            {hit?.ask === "cut" && k === target && (
              <Tap hit={hit} style={{ top: -6, bottom: -6, left: -6, right: -6 }} />
            )}
          </Pop>
          {!!x.label && (
            <View style={{ width: 54, alignItems: "center" }}>
              <Words text={x.label} size={28} scale={1} align="center" />
            </View>
          )}
        </View>
      ))}
      {more && (
        <View style={{ height: Math.min(76, tall) }}>
          <Tap hit={hit} style={{ top: 0, bottom: 0, left: 0, right: 0 }} />
        </View>
      )}
    </View>
  );
}

const MINT = "#2ec4b6";
/** Each part: {value}, with `open` for the empty box and `fresh` once it is filled in. */
const Fraction = ({ top, bottom }) => (
  <View style={{ minWidth: 56 }}>
    {[top, bottom].map((x, i) => (
      <View
        key={i}
        style={[
          { alignItems: "center", paddingVertical: 2 },
          i === 1 && { borderTopWidth: 4, borderTopColor: INK },
        ]}
      >
        <View
          style={[
            { paddingHorizontal: 8, borderRadius: 10, borderWidth: 3, borderColor: "transparent" },
            x.open && { borderStyle: "dashed", borderColor: "#c9bfa8" },
            x.fresh && { backgroundColor: "#ffe1a8" },
          ]}
        >
          <T size={30} color={x.open ? "#8a7f68" : x.fresh ? "#8a4b00" : INK}>{x.value}</T>
        </View>
      </View>
    ))}
  </View>
);
/** n/d as a bar, then the same bar with every part cut into k: the same amount, more parts. */
export function Equivalent({ anim, hit, room }) {
  const { n, d, k, missing, phase } = anim;
  const cut = phase === 2;
  const parts = d * k;
  const box = (value) => (cut ? { value, fresh: true } : { value: "?", open: true });
  const times = (
    <View style={{ borderRadius: 14, backgroundColor: "#e4e0fb", paddingHorizontal: 10, opacity: cut ? 1 : 0 }}>
      <T size={18} color="#2d2670">{`× ${k}`}</T>
    </View>
  );
  return (
    <View style={{ width: room - 16, alignItems: "center", gap: 10 }}>
      <View style={{ alignSelf: "stretch", gap: 8 }}>
        <Parts n={d} height={46} colorOf={(i) => (i < n ? MINT : "#f1ece0")} />
        <T size={18} color="#71717a" style={{ textAlign: "center" }}>↓</T>
        <Parts
          // When the bottom number is the question, the parts are not shown before they are cut.
          n={cut || missing === "top" ? parts : 1}
          line={parts > 24 ? 1 : 2}
          height={46}
          colorOf={(i) => (cut && i < n * k ? MINT : "#f1ece0")}
        />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Fraction top={{ value: n }} bottom={{ value: d }} />
        <View style={{ alignItems: "center", gap: 8 }}>
          {times}
          <T size={30} color={INK}>=</T>
          {times}
        </View>
        <Fraction
          top={missing === "top" ? box(n * k) : { value: n * k }}
          bottom={missing === "bottom" ? box(parts) : { value: parts }}
        />
      </View>
      {hit && <Tap hit={hit} style={{ top: -8, bottom: -8, left: -8, right: -8 }} />}
    </View>
  );
}

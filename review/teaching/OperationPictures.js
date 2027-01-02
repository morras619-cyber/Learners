// MIF3.4 pictures for demonstration D3 (Grade 7 whole-number operations, draft, review only),
// used by D1Child.js. This file works nothing out: every number it shows (a product, a row, a
// share, a total) was computed by the D3 script and arrives with the picture as `calc`
// (d3-build.cjs). It only lays the numbers out, and shows a part's value once it is revealed
// (tapped by the child, or counted by a demonstration).
//   expr     a calculation: its terms or brackets can be underlined, revealed or tapped; or a
//            list of rows (partial products, checks) with an optional total
//   onum     a number (R4,50, 6 280) or a mixed number (5 and 3 quarters)
//   cols     the column layout of a 3-digit by 2-digit multiplication, row by row
//   area     an area model: the multiplier split by place value into rectangles
//   packets  money in your pocket plus packets of a fixed price
//   share    rands shared equally among friends, then the rands left over as cents
//   facts    the facts of a story, as icons and numbers (no calculation shown)
// The D2 hundredths grid (DecimalPictures.js) is reused for quarters as hundredths.
import React from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Line, Rect } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";

const C = {
  ink: "#062C29",
  teal: "#105B56",
  tealSoft: "#D5ECE8",
  lilac: "#8B80E8",
  lilacSoft: "#E6E3FB",
  fill: "#FFB84D",
  fillSoft: "#FFE7A8",
  line: "#5E6E6B",
  cell: "#FFFDF7",
  faint: "#E7DABF",
};
export const OPS_KINDS = ["expr", "onum", "cols", "area", "packets", "share", "facts"];
const FONT = "Fredoka_700Bold";

/** "7222", "7 222", "5,75" or ",5" -> hundredths (722200, 575, 50); anything else -> null.
 * The same reading as the D3 script's parseOps; typed answers only. */
export function parseOps(text) {
  const t = String(text).replace(/[\s\u00a0]/g, "");
  const m = /^(\d{0,6})(?:,(\d{1,2}))?$/.exec(t);
  if (!m || (!m[1] && m[2] == null)) return null;
  return Number(m[1] || 0) * 100 + Number((m[2] ?? "").padEnd(2, "0") || 0);
}

/** A demonstration that reveals the picture's parts one at a time, saying each value. */
export function opsPlan(m) {
  if (m.count !== "parts" || !m.calc?.parts?.length) return null;
  return { mode: "parts", total: m.calc.parts.length, say: (k) => m.calc.parts[k] };
}

/** Which parts are showing their value: tapped (doing), counted so far, or all. */
function shownParts(m, step, plan, revealed) {
  const n = m.calc?.parts?.length ?? 0;
  if (revealed) return new Set(revealed);
  if (m.reduced || m.sum) return new Set(Array.from({ length: n }, (_, k) => k));
  if (plan) return new Set(Array.from({ length: Math.min(step, n) }, (_, k) => k));
  return new Set();
}

const fit = (W, chars, most = 60, least = 20) => Math.max(least, Math.min(most, W / Math.max(4, chars * 0.62)));

function Tap({ on, k, label, children, style }) {
  if (!on) return <View style={style}>{children}</View>;
  return (
    <Pressable testID={`part-${k}`} accessibilityRole="button" accessibilityLabel={label} onPress={() => on(k)} style={[style, { borderWidth: 2, borderStyle: "dashed", borderColor: C.teal, borderRadius: 12 }]}>
      {children}
    </Pressable>
  );
}

function ExprRow({ m, W, open, onTapPart, locale, size }) {
  const c = m.calc;
  const chars = c.segs.reduce((s, g) => s + g.t.length + 1, 0) + (m.sum && c.value ? c.value.length + 3 : 0) + (c.eq ? c.eq.length + 3 : 0);
  const fs = size ?? fit(W, chars);
  const terms = m.light === "terms";
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: fs * 0.25 }}>
      {c.segs.map((g, k) => {
        if (g.op) return <Text key={k} style={{ fontFamily: FONT, fontSize: fs, color: C.line }}>{g.t}</Text>;
        const part = g.part != null && c.parts.length ? g.part : null;
        const done = part != null && open.has(part);
        const lit = (terms && !g.op) || (m.light === "brackets" && part != null);
        const tap = part != null && !done && onTapPart ? onTapPart : null;
        return (
          <Tap key={k} on={tap} k={part} label={`${locale === "af" ? "Werk uit" : "Work out"} ${g.t}`} style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10, backgroundColor: done ? C.lilacSoft : m.light === "brackets" && lit ? C.tealSoft : "transparent", borderBottomWidth: terms ? 4 : 0, borderBottomColor: C.teal }}>
            <Text style={{ fontFamily: FONT, fontSize: fs, color: done ? C.lilac : C.ink }}>{done ? c.parts[part] : g.t}</Text>
          </Tap>
        );
      })}
      {m.sum && c.value && <Text style={{ fontFamily: FONT, fontSize: fs, color: C.teal }}>{`= ${c.value}`}</Text>}
      {c.eq && <Text style={{ fontFamily: FONT, fontSize: fs, color: C.ink }}>{`= ${c.eq}`}</Text>}
    </View>
  );
}

function ExprRows({ m, W, H, open, onTapPart, locale }) {
  const c = m.calc;
  const longest = Math.max(...c.rows.map((r) => r.t.length + r.v.length + 3));
  const fs = Math.min(fit(W, longest, 52), H / (c.rows.length + (c.total ? 1.6 : 0.4)) / 1.35);
  const all = open.size === c.rows.length;
  return (
    <View style={{ alignItems: "flex-end", gap: fs * 0.25 }}>
      {c.rows.map((r, k) => {
        const done = open.has(k);
        const tap = !done && onTapPart ? onTapPart : null;
        return (
          <Tap key={k} on={tap} k={k} label={`${locale === "af" ? "Werk uit" : "Work out"} ${r.t}`} style={{ flexDirection: "row", paddingHorizontal: 8 }}>
            <Text style={{ fontFamily: FONT, fontSize: fs, color: C.ink }}>{r.t}</Text>
            <Text style={{ fontFamily: FONT, fontSize: fs, color: done ? C.lilac : C.faint }}>{done ? ` = ${r.v}` : " = ?"}</Text>
          </Tap>
        );
      })}
      {c.total && (all || m.sum) && (
        <View style={{ borderTopWidth: 3, borderColor: C.ink, paddingTop: 4, paddingHorizontal: 8 }}>
          <Text style={{ fontFamily: FONT, fontSize: fs, color: C.teal }}>{c.total}</Text>
        </View>
      )}
    </View>
  );
}

export function Onum({ m, size = 64 }) {
  const c = m.calc;
  if (c.mixed) {
    const [w, n, d] = c.mixed;
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: size * 0.15 }} testID="onum">
        <Text style={{ fontFamily: FONT, fontSize: size, color: C.ink }}>{w}</Text>
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontFamily: FONT, fontSize: size * 0.5, color: C.ink }}>{n}</Text>
          <View style={{ height: 3, alignSelf: "stretch", backgroundColor: C.ink }} />
          <Text style={{ fontFamily: FONT, fontSize: size * 0.5, color: C.ink }}>{d}</Text>
        </View>
        {m.sum && <Text style={{ fontFamily: FONT, fontSize: size, color: C.teal }}>{`= ${c.value}`}</Text>}
      </View>
    );
  }
  return (
    <Text testID="onum" style={{ fontFamily: FONT, fontSize: size, color: C.ink, textAlign: "center" }}>
      {c.text}
    </Text>
  );
}

/** The column layout. Row 2 keeps its 0 in the ones place, so the shift can be seen. */
function Cols({ m, W, H, open, onTapPart, locale }) {
  const c = m.calc;
  const width = Math.max(c.total.length, c.a.length, c.b.length + 1, c.rows[1].length) + 1;
  const lines = 5;
  const cell = Math.min(W / (width + 1), H / (lines + 0.6), 54);
  const fs = cell * 0.82;
  const shown = (k) => open.has(k) || (m.rows ?? 2) > k;
  const row = (text, k, { sign, color = C.ink, bg, id } = {}) => (
    <View key={k} style={{ flexDirection: "row", justifyContent: "flex-end", backgroundColor: bg ?? "transparent", borderRadius: 8 }} testID={id}>
      {Array.from({ length: width }, (_, i) => {
        const ch = i === 0 && sign ? sign : text[text.length - (width - i)] ?? "";
        return (
          <View key={i} style={{ width: cell, height: cell, alignItems: "center", justifyContent: "center", borderRightWidth: i < width - 1 ? 1 : 0, borderColor: C.faint }}>
            <Text style={{ fontFamily: FONT, fontSize: fs, color: i === 0 && sign ? C.line : color }}>{ch}</Text>
          </View>
        );
      })}
    </View>
  );
  const partRow = (k) => {
    const lit = m.light === `row${k + 1}`;
    if (shown(k)) return row(c.rows[k], `r${k}`, { color: open.has(k) && !(m.rows > k) ? C.lilac : C.ink, bg: lit ? C.fillSoft : undefined, id: `row-${k + 1}` });
    return (
      <Tap key={`r${k}`} on={onTapPart} k={k} label={`${locale === "af" ? "Ry" : "Row"} ${k + 1}`} style={{ height: cell, width: cell * width, alignItems: "flex-end", justifyContent: "center", paddingRight: 8 }}>
        <Text style={{ fontFamily: FONT, fontSize: fs * 0.8, color: C.faint }}>?</Text>
      </Tap>
    );
  };
  const all = shown(0) && shown(1) && (open.size === 2 || (m.rows ?? 2) === 2);
  return (
    <View style={{ width: W, height: H, alignItems: "center", justifyContent: "center" }} testID="cols">
      <View>
        {row(c.a, "a")}
        {row(c.b, "b", { sign: "×" })}
        <View style={{ height: 3, backgroundColor: C.ink }} />
        {partRow(0)}
        {partRow(1)}
        {m.sum && all && (
          <>
            <View style={{ height: 3, backgroundColor: C.ink }} />
            {row(c.total, "t", { color: C.teal, id: "total" })}
          </>
        )}
      </View>
    </View>
  );
}

/** The area model. Widths follow the place-value parts, with a least width so the small part
 * can be read and tapped (so it is not to scale for a small part; the side labels say its size). */
function Area({ m, W, H, open, onTapPart, mini, locale }) {
  const c = m.calc;
  const pad = mini ? 6 : 16;
  const left = mini ? 34 : 64;
  const top = mini ? 18 : 34;
  const bottom = m.sum && !mini ? 44 : 6;
  const w = W - left - pad;
  const h = Math.max(30, H - top - bottom - pad);
  const least = mini ? 26 : 70;
  const sum = c.widths.reduce((s, x) => s + x, 0);
  let widths = c.widths.map((x) => (x / sum) * w);
  const short = widths.map((x) => Math.max(x, least));
  const over = short.reduce((s, x) => s + x, 0) - w;
  const big = short.indexOf(Math.max(...short));
  short[big] -= over;
  widths = short;
  const xs = widths.map((_, k) => left + widths.slice(0, k).reduce((s, x) => s + x, 0));
  const fs = mini ? 12 : Math.min(26, h / 3.2);
  return (
    <View style={{ width: W, height: H }} testID="area">
      <Svg width={W} height={H}>
        {widths.map((ww, k) => (
          <Rect key={k} x={xs[k]} y={top} width={ww} height={h} fill={open.has(k) ? C.lilacSoft : m.light === "big" && k === 0 ? C.fillSoft : C.cell} stroke={m.light === "big" && k === 0 ? C.fill : C.ink} strokeWidth={m.light === "big" && k === 0 ? 4 : 2} />
        ))}
        <Line x1={left - 10} y1={top} x2={left - 10} y2={top + h} stroke={C.line} strokeWidth={2} />
      </Svg>
      <Text style={[lab, { left: 0, width: left - 14, top: top + h / 2 - fs * 0.7, fontSize: fs, textAlign: "right" }]}>{c.a}</Text>
      {widths.map((ww, k) => (
        <Text key={`s${k}`} style={[lab, { left: xs[k], width: ww, top: 2, fontSize: fs * 0.9, color: C.teal }]}>
          {c.sides[k]}
        </Text>
      ))}
      {!mini &&
        widths.map((ww, k) =>
          open.has(k) ? (
            <Text key={`p${k}`} style={[lab, { left: xs[k], width: ww, top: top + h / 2 - fs * 0.7, fontSize: fs, color: C.lilac }]}>
              {c.parts[k]}
            </Text>
          ) : onTapPart ? (
            <Pressable key={`t${k}`} testID={`part-${k}`} accessibilityRole="button" accessibilityLabel={`${locale === "af" ? "Werk uit" : "Work out"} ${c.a} × ${c.sides[k]}`} onPress={() => onTapPart(k)} style={{ position: "absolute", left: xs[k] + 4, top: top + 4, width: ww - 8, height: h - 8, borderWidth: 2, borderStyle: "dashed", borderColor: C.teal, borderRadius: 8 }} />
          ) : null,
        )}
      {m.sum && !mini && <Text style={[lab, { left: 0, width: W, top: top + h + 8, fontSize: fs, color: C.teal }]}>{`= ${c.total}`}</Text>}
    </View>
  );
}

function Packets({ m, W, H, open, onTapPart, locale }) {
  const c = m.calc;
  const n = c.groups;
  const note = Math.min(W * 0.26, 130);
  const gap = 8;
  const pw = Math.min(70, (W - note - 24 - gap * (n - 1)) / n);
  const ph = Math.min(pw * 1.25, H * 0.5);
  const fs = Math.min(22, pw * 0.36);
  const counted = open.size;
  return (
    <View style={{ width: W, height: H, alignItems: "center", justifyContent: "center", gap: 14 }} testID="packets">
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 24 }}>
        <View style={{ width: note, height: note * 0.55, borderRadius: 10, backgroundColor: C.tealSoft, borderWidth: 2, borderColor: C.teal, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontFamily: FONT, fontSize: Math.min(30, note * 0.26), color: C.teal }}>{c.loose}</Text>
        </View>
        <View style={{ alignItems: "center", gap: 6 }}>
          <Text style={{ fontFamily: FONT, fontSize: 22, color: C.lilac, minHeight: 28 }}>{counted > 0 && counted < n ? c.parts[counted - 1] : counted === n && n ? c.groupTotal : " "}</Text>
          <View style={{ flexDirection: "row", gap, padding: 6, borderRadius: 14, borderWidth: m.light === "groups" ? 3 : 0, borderStyle: "dashed", borderColor: C.teal }}>
            {Array.from({ length: n }, (_, k) => {
              const done = open.has(k);
              const body = (
                <View style={{ width: pw, height: ph, borderRadius: 10, backgroundColor: done ? C.lilacSoft : C.fillSoft, borderWidth: 2, borderColor: done ? C.lilac : C.fill, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontFamily: FONT, fontSize: fs, color: C.ink }}>{c.each}</Text>
                </View>
              );
              return onTapPart && !done ? (
                <Pressable key={k} testID={`part-${k}`} accessibilityRole="button" accessibilityLabel={`${locale === "af" ? "Pakkie" : "Packet"} ${k + 1}`} onPress={() => onTapPart(k)}>
                  {body}
                </Pressable>
              ) : (
                <View key={k}>{body}</View>
              );
            })}
          </View>
        </View>
      </View>
      {m.sum && <Text style={{ fontFamily: FONT, fontSize: 28, color: C.teal }}>{`${c.loose} + ${c.groupTotal} = ${c.total}`}</Text>}
    </View>
  );
}

function Share({ m, W, H, open, onTapPart, locale }) {
  const c = m.calc;
  const n = c.by;
  const pw = Math.min(90, (W - 16 * (n - 1)) / n);
  const fs = Math.min(20, pw * 0.26);
  const all = open.size === n;
  const stage = m.stage;
  // What each friend holds now, and what is still left to share.
  const holds = (k) => {
    if (stage === "start") return null;
    if (stage === "each") return c.each;
    if (stage === "whole") return open.has(k) || stage === "left" ? c.whole : null;
    if (stage === "left") return c.whole;
    return open.has(k) ? `${c.whole} + ${c.parts[k]}` : c.whole;
  };
  const left = stage === "left" || (stage === "whole" && all) ? c.left : stage === "cents" && !all ? c.leftCents : null;
  return (
    <View style={{ width: W, height: H, alignItems: "center", justifyContent: "center", gap: 14 }} testID="share">
      <View style={{ paddingHorizontal: 16, paddingVertical: 6, borderRadius: 14, backgroundColor: stage === "start" || (stage === "whole" && !all) ? C.tealSoft : "transparent" }}>
        <Text style={{ fontFamily: FONT, fontSize: 30, color: C.teal }}>{c.total}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 16 }}>
        {Array.from({ length: n }, (_, k) => {
          const body = (
            <View style={{ width: pw, alignItems: "center", gap: 4 }}>
              <Ionicons name="person" size={Math.min(52, pw * 0.6)} color={open.has(k) ? C.lilac : C.teal} />
              <Text style={{ fontFamily: FONT, fontSize: fs, color: C.ink, minHeight: fs * 1.4, textAlign: "center" }}>{holds(k) ?? " "}</Text>
            </View>
          );
          return onTapPart && !open.has(k) ? (
            <Pressable key={k} testID={`part-${k}`} accessibilityRole="button" accessibilityLabel={`${locale === "af" ? "Vriend" : "Friend"} ${k + 1}`} onPress={() => onTapPart(k)} style={{ borderWidth: 2, borderStyle: "dashed", borderColor: C.teal, borderRadius: 12 }}>
              {body}
            </Pressable>
          ) : (
            <View key={k} style={{ borderWidth: 2, borderColor: "transparent" }}>
              {body}
            </View>
          );
        })}
      </View>
      {left && (
        <View style={{ paddingHorizontal: 14, paddingVertical: 4, borderRadius: 12, borderWidth: 2, borderStyle: "dashed", borderColor: C.fill }} testID="left-over">
          <Text style={{ fontFamily: FONT, fontSize: 24, color: C.ink }}>{left}</Text>
        </View>
      )}
    </View>
  );
}

function Facts({ m, W }) {
  const items = m.calc.items;
  const fs = Math.min(34, W / (items.length * 4.2));
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, justifyContent: "center" }} testID="facts">
      {items.map((f, k) => (
        <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, backgroundColor: C.cell, borderWidth: 2, borderColor: C.faint }}>
          <Ionicons name={f.icon} size={fs * 1.1} color={C.teal} />
          <Text style={{ fontFamily: FONT, fontSize: fs, color: C.ink }}>{f.t}</Text>
        </View>
      ))}
    </View>
  );
}

/** The big picture on the board for a D3 model. */
export function OpsPicture({ m, W, H, step = 0, plan, revealed, onTapPart, locale }) {
  const open = shownParts(m, step, plan, revealed);
  const centre = (child) => <View style={{ width: W, height: H, alignItems: "center", justifyContent: "center" }}>{child}</View>;
  if (m.kind === "expr") return centre(m.rows ? <ExprRows m={m} W={W} H={H} open={open} onTapPart={onTapPart} locale={locale} /> : <ExprRow m={m} W={W} open={open} onTapPart={onTapPart} locale={locale} />);
  if (m.kind === "onum") return centre(<Onum m={m} size={Math.min(96, H * 0.4, W / 5)} />);
  if (m.kind === "cols") return <Cols m={m} W={W} H={H} open={open} onTapPart={onTapPart} locale={locale} />;
  if (m.kind === "area") return <Area m={m} W={W} H={H} open={open} onTapPart={onTapPart} locale={locale} />;
  if (m.kind === "packets") return <Packets m={m} W={W} H={H} open={open} onTapPart={onTapPart} locale={locale} />;
  if (m.kind === "share") return <Share m={m} W={W} H={H} open={open} onTapPart={onTapPart} locale={locale} />;
  if (m.kind === "facts") return centre(<Facts m={m} W={W} />);
  return null;
}

/** A small, still picture inside an answer card: never shows a part's value or a total. */
export function OpsMini({ m, w, h }) {
  const still = { ...m, sum: false, reduced: false, light: undefined, count: undefined };
  if (m.kind === "expr" && m.e) return <ExprRow m={still} W={w} open={new Set()} size={Math.min(30, h * 0.4)} />;
  if (m.kind === "area") return <Area m={still} W={w} H={h} open={new Set()} mini />;
  if (m.kind === "onum") return <Onum m={still} size={Math.min(44, h * 0.5)} />;
  return null;
}

const lab = { position: "absolute", textAlign: "center", fontFamily: FONT, color: C.ink };

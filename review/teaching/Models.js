// Reusable mathematical models for TeachingScene (WUI5d). Each model draws exactly the
// authored snapshot it is given: pieces (strip, sector, liquid, with unequal weights),
// counters, groups (counters or R10 coins), number lines and grids. Highlight roles come from
// the frame's attention groups: focus (amber), hold (lavender, dashed) and clue (mint).
// Selection is never shown by colour alone: selected parts also carry a mark.
import React, { useEffect, useState } from "react";
import { Animated, View, Text, Pressable, StyleSheet } from "react-native";
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";

export const ROLE = {
  focus: { fill: "#FFF1C1", stroke: "#CA8100", dash: undefined },
  hold: { fill: "#EFEAFF", stroke: "#70529A", dash: "6 4" },
  clue: { fill: "#B5EEE0", stroke: "#2E8C74", dash: undefined },
};
const INK = "#062C29";
const TEAL = "#075353";
const GOLD = "#FDCB7E";

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const offsets = (weights) => weights.map((_, i) => sum(weights.slice(0, i)));

// Only a part the instruction names is a button. Everything else is a labelled picture, so
// screen readers never announce parts a child cannot use.
function Tap({ id, active, label, onAct, style, children }) {
  if (!active)
    return (
      <View testID={"part-" + id} accessible accessibilityLabel={label} style={style}>
        {children}
      </View>
    );
  return (
    <Pressable
      testID={"target-" + id}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onAct}
      style={style}
    >
      {children}
    </Pressable>
  );
}

// One animated piece: keeps its React key (its piece id) so a move is a visible journey.
function StripPiece({ id, x, y, width, height, selected, role, motion }) {
  const [point] = useState(() => new Animated.ValueXY({ x, y }));
  const [size] = useState(() => new Animated.Value(width));
  useEffect(() => {
    const go = [
      Animated.timing(point, { toValue: { x, y }, duration: motion ? 380 : 0, useNativeDriver: false }),
      Animated.timing(size, { toValue: width, duration: motion ? 380 : 0, useNativeDriver: false }),
    ];
    go.forEach((a) => a.start());
    return () => go.forEach((a) => a.stop());
  }, [point, size, x, y, width, motion]);
  const look = ROLE[role];
  return (
    <Animated.View
      pointerEvents="none"
      testID={"piece-" + id}
      style={[
        s.piece,
        { height, width: Animated.subtract(size, 4), transform: point.getTranslateTransform() },
        selected && s.pieceSelected,
        look && { borderColor: look.stroke, borderWidth: 3, borderStyle: role === "hold" ? "dashed" : "solid" },
      ]}
    >
      {selected && <Text style={s.tick}>✓</Text>}
    </Animated.View>
  );
}

// Consecutive strip models share one board so a piece can travel between them.
export function StripBoard({ models, roles, targets, onAct, width, t, motion }) {
  // Narrow screens put the name above the strip, so long Afrikaans names never break mid-word.
  const above = width < 520;
  const labelWidth = above ? 0 : Math.min(160, Math.max(110, width * 0.2));
  const track = Math.max(120, width - labelWidth);
  const nameHeight = above ? 24 : 0;
  const row = 64 + nameHeight;
  const pieces = [];
  const rows = models.map((o, r) => {
    const total = sum(o.weights);
    const at = offsets(o.weights);
    const objectRole = roles.get(o.id);
    return (
      <View key={o.id} style={[above ? s.stripColumn : s.stripRow, { height: row }]}>
        <Text style={[s.stripName, above ? { height: nameHeight } : { width: labelWidth }]} numberOfLines={above ? 1 : 3}>
          {o.label}
        </Text>
        <Tap
          id={o.id}
          active={targets.has(o.id)}
          onAct={onAct}
          label={o.label}
          style={[
            s.track,
            { width: track },
            objectRole && { borderColor: ROLE[objectRole].stroke, borderWidth: 3 },
            targets.has(o.id) && s.tapMe,
          ]}
        >
          {o.slots.map((piece, i) => {
            const key = o.id + ".part." + i;
            const w = (track * o.weights[i]) / total;
            const x = (track * at[i]) / total;
            const role = roles.get(key);
            if (piece)
              pieces.push(
                <StripPiece
                  key={piece}
                  id={piece}
                  x={labelWidth + x + 2}
                  y={r * row + (above ? nameHeight + 2 : 8)}
                  width={w}
                  height={48}
                  selected={o.selectedIndices.includes(i)}
                  role={role}
                  motion={motion}
                />,
              );
            return (
              <Tap
                key={key}
                id={key}
                active={targets.has(key)}
                onAct={onAct}
                label={[
                  o.label,
                  i + 1,
                  piece ? t("filled", "gevul") : t("empty", "leeg"),
                  o.selectedIndices.includes(i) ? t("shaded", "ingekleur") : "",
                  role ? t("look here", "kyk hier") : "",
                ].join(" ")}
                style={[
                  s.slot,
                  { left: x, width: w },
                  role && { backgroundColor: ROLE[role].fill },
                  targets.has(key) && s.tapMe,
                ]}
              />
            );
          })}
        </Tap>
      </View>
    );
  });
  return (
    <View testID="model-strips">
      {rows}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {pieces}
      </View>
    </View>
  );
}

const polar = (cx, cy, r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];

// Sectors (pizzas) and liquid containers: equal wholes, weights set each part's share.
export function RoundBoard({ models, roles, targets, onAct, width, height, t }) {
  const n = models.length;
  const cell = Math.min(width / n, height);
  const r = cell * 0.42;
  return (
    <View testID="model-round">
      <View style={{ flexDirection: "row", justifyContent: "center" }}>
        {models.map((o) => {
          const liquid = o.geometry === "liquid";
          const total = sum(o.weights);
          const at = offsets(o.weights);
          const cx = cell / 2,
            cy = cell / 2;
          const objectRole = roles.get(o.id);
          return (
            <Tap
              key={o.id}
              id={o.id}
              active={targets.has(o.id)}
              onAct={onAct}
              label={`${o.label}: ${o.slots.filter(Boolean).length} ${t("of", "van")} ${o.slots.length} ${t("parts filled", "dele gevul")}, ${o.selectedIndices.length} ${t("shaded", "ingekleur")}`}
              style={{ width: cell, alignItems: "center" }}
            >
              <Svg width={cell} height={cell} viewBox={`0 0 ${cell} ${cell}`}>
                {liquid ? (
                  <Path
                    d={`M${cx - r * 0.7} ${cy - r} v${2 * r} h${1.4 * r} v${-2 * r}`}
                    stroke={objectRole ? ROLE[objectRole].stroke : targets.has(o.id) ? "#D79300" : TEAL}
                    strokeWidth={targets.has(o.id) ? 6 : 4}
                    fill="#F5FBFF"
                  />
                ) : (
                  <Circle
                    cx={cx}
                    cy={cy}
                    r={r + 6}
                    fill="#BA672B"
                    stroke={objectRole ? ROLE[objectRole].stroke : targets.has(o.id) ? "#D79300" : "#8E4A1C"}
                    strokeWidth={objectRole || targets.has(o.id) ? 5 : 2}
                  />
                )}
                {o.slots.map((piece, i) => {
                  const key = o.id + ".part." + i;
                  const role = roles.get(key);
                  const look = ROLE[role];
                  const selected = o.selectedIndices.includes(i);
                  const tap = targets.has(key);
                  let d, mx, my;
                  if (liquid) {
                    const h = (2 * r * o.weights[i]) / total;
                    const y = cy + r - (2 * r * at[i]) / total - h;
                    d = `M${cx - r * 0.66} ${y} h${1.32 * r} v${h} h${-1.32 * r} Z`;
                    [mx, my] = [cx, y + h / 2];
                  } else {
                    const a0 = (2 * Math.PI * at[i]) / total;
                    const a1 = a0 + (2 * Math.PI * o.weights[i]) / total;
                    const [x0, y0] = polar(cx, cy, r, a0);
                    const [x1, y1] = polar(cx, cy, r, a1);
                    const large = a1 - a0 > Math.PI ? 1 : 0;
                    d =
                      o.slots.length === 1
                        ? `M${cx} ${cy - r} A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`
                        : `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
                    [mx, my] = polar(cx, cy, r * 0.6, (a0 + a1) / 2);
                  }
                  const fill = piece
                    ? selected
                      ? GOLD
                      : liquid
                        ? "#48BDEC"
                        : "#F29E38"
                    : "#FFF7E6";
                  return (
                    <G key={key} testID={"target-" + key} onPress={tap ? onAct : undefined}>
                      <Path
                        d={d}
                        fill={look && !piece ? look.fill : fill}
                        stroke={look ? look.stroke : tap ? "#D79300" : "#B5986E"}
                        strokeWidth={look || tap ? 3.5 : 1.5}
                        strokeDasharray={look?.dash ?? (piece ? undefined : "5 4")}
                      />
                      {piece && !liquid && !selected && <Circle cx={mx} cy={my} r={Math.max(3, r * 0.08)} fill="#BB412B" />}
                      {selected && (
                        <SvgText x={mx} y={my + 6} fontSize={Math.max(14, r * 0.25)} fill={INK} textAnchor="middle" fontWeight="bold">
                          ✓
                        </SvgText>
                      )}
                    </G>
                  );
                })}
              </Svg>
              <Text style={s.roundName} numberOfLines={2}>
                {o.label}
              </Text>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

// Counters: shape and colour both differ, so colour is never the only cue.
export function Counters({ model: o, roles, targets, onAct, width, t }) {
  const size = Math.max(44, Math.min(64, width / Math.min(10, Math.max(4, o.items.length))));
  return (
    <View testID={"model-" + o.id} style={s.box}>
      <Text style={s.modelName}>{o.label}</Text>
      <View style={s.wrap}>
        {o.items.map((it) => {
          const role = roles.get(it.id);
          const selected = o.selectedIds.includes(it.id);
          const look = ROLE[role];
          return (
            <Tap
              key={it.id}
              id={it.id}
              active={targets.has(it.id)}
              onAct={onAct}
              label={[
                it.color === "red" ? t("red", "rooi") : t("blue", "blou"),
                it.shape === "circle" ? t("circle", "sirkel") : t("square", "vierkant"),
                selected ? t("chosen", "gekies") : "",
              ].join(" ")}
              style={[
                s.counterCell,
                { width: size, height: size },
                look && { backgroundColor: look.fill, borderColor: look.stroke, borderStyle: role === "hold" ? "dashed" : "solid" },
                targets.has(it.id) && s.tapMe,
              ]}
            >
              <View
                style={{
                  width: size * 0.62,
                  height: size * 0.62,
                  borderRadius: it.shape === "circle" ? size : 6,
                  backgroundColor: it.color === "red" ? "#C8432F" : "#2F6FC8",
                  borderWidth: selected ? 4 : 0,
                  borderColor: GOLD,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {selected && <Text style={s.tickLight}>✓</Text>}
              </View>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

export function Groups({ model: o, roles, targets, onAct, width, t }) {
  const coin = o.unit === "ZAR";
  const dot = coin ? 40 : o.groups.some((g) => g.members.length > 12) ? 16 : 22;
  const perRow = Math.max(1, Math.min(o.groups.length, Math.floor(width / 150)));
  return (
    <View testID={"model-" + o.id} style={s.box}>
      <Text style={s.modelName}>{o.label}</Text>
      <View style={s.wrap}>
        {o.groups.map((g, i) => {
          const role = roles.get(g.id);
          const look = ROLE[role];
          const selected = o.selectedGroupIds.includes(g.id);
          return (
            <Tap
              key={g.id}
              id={g.id}
              active={targets.has(g.id)}
              onAct={onAct}
              label={[
                t("Group", "Groep"),
                i + 1,
                g.members.length,
                coin ? "R" + o.unitValue : "",
                selected ? t("chosen", "gekies") : "",
              ].join(" ")}
              style={[
                s.group,
                { width: Math.max(130, width / perRow - 10) },
                selected && s.groupSelected,
                look && { backgroundColor: look.fill, borderColor: look.stroke, borderStyle: role === "hold" ? "dashed" : "solid" },
                targets.has(g.id) && s.tapMe,
              ]}
            >
              {selected && <Text style={s.groupTick}>✓</Text>}
              <View style={s.wrapTight}>
                {g.members.map((m) =>
                  coin ? (
                    <View key={m} testID={m} style={[s.coin, { width: dot, height: dot }]}>
                      <Text style={s.coinText}>R{o.unitValue}</Text>
                    </View>
                  ) : (
                    <View key={m} testID={m} style={[s.dot, { width: dot, height: dot }]} />
                  ),
                )}
              </View>
              <Text style={s.groupCount}>{coin ? "R" + o.unitValue * g.members.length : g.members.length}</Text>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

export function NumberLine({ model: o, roles, targets, onAct, width, t }) {
  const pad = 28;
  const h = 112;
  const y = 64;
  const len = width - 2 * pad;
  const lineRole = ROLE[roles.get(o.id)];
  return (
    <Tap
      id={o.id}
      active={targets.has(o.id)}
      onAct={onAct}
      label={`${o.label}: ${o.start} ${t("to", "tot")} ${o.end}, ${o.intervals} ${t("equal jumps", "gelyke spronge")}. ${o.marks.map((k) => k.label).join(", ")}`}
      style={[s.box, targets.has(o.id) && s.tapMe]}
    >
      <Text style={s.modelName}>{o.label}</Text>
      <Svg testID={"model-" + o.id} width={width} height={h} viewBox={`0 0 ${width} ${h}`}>
        <Line x1={pad} y1={y} x2={pad + len} y2={y} stroke={lineRole ? lineRole.stroke : INK} strokeWidth={lineRole ? 5 : 3} strokeDasharray={lineRole?.dash} />
        {Array.from({ length: o.intervals + 1 }, (_, i) => (
          <Line key={i} x1={pad + (len * i) / o.intervals} y1={y - 10} x2={pad + (len * i) / o.intervals} y2={y + 10} stroke={INK} strokeWidth={2} />
        ))}
        <SvgText x={pad} y={y + 32} fontSize={18} fill={INK} textAnchor="middle" fontWeight="bold">
          {o.start}
        </SvgText>
        <SvgText x={pad + len} y={y + 32} fontSize={18} fill={INK} textAnchor="middle" fontWeight="bold">
          {o.end}
        </SvgText>
        {o.marks.map((k) => {
          const x = pad + (len * k.n) / k.den;
          const look = ROLE[roles.get(o.id + ".mark." + k.id)];
          return (
            <G key={k.id}>
              <Circle cx={x} cy={y} r={8} fill={look ? look.fill : GOLD} stroke={look ? look.stroke : INK} strokeWidth={look ? 3 : 2} strokeDasharray={look?.dash} />
              <Rect x={x - 24} y={y - 50} width={48} height={28} rx={8} fill={look ? look.fill : "#FFF7E6"} stroke={look ? look.stroke : "#B5986E"} strokeWidth={look ? 3 : 1.5} strokeDasharray={look?.dash} />
              <SvgText x={x} y={y - 30} fontSize={16} fill={INK} textAnchor="middle" fontWeight="bold">
                {k.label}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </Tap>
  );
}

export function Grid({ model: o, roles, targets, onAct, width, height, t }) {
  const size = Math.max(22, Math.min(56, Math.floor(Math.min(width / o.columns, (height * 1.4) / o.rows))));
  // Squares smaller than a finger: the whole grid becomes one large target, and the squares
  // the instruction names are outlined.
  const wanted = o.cells.filter((c) => targets.has(c));
  const whole = wanted.length > 0 && size < 48;
  const shaded = o.selectedIds.length;
  return (
    <View testID={"model-" + o.id} style={s.box}>
      <Text style={s.modelName}>{o.label}</Text>
      <Tap
        id={o.id}
        active={whole}
        onAct={onAct}
        label={`${o.label}: ${o.rows * o.columns} ${t("squares", "blokkies")}, ${shaded} ${t("shaded", "ingekleur")}${whole ? `. ${t("Tap to shade", "Tik om in te kleur")} ${wanted.length}` : ""}`}
        style={[{ alignSelf: "center", width: size * o.columns + 6, padding: 1 }, whole && s.tapMe, { borderRadius: 6 }]}
      >
        {Array.from({ length: o.rows }, (_, r) => (
          <View key={r} style={{ flexDirection: "row" }}>
            {o.cells.slice(r * o.columns, (r + 1) * o.columns).map((c) => {
              const role = roles.get(c);
              const look = ROLE[role];
              const selected = o.selectedIds.includes(c);
              const style = [
                s.cell,
                { width: size, height: size },
                selected && s.cellSelected,
                look && { borderColor: look.stroke, borderWidth: 3, borderStyle: role === "hold" ? "dashed" : "solid" },
                targets.has(c) && (whole ? s.cellWanted : s.tapMe),
              ];
              const tick = selected && size >= 28 && <Text style={s.tickSmall}>✓</Text>;
              return whole ? (
                <View key={c} testID={"cell-" + c} style={style}>
                  {tick}
                </View>
              ) : (
                <Tap
                  key={c}
                  id={c}
                  active={targets.has(c)}
                  onAct={onAct}
                  label={selected ? t("shaded", "ingekleur") : t("blank", "leeg")}
                  style={style}
                >
                  {tick}
                </Tap>
              );
            })}
          </View>
        ))}
      </Tap>
    </View>
  );
}

// Lays out a frame's models in authored order, grouping consecutive strips and round models.
export default function Models({ models, ...rest }) {
  const blocks = [];
  for (const o of models) {
    const kind = o.kind === "pieces" ? (o.geometry === "strip" ? "strip" : "round") : o.kind;
    const last = blocks.at(-1);
    if (last && last.kind === kind && (kind === "strip" || kind === "round")) last.models.push(o);
    else blocks.push({ kind, models: [o] });
  }
  return (
    <View style={{ gap: 10 }}>
      {blocks.map((b) => {
        const key = b.models.map((o) => o.id).join("+");
        if (b.kind === "strip") return <StripBoard key={key} models={b.models} {...rest} />;
        if (b.kind === "round") return <RoundBoard key={key} models={b.models} {...rest} />;
        const Kind = { counters: Counters, groups: Groups, numberLine: NumberLine, grid: Grid }[b.kind];
        return <Kind key={key} model={b.models[0]} {...rest} />;
      })}
    </View>
  );
}

const s = StyleSheet.create({
  stripRow: { flexDirection: "row", alignItems: "center" },
  stripColumn: { justifyContent: "flex-start" },
  stripName: { color: TEAL, fontFamily: "NunitoSans_700Bold", fontSize: 15, paddingRight: 6 },
  track: { height: 52, borderRadius: 8, backgroundColor: "#FFF7E6", borderWidth: 1, borderColor: "#D8C39A" },
  slot: {
    position: "absolute",
    top: 0,
    bottom: 0,
    borderRightWidth: 1,
    borderColor: "#B5986E",
    borderStyle: "dashed",
  },
  piece: {
    position: "absolute",
    left: 0,
    top: 0,
    borderRadius: 6,
    backgroundColor: "#08756E",
    borderBottomWidth: 4,
    borderColor: "#054943",
    alignItems: "center",
    justifyContent: "center",
  },
  pieceSelected: { backgroundColor: GOLD, borderColor: "#C48425" },
  tick: { color: INK, fontSize: 20, fontFamily: "NunitoSans_700Bold" },
  tickLight: { color: "white", fontSize: 16, fontFamily: "NunitoSans_700Bold" },
  tickSmall: { color: INK, fontSize: 14, textAlign: "center" },
  tapMe: { borderColor: "#D79300", borderWidth: 3 },
  roundName: { color: TEAL, fontFamily: "NunitoSans_700Bold", fontSize: 15, textAlign: "center" },
  box: { gap: 6 },
  modelName: { color: TEAL, fontFamily: "NunitoSans_700Bold", fontSize: 15 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  wrapTight: { flexDirection: "row", flexWrap: "wrap", gap: 4, justifyContent: "center" },
  counterCell: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  group: {
    minHeight: 64,
    padding: 10,
    gap: 6,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#D8C39A",
    backgroundColor: "#FFF7E6",
    alignItems: "center",
  },
  groupSelected: { backgroundColor: "#FDE2B6", borderColor: "#C48425", borderWidth: 3 },
  groupTick: { position: "absolute", top: 4, right: 8, fontSize: 18, color: INK },
  groupCount: { fontFamily: "Fredoka_600SemiBold", fontSize: 18, color: INK },
  dot: { borderRadius: 30, backgroundColor: "#C8432F" },
  coin: {
    borderRadius: 30,
    backgroundColor: "#E2B25A",
    borderWidth: 2,
    borderColor: "#9C6B1E",
    alignItems: "center",
    justifyContent: "center",
  },
  coinText: { fontSize: 11, fontFamily: "NunitoSans_700Bold", color: INK },
  cell: { borderWidth: 1, borderColor: "#B5986E", backgroundColor: "#FFF7E6", alignItems: "center", justifyContent: "center" },
  cellSelected: { backgroundColor: GOLD },
  cellWanted: { borderColor: "#D79300", borderWidth: 2, borderStyle: "dashed" },
});

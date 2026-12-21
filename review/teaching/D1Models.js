// MIF3.2 DRAFT (founder review only): a copy of the approved Models.js with the D1 additions
// (tensOnes and jumpLine models; bundle, makeTens, countOn, jump, jumpTo, countOut and take
// actions the child does on the model, deciding for themselves when to stop).
// The approved renderer and its byte-identical phone copy (mobile/teaching) are unchanged.
// Adopting these additions needs founder approval and Astra's visual design.
// Reusable mathematical models for TeachingScene (WUI5d). Each model draws exactly the
// authored snapshot it is given: pieces (strip, sector, liquid, with unequal weights),
// counters, groups (counters or R10 coins), number lines and grids. Highlight roles come from
// the frame's attention groups: focus (amber), hold (lavender, dashed) and clue (mint).
// Selection is never shown by colour alone: selected parts also carry a mark.
import React, { useEffect, useRef, useState } from "react";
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

// MIF3.2: calls the live action's onDone once the child has finished. The timer depends only
// on "finished", so a redraw of the scene (the mascot blinks) never restarts it.
function useWhenDone(done, live, ms) {
  const cb = useRef(null);
  cb.current = live?.onDone;
  useEffect(() => {
    if (!done) return undefined;
    const id = setTimeout(() => cb.current?.(), ms);
    return () => clearTimeout(id);
  }, [done, ms]);
}

// Counters: shape and colour both differ, so colour is never the only cue.
export function Counters({ model: o, roles, targets, onAct, width, t, live }) {
  const size = Math.max(44, Math.min(64, width / Math.min(10, Math.max(4, o.items.length))));
  // MIF3.2: counting step by step. Each tap says the next number on that block. With "take"
  // the child may count past 10 and decides when they have 10; the board then checks.
  const [counted, setCounted] = useState([]);
  const [finished, setFinished] = useState(false);
  const [note, setNote] = useState(null);
  const take = live?.action.kind === "take";
  const goal = live ? (take ? live.action.count : o.items.length) : 0;
  useWhenDone(!!live && (take ? finished : counted.length === goal), live, 700);
  if (live)
    return (
      <View testID={"model-" + o.id} style={s.box}>
        <Text style={s.modelName}>{o.label}</Text>
        <View style={s.wrap}>
          {o.items.map((it) => {
            const n = counted.indexOf(it.id) + 1;
            const open = n === 0 && !finished && (take || counted.length < goal);
            return (
              <Pressable
                key={it.id}
                testID={"count-" + it.id}
                accessibilityRole="button"
                accessibilityLabel={n ? String(n) : t("block, not counted yet", "blokkie, nog nie getel nie")}
                disabled={!open}
                onPress={() => {
                  setNote(null);
                  setCounted((c) => [...c, it.id]);
                }}
                style={[s.counterCell, { width: size, height: size }, open && s.tapMe]}
              >
                <Cube size={size * 0.7} dim={false} />
                {n > 0 && (
                  <View style={s.badge}>
                    <Text style={s.badgeText}>{n}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
        <Text style={s.liveCount} accessibilityLiveRegion="polite">
          {finished ? t(`${goal}! Stop.`, `${goal}! Stop.`) : counted.length || " "}
        </Text>
        {take && !finished && (
          <View style={s.liveButtons}>
            {counted.length > 0 && (
              <LiveButton id="count-again" label={t("Start again", "Begin weer")} onPress={() => { setCounted([]); setNote(null); }} />
            )}
            <LiveButton
              id="have-count"
              strong
              label={t(`I have ${goal}`, `Ek het ${goal}`)}
              onPress={() =>
                counted.length === goal
                  ? setFinished(true)
                  : setNote(t(`You have ${counted.length}. We need ${goal}.`, `Jy het ${counted.length}. Ons het ${goal} nodig.`))
              }
            />
          </View>
        )}
        {note && <Text testID="live-note" style={s.liveNote} accessibilityLiveRegion="polite">{note}</Text>}
      </View>
    );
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

// MIF3.2 (D1 draft): one block, drawn with a lit top and a shaded side so it reads as a solid
// cube. A ten is the same ten blocks joined, so the child can see nothing new was added.
const BLOCK = "#FFCB57";
const BLOCK_SIDE = "#C48425";
function Cube({ size, dim }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(3, size * 0.14),
        backgroundColor: dim ? "#F3E3BF" : BLOCK,
        borderBottomWidth: Math.max(2, size * 0.14),
        borderRightWidth: Math.max(2, size * 0.1),
        borderColor: dim ? "#E2CFA4" : BLOCK_SIDE,
      }}
    />
  );
}

function Rod({ cube, fresh }) {
  return (
    <View style={[s.rod, fresh && s.rodFresh]}>
      {Array.from({ length: 10 }, (_, i) => (
        <Cube key={i} size={cube} />
      ))}
    </View>
  );
}

function Tally({ id, label, value, role, big }) {
  const look = ROLE[role];
  return (
    <View
      testID={id}
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[
        s.tally,
        look && { backgroundColor: look.fill, borderColor: look.stroke, borderStyle: role === "hold" ? "dashed" : "solid" },
      ]}
    >
      <Text style={[s.tallyValue, big && { fontSize: 40 }]}>{value}</Text>
      <Text style={s.tallyLabel}>{label}</Text>
    </View>
  );
}

// Tens and loose ones, with three live actions:
//   bundle    each tap puts one block in the ten-tray ("ten": one tap fills it, counting on
//             screen); a full tray joins into a ten.
//   makeTens  the child fills trays and decides when no more ten can be made. Trying with too
//             few shows "Only 6: not a ten" and the blocks go back; "No more tens" with 10 or
//             more still loose asks again.
//   countOn   the child counts the tens (10, 20, 30, 40) and then the loose ones (41, 42 ...).
export function TensOnes({ model: o, roles, width, t, live, motion }) {
  const a = live?.action;
  const [built, setBuilt] = useState(0);
  const [tray, setTray] = useState(0);
  const [finished, setFinished] = useState(false);
  const [note, setNote] = useState(null);
  const [counted, setCounted] = useState(0);
  const filling = useRef(null);
  useEffect(() => () => clearInterval(filling.current), []);
  const loose = o.ones - built * 10 - tray;
  const full = !!live && tray >= 10;
  const short = !!live && a.kind === "makeTens" && tray > 0 && tray < 10 && loose === 0 && !filling.current;
  useEffect(() => {
    if (!full) return undefined;
    const id = setTimeout(() => {
      setTray(0);
      setBuilt((b) => b + 1);
    }, motion ? 550 : 150);
    return () => clearTimeout(id);
  }, [full, motion]);
  // Too few for a ten: say so, then put the blocks back.
  useEffect(() => {
    if (!short) return undefined;
    setNote(t(`Only ${tray}: not enough for a ten.`, `Net ${tray}: nie genoeg vir ’n tien nie.`));
    const id = setTimeout(() => setTray(0), motion ? 1400 : 300);
    return () => clearTimeout(id);
  }, [short]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = o.tens + o.ones;
  const done =
    !!live &&
    (a.kind === "bundle" ? built === a.times : a.kind === "makeTens" ? finished : counted === total);
  useWhenDone(done, live, a?.kind === "countOn" ? 900 : motion ? 500 : 100);
  const tens = o.tens + built;
  const countOn = live && a.kind === "countOn";
  const busy = !live || countOn || done || tray >= 10 || short || filling.current || (a.kind === "bundle" && built >= a.times);
  const fill = (to) => {
    if (!motion) return setTray(to);
    filling.current = setInterval(() => {
      setTray((n) => {
        if (n + 1 >= to) {
          clearInterval(filling.current);
          filling.current = null;
        }
        return Math.min(to, n + 1);
      });
    }, 90);
  };
  const tap = () => {
    if (countOn) {
      if (counted >= o.tens && counted < total) setCounted((k) => k + 1);
      return;
    }
    if (busy || loose === 0) return;
    setNote(null);
    if (a.kind === "bundle" && a.each === "cube") return setTray((n) => n + 1);
    fill(Math.min(10, loose));
  };
  const countTen = () => {
    if (countOn && counted < o.tens) setCounted((k) => k + 1);
  };
  const stop = () => {
    if (loose >= 10)
      return setNote(t(`There are ${loose} loose blocks. Is there enough for a ten?`, `Daar is ${loose} los blokkies. Is daar genoeg vir ’n tien?`));
    setNote(null);
    setFinished(true);
  };
  const said = counted <= o.tens ? counted * 10 : o.tens * 10 + (counted - o.tens);
  const cube = width < 420 ? 18 : 22;
  const perRow = 10;
  const rows = Math.ceil(loose / perRow);
  const tensRole = ROLE[roles.get(o.id + ".tens")];
  const onesRole = ROLE[roles.get(o.id + ".ones")];
  const tensOpen = countOn && counted < o.tens;
  const onesOpen = countOn ? counted >= o.tens && counted < total : live && !busy;
  return (
    <View testID={"model-" + o.id} style={s.box}>
      <View style={s.tallies}>
        <Tally id={o.id + ".tens"} label={t("Groups of ten", "Groepe van tien")} value={tens} role={roles.get(o.id + ".tens")} big />
        <Tally id={o.id + ".ones"} label={t("Loose blocks", "Los blokkies")} value={loose} role={roles.get(o.id + ".ones")} big />
      </View>
      <View style={s.blockRow}>
        <Pressable
          testID={tensOpen ? "target-" + o.id + ".tens" : o.id + "-tens-area"}
          accessibilityRole={tensOpen ? "button" : undefined}
          accessibilityLabel={tensOpen ? t(`Count the next ten: ${(counted + 1) * 10}`, `Tel die volgende tien: ${(counted + 1) * 10}`) : t(`Groups of ten: ${tens}`, `Groepe van tien: ${tens}`)}
          disabled={!tensOpen}
          onPress={countTen}
          style={[s.tensArea, tensOpen && s.tapMe, tensRole && { borderColor: tensRole.stroke, borderWidth: 3 }]}
        >
          {tens === 0 ? (
            <Text style={s.emptyNote}>{t("No tens yet", "Nog geen tiene nie")}</Text>
          ) : (
            Array.from({ length: tens }, (_, i) => (
              <View key={i} style={s.rodWrap}>
                <Rod cube={cube - 4} fresh={live && i >= o.tens} />
                {countOn && i < counted && <Text style={s.rodCount}>{(i + 1) * 10}</Text>}
              </View>
            ))
          )}
        </Pressable>
        {live && !countOn && (
          <View testID={o.id + "-tray"} style={s.trayBox}>
            <Text style={s.trayTitle}>{t("Make a ten", "Maak ’n tien")}</Text>
            <View style={s.tray}>
              {Array.from({ length: 10 }, (_, i) => (
                <View key={i} style={[s.traySlot, { width: cube + 8, height: cube + 8 }]}>
                  {i < tray && <Cube size={cube} />}
                </View>
              ))}
            </View>
            <Text style={s.liveCount} accessibilityLiveRegion="polite">
              {tray || " "}
            </Text>
          </View>
        )}
      </View>
      <Pressable
        testID={onesOpen ? "target-" + o.id + ".ones" : "part-" + o.id + ".ones"}
        accessibilityRole={onesOpen ? "button" : undefined}
        accessibilityLabel={
          countOn
            ? t(`Loose blocks: ${loose}. Tap to count the next one.`, `Los blokkies: ${loose}. Tik om die volgende een te tel.`)
            : live
              ? t(`Loose blocks: ${loose}. Tap to fill the tray.`, `Los blokkies: ${loose}. Tik om die bak vol te maak.`)
              : t(`Loose blocks: ${loose}`, `Los blokkies: ${loose}`)
        }
        disabled={!onesOpen}
        onPress={tap}
        style={[
          s.pile,
          { minHeight: Math.max(56, rows * (cube + 4) + 16) },
          onesOpen && s.tapMe,
          onesRole && { borderColor: onesRole.stroke, borderWidth: 3 },
        ]}
      >
        <View style={[s.wrapTight, { maxWidth: perRow * (cube + 4) }]}>
          {Array.from({ length: loose }, (_, i) => (
            <View key={i} style={countOn && o.tens + i < counted ? s.cubeCounted : null}>
              <Cube size={cube} />
            </View>
          ))}
        </View>
      </Pressable>
      {countOn && (
        <Text testID="said" style={s.liveCount} accessibilityLiveRegion="polite">
          {counted ? said : " "}
        </Text>
      )}
      {live && a.kind === "makeTens" && !finished && (
        <View style={s.liveButtons}>
          <LiveButton id="no-more-tens" strong label={t("No more tens", "Geen tiene meer nie")} onPress={stop} />
        </View>
      )}
      {note && <Text testID="live-note" style={s.liveNote} accessibilityLiveRegion="polite">{note}</Text>}
    </View>
  );
}

// A number line with jumps. Big jumps are tens, small jumps are ones. Live actions:
//   jump    the child taps the next landing place: one tap, one jump, a fixed number of jumps.
//   jumpTo  the child chooses +10 or +1 (or one of them), can go back, and says "I'm there";
//           the board only agrees when they are at the target.
export function JumpLine({ model: o, roles, width, t, live }) {
  const a = live?.action;
  const [made, setMade] = useState([]);
  const [finished, setFinished] = useState(false);
  const [note, setNote] = useState(null);
  const to = a?.kind === "jumpTo";
  useWhenDone(!!live && (to ? finished : made.length === a.times), live, 450);
  const jumps = [...o.jumps, ...made.map((size) => ({ size }))];
  const at = o.at + sum(made);
  const pad = 26;
  const len = width - 2 * pad;
  const h = 166;
  const y = 104;
  const x = (n) => pad + (len * (n - o.start)) / (o.end - o.start);
  const big = ROLE[roles.get(o.id + ".big")];
  const small = ROLE[roles.get(o.id + ".small")];
  const mark = ROLE[roles.get(o.id + ".at")];
  let from = o.start;
  const arcs = jumps.map((j, i) => {
    const x1 = x(from);
    const x2 = x(from + j.size);
    from += j.size;
    const ten = j.size >= 10;
    const rise = ten ? 46 : 18;
    const look = ten ? big : small;
    return (
      <G key={i}>
        <Path
          d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - rise * 2} ${x2} ${y}`}
          stroke={look ? look.stroke : ten ? TEAL : "#2E8C74"}
          strokeWidth={look ? 4 : ten ? 3 : 2}
          strokeDasharray={look?.dash}
          fill="none"
        />
        {ten && (
          <SvgText x={(x1 + x2) / 2} y={y - rise - 6} fontSize={14} fill={INK} textAnchor="middle" fontWeight="bold">
            +{j.size}
          </SvgText>
        )}
      </G>
    );
  });
  const ticks = [];
  for (let n = o.start; n <= o.end; n++)
    ticks.push(
      <Line key={n} x1={x(n)} y1={y - (n % o.labelsEvery === 0 ? 10 : 5)} x2={x(n)} y2={y + (n % o.labelsEvery === 0 ? 10 : 5)} stroke={INK} strokeWidth={n % o.labelsEvery === 0 ? 2 : 1} />,
    );
  const labels = [];
  for (let n = o.start; n <= o.end; n += o.labelsEvery)
    labels.push(
      <SvgText key={n} x={x(n)} y={y + 30} fontSize={16} fill={INK} textAnchor="middle" fontWeight="bold">
        {n}
      </SvgText>,
    );
  const offers = !live || finished
    ? []
    : to
      ? a.sizes.filter((n) => at + n <= o.end)
      : made.length < a.times
        ? [a.size]
        : [];
  const there = () => {
    if (at === a.target) {
      setNote(null);
      return setFinished(true);
    }
    setNote(
      at < a.target
        ? t(`You are at ${at}. Keep going to ${a.target}.`, `Jy is by ${at}. Gaan aan tot by ${a.target}.`)
        : t(`You are at ${at}. That is past ${a.target}. Tap Back.`, `Jy is by ${at}. Dit is verby ${a.target}. Tik op Terug.`),
    );
  };
  const bigCount = jumps.filter((j) => j.size >= 10).length;
  const smallCount = jumps.length - bigCount;
  return (
    <View testID={"model-" + o.id} style={s.box}>
      <Text style={s.modelName}>{o.label}</Text>
      <View style={s.tallies}>
        <Tally id={o.id + ".big"} label={t("Big jumps of ten", "Groot spronge van tien")} value={bigCount} role={roles.get(o.id + ".big")} />
        <Tally id={o.id + ".small"} label={t("Small jumps of one", "Klein spronge van een")} value={smallCount} role={roles.get(o.id + ".small")} />
      </View>
      <View style={{ width, height: h }}>
        <Svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} accessibilityLabel={t(`Number line from ${o.start} to ${o.end}, now at ${at}`, `Getallelyn van ${o.start} tot ${o.end}, nou by ${at}`)}>
          <Line x1={pad} y1={y} x2={pad + len} y2={y} stroke={INK} strokeWidth={3} />
          {ticks}
          {labels}
          {arcs}
          <Circle cx={x(at)} cy={y} r={9} fill={mark ? mark.fill : GOLD} stroke={mark ? mark.stroke : INK} strokeWidth={mark ? 3 : 2} />
          {(at - o.start) % o.labelsEvery !== 0 && (
            <SvgText x={x(at)} y={y + 54} fontSize={18} fill={TEAL} textAnchor="middle" fontWeight="bold">
              {at}
            </SvgText>
          )}
        </Svg>
        {offers.map((size) => (
          <Pressable
            key={size}
            testID={"target-" + o.id + (to ? (size >= 10 ? ".ten" : ".one") : ".next")}
            accessibilityRole="button"
            accessibilityLabel={t(`Jump ${size} to ${at + size}`, `Spring ${size} na ${at + size}`)}
            onPress={() => {
              setNote(null);
              setMade((m) => [...m, size]);
            }}
            style={[s.landing, { left: Math.min(width - 56, Math.max(0, x(at + size) - 28)), top: y - (size >= 10 ? 100 : 76) }]}
          >
            <Text style={s.landingText}>+{size}</Text>
          </Pressable>
        ))}
      </View>
      {to && !finished && (
        <View style={s.liveButtons}>
          {made.length > 0 && (
            <LiveButton id="jump-back" label={t("Back", "Terug")} onPress={() => { setNote(null); setMade((m) => m.slice(0, -1)); }} />
          )}
          <LiveButton id="im-there" strong label={t("I'm there", "Ek is daar")} onPress={there} />
        </View>
      )}
      {note && <Text testID="live-note" style={s.liveNote} accessibilityLiveRegion="polite">{note}</Text>}
    </View>
  );
}

// MIF3.2: a large button under a live model ("No more tens", "I'm there", "I have 10").
function LiveButton({ id, label, onPress, strong }) {
  return (
    <Pressable testID={id} accessibilityRole="button" onPress={onPress} style={[s.liveButton, strong && s.liveButtonStrong]}>
      <Text style={s.liveButtonText}>{label}</Text>
    </Pressable>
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
        const Kind = {
          counters: Counters,
          groups: Groups,
          numberLine: NumberLine,
          grid: Grid,
          tensOnes: TensOnes,
          jumpLine: JumpLine,
        }[b.kind];
        const live = rest.live && rest.live.action.objectId === b.models[0].id ? rest.live : null;
        return <Kind key={key} model={b.models[0]} {...rest} live={live} />;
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
  badge: {
    position: "absolute",
    top: 2,
    right: 2,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: TEAL,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "white", fontFamily: "NunitoSans_700Bold", fontSize: 13 },
  liveCount: { fontFamily: "Fredoka_700Bold", fontSize: 30, color: TEAL, textAlign: "center", minHeight: 38 },
  tallies: { flexDirection: "row", gap: 10, justifyContent: "center" },
  tally: {
    flex: 1,
    maxWidth: 200,
    alignItems: "center",
    padding: 8,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#E7DABF",
    backgroundColor: "#FFFDF7",
  },
  tallyValue: { fontFamily: "Fredoka_700Bold", fontSize: 30, color: INK },
  tallyLabel: { fontFamily: "NunitoSans_700Bold", fontSize: 14, color: TEAL, textAlign: "center" },
  blockRow: { flexDirection: "row", gap: 10, alignItems: "stretch", justifyContent: "center", flexWrap: "wrap" },
  tensArea: {
    flexGrow: 1,
    minHeight: 120,
    minWidth: 120,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    padding: 8,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#D8C39A",
    backgroundColor: "#FFF7E6",
    alignItems: "flex-end",
    justifyContent: "center",
  },
  emptyNote: { alignSelf: "center", color: "#8A7650", fontFamily: "NunitoSans_400Regular", fontSize: 15 },
  rod: { gap: 1, padding: 2, borderRadius: 6, borderWidth: 2, borderColor: BLOCK_SIDE, backgroundColor: "#FFE7A8" },
  rodFresh: { borderColor: TEAL },
  trayBox: { alignItems: "center", gap: 4 },
  trayTitle: { fontFamily: "NunitoSans_700Bold", fontSize: 14, color: TEAL },
  tray: { flexDirection: "row", flexWrap: "wrap", width: 5 * 34, gap: 2, padding: 4, borderRadius: 10, backgroundColor: "#E9F3EF", borderWidth: 2, borderColor: "#2E8C74" },
  traySlot: { alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#B5D9CC", borderRadius: 6 },
  pile: { padding: 8, borderRadius: 16, borderWidth: 2, borderColor: "#D8C39A", backgroundColor: "#FFFDF7", alignItems: "center", justifyContent: "center" },
  landing: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFCB57",
    borderWidth: 3,
    borderColor: "#D79300",
    alignItems: "center",
    justifyContent: "center",
  },
  liveButtons: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" },
  liveButton: {
    minHeight: 52,
    minWidth: 120,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#D8C39A",
    backgroundColor: "#FFFDF7",
    alignItems: "center",
    justifyContent: "center",
  },
  liveButtonStrong: { backgroundColor: "#FFCB57", borderColor: "#C48425" },
  liveButtonText: { fontFamily: "Fredoka_600SemiBold", fontSize: 18, color: INK },
  liveNote: { fontFamily: "NunitoSans_700Bold", fontSize: 17, color: "#7A3A00", textAlign: "center" },
  rodWrap: { alignItems: "center", gap: 2 },
  rodCount: { fontFamily: "Fredoka_700Bold", fontSize: 16, color: TEAL },
  cubeCounted: { borderRadius: 4, borderWidth: 2, borderColor: TEAL, margin: -2 },
  landingText: { fontFamily: "Fredoka_700Bold", fontSize: 18, color: INK },
});

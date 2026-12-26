/**
 * The small drawings of a lesson (a shape with its sides counted, pizzas cut in pieces): lines,
 * shapes and words with their places, sent by the server. `lit` says how far the child is; a part is
 * there from `from` up to `to`. The same colours as the website (src/components/kids/TutorDraws.tsx).
 */
import React from "react";
import { Pressable, View } from "react-native";
import Svg, { Circle, G, Line, Path, Polygon, Polyline } from "react-native-svg";
import { LAVENDER, POINT, Tap } from "./kit";
import { Emoji, Label } from "./Pointing";

const INK = {
  shape: ["#bae6fd", "#075985", 4],
  solid: ["#fef3c7", "#78350f", 3],
  hidden: ["none", "#78350f", 2, "6 5"],
  outline: ["none", "#075985", 4],
  pale: ["#fafafa", "#a1a1aa", 2.5],
  stick: ["none", "#b45309", 2.6],
  band: ["none", "#f43f5e", 5],
  fine: ["none", "#d97706", 1.5],
  a: ["#7dd3fc", "#075985", 2.5],
  b: ["#fcd34d", "#92400e", 2.5],
  c: ["#6ee7b7", "#065f46", 2.5],
  line: ["none", "#52525b", 4],
  thin: ["none", "#a1a1aa", 2],
  lit: ["none", "#f97316", 8],
  spot: ["#f97316", "white", 2.5],
  glow: ["rgba(253,186,116,0.7)", "#ea580c", 4],
  fold: ["none", "#5b4fc4", 4, "9 7"],
  ring: ["none", "#006d70", 4],
  good: ["none", "#16a34a", 6],
};
const WORD = { good: "#15803d", lit: POINT, soft: "#52525b" };

/** A fish, a ball: drawn as ordinary text under the lines, see Emoji. */
const isThing = (p) => p.is === "text" && /[\ud83c-\ud83e\u2600-\u26ff\u2b50]/.test(p.t);

/** Words and numbers; "3/4" is drawn as a fraction. */
function Words({ part }) {
  const [x, y] = part.at;
  const size = part.size ?? 24;
  const fill = WORD[part.ink] ?? "#18181b";
  const fraction = /^(\d+)\/(\d+)$/.exec(part.t);
  if (!fraction) return <Label x={x} y={y + size * 0.36} size={size} fill={fill}>{part.t}</Label>;
  const wide = Math.max(fraction[1].length, fraction[2].length) * size * 0.6 + 6;
  return (
    <G>
      <Label x={x} y={y - size * 0.18} size={size} fill={fill}>{fraction[1]}</Label>
      <Line x1={x - wide / 2} x2={x + wide / 2} y1={y} y2={y} stroke="#18181b" strokeWidth={2.5} />
      <Label x={x} y={y + size * 0.92} size={size} fill={fill}>{fraction[2]}</Label>
    </G>
  );
}

function Part({ part }) {
  const [fill, stroke, strokeWidth, strokeDasharray] = INK[part.ink] ?? INK.line;
  const look = { fill, stroke, strokeWidth, strokeDasharray, strokeLinejoin: "round", strokeLinecap: "round" };
  const points = part.pts?.map((p) => p.join(",")).join(" ");
  switch (part.is) {
    case "poly":
      return part.open ? <Polyline points={points} {...look} fill="none" /> : <Polygon points={points} {...look} />;
    case "path":
      return <Path d={part.d} {...look} />;
    case "circle":
      return <Circle cx={part.at[0]} cy={part.at[1]} r={part.r} {...look} />;
    case "arrow": {
      const [x, y] = part.pts[part.pts.length - 1];
      const [px, py] = part.pts[part.pts.length - 2];
      const turn = Math.atan2(y - py, x - px);
      const tip = (side) => `${x + 15 * Math.cos(turn + side)},${y + 15 * Math.sin(turn + side)}`;
      const line = { ...look, fill: "none", strokeWidth: part.ink === "lit" ? 5 : strokeWidth };
      return (
        <G>
          <Polyline points={points} {...line} />
          <Polyline points={`${tip(2.5)} ${x},${y} ${tip(-2.5)}`} {...line} />
        </G>
      );
    }
    case "count":
      return (
        <G>
          <Circle cx={part.at[0]} cy={part.at[1]} r={part.t.length > 2 ? 18 : 14} fill={POINT} />
          <Label x={part.at[0]} y={part.at[1] + 6} size={17} fill="white">{part.t}</Label>
        </G>
      );
    case "text":
      return <Words part={part} />;
    default:
      return null;
  }
}

export function Drawn({ pic, hit, spots, room, high }) {
  const { w, h, parts, lit, taps } = pic;
  const k = Math.min(room / w, high / h, 1.3);
  const [tx, ty] = taps?.[Math.min(lit, taps.length - 1)] ?? [w / 2, h / 2];
  const place = (x, y) => ({ position: "absolute", width: 56, height: 56, left: x * k - 28, top: y * k - 28 });
  const seen = parts.filter((p) => lit >= (p.from ?? 0) && lit <= (p.to ?? Infinity));
  return (
    <View style={{ width: w * k, height: h * k }}>
      {seen.filter(isThing).map((p, i) => (
        <Emoji key={i} x={p.at[0] * k} y={p.at[1] * k} size={(p.size ?? 24) * k}>{p.t}</Emoji>
      ))}
      <Svg width={w * k} height={h * k} viewBox={`0 0 ${w} ${h}`}>
        {seen.map((p, i) => (isThing(p) ? null : <Part key={i} part={p} />))}
      </Svg>
      {!!spots &&
        pic.spots?.map(([x, y], i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={spots.labels[i]}
            accessibilityState={{ disabled: spots.tried.includes(i) }}
            disabled={spots.tried.includes(i)}
            onPress={() => spots.onPick(i)}
            style={[
              place(x, y),
              { borderRadius: 16, borderWidth: 2, borderColor: LAVENDER },
              spots.tried.includes(i) && { backgroundColor: "rgba(255,255,255,0.7)", opacity: 0.6 },
            ]}
          />
        ))}
      {!!hit && <Tap hit={hit} round={28} style={place(tx, ty)} />}
    </View>
  );
}

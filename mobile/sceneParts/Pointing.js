/**
 * What a step points at in its picture, and the pictures made for that: a clock with the numbers it
 * passes, a whole and its two parts, two bars end to end, stars in rows of five. The same drawings
 * as the website (src/components/kids/LessonPics.tsx); every number comes from the server.
 */
import React from "react";
import { View } from "react-native";
import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import { BOLD, POINT, Pop, range, T, Tap } from "./kit";
const { num } = require("./lessonState.cjs");

export const DARK = "#18181b";
/** About how wide a word is in Nunito Sans; a bit more than it really is. */
export const wide = (text, size) => text.length * size * 0.58;
export const Label = ({ size, fill = DARK, weight = "800", ...props }) => (
  <SvgText
    textAnchor="middle"
    fontFamily={weight === "800" ? BOLD : "NunitoSans_700Bold"}
    fontWeight={weight}
    fontSize={size}
    fill={fill}
    {...props}
  />
);
/** A caption under a picture: what all of it is together. */
export const Under = ({ text }) =>
  text ? (
    <Pop style={{ marginTop: 4, alignSelf: "center" }}>
      <T size={24} color={POINT} style={{ textAlign: "center" }}>{text}</T>
    </Pop>
  ) : null;
/** How much room a caption takes. */
export const underRoom = (text) => (text ? 36 : 0);
/** Emoji lie over a drawing as ordinary text: not every phone can draw them inside an SVG. */
export const Emoji = ({ x, y, size, children, opacity = 1 }) => (
  <View
    pointerEvents="none"
    style={{ position: "absolute", left: x - size, top: y - size * 0.7, width: size * 2, height: size * 1.4, alignItems: "center", justifyContent: "center", opacity }}
  >
    <T size={size}>{children}</T>
  </View>
);

/** A bracket under a piece of a number line, with how long it is. */
export function Bracket({ from, to, y, text }) {
  const [a, b] = from < to ? [from, to] : [to, from];
  const half = text === "1/2" ? "½" : text;
  return (
    <G>
      <Path d={`M${a + 2} ${y - 7} V${y} H${b - 2} V${y - 7}`} fill="none" stroke={POINT} strokeWidth={3} />
      <Label x={Math.max(wide(half, 20) / 2, (a + b) / 2)} y={y + 21} size={21} fill={POINT}>{half}</Label>
    </G>
  );
}

// ---------- A clock ----------

// The numbers round the outside need room; the face itself is the one of the question.
const FACE = { mid: 118, r: 88, size: 236 };
const spot = (minutes, far) => {
  const turn = (2 * Math.PI * minutes) / 60;
  return [FACE.mid + far * Math.sin(turn), FACE.mid - far * Math.cos(turn)];
};
const SECOND = "#0b7a75";

/** `tight`: the face alone, as big as fits. */
export function LessonClock({ pic, last, hit, room, high, tight = false }) {
  const { hour, minute, focus, rim = [], turns = 0, tally } = pic;
  const { mid, r } = FACE;
  const [from, size] = tight ? [mid - r - 3, 2 * r + 6] : [0, FACE.size];
  const side = Math.min(room, high, tight ? 400 : 300);
  // Both hands end before the numbers, so no hand covers the number that is spoken about.
  const [hx, hy] = spot(((hour % 12) + minute / 60) * 5, 32);
  const [mx, my] = spot(minute, 50);
  const lit = new Set(rim.map((x) => x.at));
  const newest = rim[rim.length - 1];
  const hand = (which) => (focus && focus !== which ? 0.18 : 1);
  const next = hit ? nextOnRim(pic, last) : undefined;
  const k = side / size;
  return (
    <View style={{ width: side, height: side }}>
      <Svg width={side} height={side} viewBox={`${from} ${from} ${size} ${size}`}>
        {/* Every round the long hand has made is one ring; half a round is half a ring. */}
        {range(Math.ceil(turns)).map((i) => {
          const far = r + 7 + i * 8;
          const whole = i + 1 <= turns;
          return (
            <Path
              key={i}
              d={`M${mid} ${mid - far} A${far} ${far} 0 0 1 ${mid} ${mid + far}${whole ? ` A${far} ${far} 0 0 1 ${mid} ${mid - far}` : ""}`}
              fill="none"
              stroke={i % 2 ? SECOND : POINT}
              strokeWidth={4.5}
            />
          );
        })}
        <Circle cx={mid} cy={mid} r={r} fill="white" stroke="#27272a" strokeWidth={4} />
        {range(60).map((i) => {
          const five = i % 5 === 0;
          const [x1, y1] = spot(i, r - 3);
          const [x2, y2] = spot(i, five ? r - 12 : r - 7);
          const on = lit.has(i);
          return (
            <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? POINT : "#3f3f46"} strokeWidth={on ? 4.5 : five ? 2.5 : 1} />
          );
        })}
        {range(12).map((i) => {
          const [x, y] = spot((i + 1) * 5, r - 26);
          return <Label key={i} x={x} y={y + 6} size={17} weight="700">{i + 1}</Label>;
        })}
        <Line x1={mid} y1={mid} x2={hx} y2={hy} stroke={DARK} strokeWidth={8} strokeLinecap="round" opacity={hand("short")} />
        <Line x1={mid} y1={mid} x2={mx} y2={my} stroke="#e11d48" strokeWidth={4.5} strokeLinecap="round" opacity={hand("long")} />
        <Circle cx={mid} cy={mid} r={5} fill={DARK} />
        {!!tally &&
          range(Math.ceil(turns)).map((i) => {
            const y = mid + i * 24 - (Math.ceil(turns) - 1) * 12;
            return (
              <G key={i}>
                <Circle cx={mid} cy={y} r={11.5} fill={i % 2 ? SECOND : POINT} />
                <Label x={mid} y={y + 5} size={14} fill="white">{i + 1 <= turns ? i + 1 : "½"}</Label>
              </G>
            );
          })}
        {/* The fives are all printed; of the single minutes only the one where the counting stops. */}
        {rim
          .filter((x) => x.n % 5 === 0 || x === newest)
          .map((x) => {
            const [tx, ty] = spot(x.at, r + 16);
            return <Label key={x.n} x={tx} y={ty + 5.5} size={16} fill={POINT}>{x.n}</Label>;
          })}
      </Svg>
      {next !== undefined && (
        <Tap hit={hit} round={24} style={{ width: 48, height: 48, left: spot(next, r - 26)[0] * k - 24, top: spot(next, r - 26)[1] * k - 24 }} />
      )}
    </View>
  );
}
/** The minute mark the child taps now. */
export const nextOnRim = (pic, last) => (last?.kind === "clock" ? last.rim?.[pic.rim.length]?.at : undefined);

// ---------- A whole and its parts ----------

/** The whole on top, both parts below it, each with its number (a "?" while it is not known). */
export function PartsOfWhole({ pic, room }) {
  const { total, part, open, ring } = pic;
  const share = Math.max(15, Math.min(85, (part / total) * 100));
  const box = (which, colours, words, dashed) => (
    <View style={{ flex: which === "part" ? share : 100 - share, opacity: ring && ring !== which ? 0.5 : 1, borderRadius: 14, borderWidth: 4, padding: 2, borderColor: ring === which ? POINT : "transparent" }}>
      <View style={[{ height: 56, borderRadius: 8, borderWidth: 4, alignItems: "center", justifyContent: "center" }, colours, dashed && { borderStyle: "dashed" }]}>
        <T size={21}>{words}</T>
      </View>
    </View>
  );
  return (
    <View style={{ width: Math.min(room, 340), gap: 4 }}>
      <View style={{ marginHorizontal: 6, height: 56, borderRadius: 8, borderWidth: 4, borderColor: "#3f3f46", backgroundColor: "#dcfce7", alignItems: "center", justifyContent: "center" }}>
        <T size={21}>{num(total)}</T>
      </View>
      <View style={{ flexDirection: "row" }}>
        {box("part", { borderColor: "#3b82f6", backgroundColor: "#dbeafe" }, num(part))}
        {box("rest", { borderColor: "#fb923c", backgroundColor: "#fff7ed" }, open ? "?" : num(total - part), open)}
      </View>
    </View>
  );
}

/** Both amounts end to end: one long bar. */
export function Joined({ pic, room }) {
  const total = pic.parts.reduce((a, p) => a + p.n, 0);
  return (
    <View style={{ width: Math.min(room, 320) }}>
      <T size={30} color={POINT} style={{ textAlign: "center" }}>?</T>
      <View style={{ height: 12, marginBottom: 8, borderWidth: 4, borderBottomWidth: 0, borderColor: POINT, borderTopLeftRadius: 8, borderTopRightRadius: 8 }} />
      <View style={{ flexDirection: "row" }}>
        {pic.parts.map((p, i) => (
          <View key={i} style={{ flex: Math.max(p.n / total, 0.2) }}>
            <View style={{ height: 56, borderWidth: 4, borderColor: "#3f3f46", borderLeftWidth: i ? 0 : 4, backgroundColor: i ? "#fdba74" : "#38bdf8" }} />
            <T size={19} style={{ textAlign: "center" }}>{p.label}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Stars in rows of five, with what the step counts. */
export function Stars({ pic, room, high }) {
  const { n, mark } = pic;
  const rows = Math.ceil(n / 5);
  const text = mark?.on === "all" ? mark.text : undefined;
  const s = Math.max(16, Math.min(50, (room - 56) / 5, (high - 8 - underRoom(text)) / rows));
  // The stars that are counted already stand in a ring; the rest get numbers.
  const done = mark?.on === "ten" ? 2 : mark?.on === "five" ? 1 : 0;
  const numbered = mark?.on === "count" || done > 0;
  return (
    <View>
      <View style={{ width: 5 * s + (done ? 48 : 0), height: rows * s }}>
        {done > 0 && (
          <>
            <View style={{ position: "absolute", left: -3, top: -3, width: 5 * s + 6, height: done * s + 4, borderRadius: 12, borderWidth: 3, borderColor: POINT, backgroundColor: "#ffedd5" }} />
            <View style={{ position: "absolute", left: 5 * s + 10, top: (done * s) / 2 - 16 }}><T size={24} color={POINT}>{5 * done}</T></View>
          </>
        )}
        {range(n).map((i) => {
          const [x, y] = [((i % 5) + 0.5) * s, (Math.floor(i / 5) + 0.5) * s];
          const k = i - 5 * done;
          return (
            <React.Fragment key={i}>
              <Emoji x={x} y={y} size={s * 0.74}>⭐</Emoji>
              {numbered && k >= 0 && <Emoji x={x} y={y + s * 0.03} size={Math.max(12, s * 0.34)}>{k + 1}</Emoji>}
            </React.Fragment>
          );
        })}
      </View>
      <Under text={text} />
    </View>
  );
}

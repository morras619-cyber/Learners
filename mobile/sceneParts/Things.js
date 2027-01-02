/** Things to share, group and lay in rows. */
import React from "react";
import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { INK, POINT, Pop, range, T, Tap } from "./kit";
import { Under, underRoom } from "./Pointing";

const BLUE = "#3b82f6";
const WARM = "#fb923c";
const wrap = { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" };
const Dot = ({ px, color = BLUE }) => (
  <View style={{ width: px, height: px, borderRadius: px / 2, backgroundColor: color }} />
);
const Face = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Circle cx={20} cy={20} r={18} fill="#ffc83d" />
    <Circle cx={14} cy={17} r={2.5} fill={INK} />
    <Circle cx={26} cy={17} r={2.5} fill={INK} />
    <Path d="M12 24 q8 8 16 0" stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
  </Svg>
);
/** The pile that is still to be shared or grouped. */
function Pile({ n, px, color, back, hit, room }) {
  return (
    <View>
      <View
        style={[
          wrap,
          {
            gap: 6, minHeight: 56, minWidth: 128, maxWidth: Math.min(room, 10 * (px + 6) + 24),
            alignItems: "center", borderRadius: 24, backgroundColor: back, padding: 12,
          },
        ]}
      >
        {range(n).map((i) => (
          <Dot key={i} px={px} color={color} />
        ))}
      </View>
      {hit && <Tap hit={hit} round={26} style={{ top: -6, bottom: -6, left: -6, right: -6 }} />}
    </View>
  );
}

export function Sharing({ pic, hit, big, room, high }) {
  const { kids, rounds } = pic;
  const left = pic.total - rounds * kids;
  const most = Math.ceil(pic.total / kids);
  // The tallest pile a child can get must fit under the face.
  const px = Math.max(9, Math.min(big ? 24 : 20, (high - 150) / most - 4));
  const each = Math.min(80, (room - 8 * (kids - 1)) / kids);
  return (
    <View style={{ alignItems: "center", gap: 12 }}>
      <Pile n={left} px={px} color={WARM} back="#fff1d6" hit={hit} room={room} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        {range(kids).map((k) => (
          <View key={k} style={{ width: each, alignItems: "center", gap: 4 }}>
            <Face size={Math.min(40, each)} />
            <View
              style={{
                width: "100%", alignItems: "center", gap: 4, borderRadius: 16, paddingVertical: 8,
                backgroundColor: "#e4f1fb", minHeight: Math.min(5, most) * (px + 4) + 16,
              }}
            >
              {range(rounds).map((r) => (
                <Pop key={r} delay={r === rounds - 1 ? k * 90 : 0}>
                  <Dot px={px} color={WARM} />
                </Pop>
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export function Grouping({ pic, hit, room }) {
  const { total, size, made } = pic;
  const px = total <= 12 ? 24 : total <= 24 ? 17 : 11;
  const used = Math.min(total, made * size);
  const across = Math.min(size, size <= 3 ? size : Math.ceil(Math.sqrt(size)));
  return (
    <View style={{ alignItems: "center", gap: 16 }}>
      {used < total && <Pile n={total - used} px={px} color={BLUE} back="#f3f1fb" hit={hit} room={room} />}
      <View style={[wrap, { gap: 8, maxWidth: room }]}>
        {range(made).map((g) => {
          const n = Math.min(size, total - g * size);
          const odd = n < size;
          return (
            <Pop
              key={g}
              style={[
                wrap,
                {
                  gap: 4, borderRadius: 16, borderWidth: 3, padding: 6, width: across * (px + 4) + 20,
                  borderColor: odd ? WARM : "#bfdbfe", borderStyle: odd ? "dashed" : "solid",
                },
              ]}
            >
              {range(n).map((i) => (
                <Dot key={i} px={px} color={odd ? WARM : BLUE} />
              ))}
            </Pop>
          );
        })}
      </View>
    </View>
  );
}

/** Empty boxes that the child fills, one equal group in each; then one count for every box. */
export function Plates({ pic, hit, room, high }) {
  const { count, size, filled, said = 0, total } = pic;
  const across = size <= 4 ? Math.min(size, 2) : size <= 6 ? 3 : size <= 8 ? 4 : 5;
  const down = Math.ceil(size / across);
  const wanted = size <= 4 ? 28 : size <= 6 ? 24 : 18;
  // Many boxes: small ones, four next to each other, as on the website.
  const many = count > 8 || (count > 6 && size > 4);
  const boxOf = (px) => (many ? 68 : Math.max(72, across * (px + 4) + 22));
  const perRow = many ? 4 : count === 4 || boxOf(wanted) > 100 ? 2 : 3;
  const rows = Math.ceil(count / perRow);
  const px = many
    ? Math.max(5, Math.floor(Math.min(56 / across, ((high - (total ? 58 : 0)) / rows - 22 - 14) / down) - 4))
    : Math.max(8, Math.min(wanted, ((high - (total ? 58 : 0)) / rows - 32 - 18) / down - 4, ((room - 16 * (perRow - 1)) / perRow - 22) / across - 4));
  const box = boxOf(px);
  const next = !hit ? -1 : hit.ask === "plate" ? filled : said;
  return (
    <View style={{ alignItems: "center", gap: 6 }}>
      <View style={[wrap, { columnGap: many ? 8 : 16, maxWidth: perRow * (box + 16) }]}>
        {range(count).map((i) => (
          <View key={i} style={{ alignItems: "center" }}>
            <View>
              <View
                style={[
                  wrap,
                  {
                    width: box, height: Math.max(many ? (hit ? 42 : 34) : 52, down * (px + 4) + (many ? 12 : 16)), alignItems: "center", alignContent: "center", gap: 4,
                    borderRadius: 16, borderWidth: 4,
                  },
                  i < filled ? { borderColor: "#bfdbfe" } : { borderColor: "#d4d4d8", borderStyle: "dashed" },
                ]}
              >
                {i < filled && range(size).map((k) => <Pop key={k}><Dot px={px} /></Pop>)}
              </View>
              {hit && i === next && <Tap hit={hit} style={{ top: -4, bottom: -4, left: -4, right: -4 }} />}
            </View>
            <View style={{ height: many ? 22 : 30 }}>
              {i < said && <Pop><T size={many ? 16 : 23} color={POINT}>{(i + 1) * size}</T></Pop>}
            </View>
          </View>
        ))}
      </View>
      {!!total && (
        <Pop style={{ borderRadius: 16, borderWidth: 4, borderColor: POINT, paddingHorizontal: 14 }}>
          <T size={34}>{total}</T>
        </Pop>
      )}
    </View>
  );
}

export function Rows({ pic, last, hit, room, high }) {
  const { mark, first } = pic;
  // Dots that turn: rows become columns, and every dot keeps its size.
  const turns = last?.kind === "dots" && last.cols !== pic.cols;
  const rows = last?.kind === "dots" && !turns ? last.rows : pic.rows;
  const [long, tall] = first ? [Math.max(rows, pic.cols), Math.max(rows, pic.cols)] : [pic.cols, rows];
  const text = mark?.on === "all" ? mark.text : undefined;
  const side = mark?.on === "rows" || mark?.on === "row" ? 44 : 0;
  const split = hit?.ask === "split" || hit?.ask === "turn";
  const px = Math.max(5, Math.floor(Math.min(30, (room - 40 - 2 * side) / long - 6, (high - underRoom(text) - 20) / tall - 8)));
  const lit = (r, c) =>
    (pic.splitAt !== undefined && c >= pic.splitAt) || (first === "row" && r === 0) || (first === "col" && c === 0);
  return (
    <View style={{ paddingHorizontal: side }}>
      <View style={[{ gap: 8 }, mark?.on === "all" && { padding: 8, borderRadius: 16, borderWidth: 4, borderColor: POINT }]}>
        {range(rows).map((r) => {
          const there = r < pic.rows;
          const Row = there ? Pop : View;
          return (
            <View
              key={`${r}-${there}`}
              style={[
                mark?.on === "split" && r === mark.n && { marginTop: 20 },
                mark?.on === "row" && r === 0 && { padding: 4, borderRadius: 12, borderWidth: 4, borderColor: POINT },
              ]}
            >
              {(mark?.on === "rows" || (mark?.on === "row" && r === 0)) && (
                <View style={{ position: "absolute", right: "100%", top: 0, bottom: 0, width: side, paddingRight: 8, alignItems: "flex-end", justifyContent: "center" }}>
                  <T size={Math.min(23, Math.max(14, px + 6))} color={POINT}>{mark.on === "row" ? mark.text : (r + 1) * (mark.by ?? 1)}</T>
                </View>
              )}
              <Row style={[{ flexDirection: "row", justifyContent: "center", gap: 6 }, !there && { opacity: 0.2 }]}>
                {range(pic.cols).map((c) => (
                  <View key={c} style={pic.splitAt === c && { marginLeft: 24 }}>
                    <Dot px={px} color={!there ? "#a1a1aa" : lit(r, c) ? WARM : BLUE} />
                  </View>
                ))}
              </Row>
              {hit && !split && r === pic.rows && (
                <Tap hit={hit} style={{ left: -12, right: -12, height: 48, top: px / 2 - 24 }} />
              )}
            </View>
          );
        })}
        {hit && split && <Tap hit={hit} style={{ top: -12, bottom: -12, left: -12, right: -12 }} />}
      </View>
      <Under text={text} />
    </View>
  );
}

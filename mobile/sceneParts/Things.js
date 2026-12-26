/** Things to share, group and lay in rows. */
import React from "react";
import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { INK, Pop, range, Tap } from "./kit";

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

export function Rows({ pic, last, hit, room, high }) {
  const rows = last?.kind === "dots" ? last.rows : pic.rows;
  const split = hit?.ask === "split";
  const px = Math.max(5, Math.floor(Math.min(30, (room - 40) / pic.cols - 6, high / rows - 8)));
  const across = pic.splitAt !== undefined;
  return (
    <View style={{ gap: 8 }}>
      {range(rows).map((r) => {
        const there = r < pic.rows;
        const Row = there ? Pop : View;
        return (
          <View key={`${r}-${there}`}>
            <Row style={[{ flexDirection: "row", justifyContent: "center", gap: 6 }, !there && { opacity: 0.2 }]}>
              {range(pic.cols).map((c) => (
                <View key={c} style={pic.splitAt === c && { marginLeft: 24 }}>
                  <Dot px={px} color={!there ? "#a1a1aa" : across && c >= pic.splitAt ? WARM : BLUE} />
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
  );
}

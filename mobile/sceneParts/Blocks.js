/** Tens and ones: sticks in bundles, and the approved base-ten blocks. */
import React from "react";
import { Pressable, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { POINT, Pop, range, T, Tap } from "./kit";

/** `called`: the name of the tens and of the ones. */
export function Sticks({ tens, ones, hit, big, called, room, high }) {
  const named = (i, heapOf) =>
    called?.[i] ? (
      <View style={{ alignItems: "center" }}>
        {heapOf}
        <Pop><T size={23} color={POINT}>{called[i]}</T></Pop>
      </View>
    ) : heapOf;
  const onTens = hit && ["openTen", "addTens", "takeTens"].includes(hit.ask);
  // An empty place where loose sticks must come is a row too.
  const fives = Math.ceil(ones / 5) || (hit && !onTens ? 1 : 0);
  // How many rows there will be: a bundle is 72 wide with its space, five loose ones 77.
  const inRows = (n, wide) => Math.ceil(n / Math.max(1, Math.floor(room / wide)));
  const rows = tens * 72 + fives * 77 + 24 <= room ? 1 : inRows(tens, 72) + inRows(fives, 77);
  const tall = Math.max(64, Math.min(big ? 130 : 110, high / rows - 24 - (called ? 36 : 0)));
  const stick = (k) => <View key={k} style={{ width: 5, height: tall, borderRadius: 3, backgroundColor: "#b45309" }} />;
  const all = { top: -8, bottom: -8, left: -8, right: -8 };
  const heap = { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", minHeight: tall, minWidth: 56, maxWidth: room - 16 };
  return (
    <View
      style={{
        flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "flex-end",
        columnGap: 24, rowGap: 20, maxWidth: room,
      }}
    >
      {(tens > 0 || onTens) && named(0,
        <View style={[heap, { gap: 12 }]}>
          {range(tens).map((i) => (
            <Pop key={i} style={{ flexDirection: "row", gap: 1 }}>
              {range(10).map(stick)}
              <View
                style={{
                  position: "absolute", top: tall / 2 - 6, height: 12, left: -2, right: -2,
                  borderRadius: 4, backgroundColor: "#f43f5e",
                }}
              />
            </Pop>
          ))}
          {onTens && <Tap hit={hit} style={all} />}
        </View>,
      )}
      {(ones > 0 || (hit && !onTens)) && named(1,
        <View style={[heap, { columnGap: 20, rowGap: 8 }]}>
          {/* In fives, so a child can count them. */}
          {range(Math.ceil(ones / 5)).map((g) => (
            <View key={g} style={{ flexDirection: "row", gap: 8 }}>
              {range(Math.min(5, ones - g * 5)).map((k) => (
                <Pop key={k}>{stick(0)}</Pop>
              ))}
            </View>
          ))}
          {hit && !onTens && <Tap hit={hit} style={all} />}
        </View>,
      )}
    </View>
  );
}

const MATERIAL = {
  ones: { face: "#3adad1", top: "#d6fff6", side: "#0bb2ad", edge: "#006d70" },
  tens: { face: "#ffc339", top: "#fff3ae", side: "#ee8d0c", edge: "#aa5003" },
  hundreds: { face: "#b0a6f7", top: "#f3f0ff", side: "#8b80e8", edge: "#463b9e" },
};
/** Real cubes on the approved 26-unit grid: 1, a column of 10, or 10 by 10. */
function Block({ kind, cube }) {
  const m = MATERIAL[kind];
  const cols = kind === "hundreds" ? 10 : 1;
  const rows = kind === "ones" ? 1 : 10;
  const [w, h] = [26 * cols, 26 * rows];
  const lines = [
    ...range(rows - 1).map((i) => `M0 ${6.6 + 26 * (i + 1)}H${w}`),
    ...range(cols - 1).map((i) => `M${26 * (i + 1)} 6.6V${h + 6.6}`),
  ].join("");
  const edge = { stroke: m.edge, strokeWidth: kind === "ones" ? 1.2 : 2, strokeLinejoin: "round" };
  return (
    <Svg width={((w + 9) * cube) / 26} height={((h + 9) * cube) / 26} viewBox={`-1 -1 ${w + 9} ${h + 9}`}>
      <Path d={`M0 6.6L7 0H${w + 7}L${w} 6.6Z`} fill={m.top} {...edge} />
      <Path d={`M${w} 6.6L${w + 7} 0V${h}L${w} ${h + 6.6}Z`} fill={m.side} {...edge} />
      <Rect y={6.6} width={w} height={h} rx={kind === "ones" ? 3 : 1} fill={m.face} {...edge} />
      {!!lines && <Path d={lines} fill="none" {...edge} />}
    </Svg>
  );
}

const PLACE = { openHundredBlock: "hundreds", openTenBlock: "tens" };
/** Is there something in these blocks for this tap? */
export const blocksTake = (ask, blocks) =>
  ["makeTen", "makeHundred"].includes(ask) || (blocks?.[PLACE[ask]] ?? 0) > 0;

export function BlockRow({ blocks, hit, room }) {
  const { hundreds, tens, ones } = blocks;
  // Never under 6 a cube: smaller, a ten is only a stripe.
  const cube = hundreds > 0 || tens > 9 ? 6 : tens > 0 ? 10 : 20;
  // Loose ones that must be tied are one heap; the whole heap can be tapped.
  const heap = hit && ["makeTen", "makeHundred"].includes(hit.ask);
  const some = (kind, n) => {
    const on = !heap && hit && PLACE[hit.ask] === kind;
    return range(n).map((i) => {
      const block = <Block kind={kind} cube={heap ? 10 : cube} />;
      // Any one of them will do. The last one has the ring, and is the one that is read out.
      if (on && i < n - 1)
        return (
          <Pressable key={`${kind}-${i}`} accessible={false} importantForAccessibility="no" onPress={hit.onTap}
            style={{ minHeight: 48 }}>
            {block}
          </Pressable>
        );
      return (
        <View key={`${kind}-${i}`} style={{ alignItems: "center", zIndex: on ? 5 : 0 }}>
          <Pop>{block}</Pop>
          {on && (
            <Tap hit={hit} style={{ top: -6, bottom: -6, alignSelf: "center", width: kind === "tens" ? 48 : 76 }} />
          )}
        </View>
      );
    });
  };
  const line = { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "center", columnGap: 4, rowGap: 6 };
  return (
    <View>
      <View style={[line, { maxWidth: room - 24 }]}>
        {some("hundreds", hundreds)}
        {/* Tens and ones stay together when the row is full. */}
        <View style={[line, hundreds > 0 && { marginLeft: 6 }]}>
          {some("tens", tens)}
          {ones > 0 && (
            <View style={[line, { columnGap: 2, rowGap: 2, justifyContent: "flex-start", marginLeft: 4, width: hundreds > 0 || tens > 0 ? 82 : 146 }]}>
              {range(ones).map((i) => (
                <Block key={i} kind="ones" cube={Math.max(cube, 12)} />
              ))}
            </View>
          )}
        </View>
      </View>
      {heap && <Tap hit={hit} style={{ top: -12, bottom: -12, left: -12, right: -12 }} />}
    </View>
  );
}

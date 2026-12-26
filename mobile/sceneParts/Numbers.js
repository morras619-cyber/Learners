/** Numbers: sums and rows of numbers, a place value table, and an area picture for ×. */
import React from "react";
import { Pressable, Text, View } from "react-native";
import { BlockRow } from "./Blocks";
import { Box, INK, LAVENDER, POINT, Pop, range, Spot, T, Tap, toneOf, Words } from "./kit";
import { Under, underRoom } from "./Pointing";
const { num } = require("./lessonState.cjs");

const wrap = { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center" };
const LIT = { backgroundColor: "#fef08a", borderRadius: 10, paddingHorizontal: 5 };

function Token({ token, size, mark }) {
  if (mark?.on === "piece") {
    const { from, to } = mark;
    return (
      <T size={size} color={toneOf(token.tone)}>
        {token.text.slice(0, from)}
        <Text style={{ backgroundColor: "#fef08a" }}>{token.text.slice(from, to)}</Text>
        {token.text.slice(to)}
      </T>
    );
  }
  const [before, after] = token.text.split("□");
  const lit = token.tone === "answer" && after === undefined;
  const words = (text) => !!text && <Words text={text} size={size} color={toneOf(token.tone)} scale={1} />;
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", maxWidth: "100%" }, lit && LIT]}>
      {/* A box inside a fraction is drawn by the fraction itself. */}
      {after === undefined || /[\d□]\/|\/□/.test(token.text) ? words(token.text) : (
        <>
          {words(before)}
          <Box size={size} />
          {words(after)}
        </>
      )}
    </View>
  );
}

export function Lines({ pic, blocks, hit, spots, big, room, high }) {
  if (spots)
    return (
      <View style={[wrap, { gap: 8 }]}>
        {pic.lines[0].map((t, i) => (
          <Spot key={i} spots={spots} i={i}>
            <T size={28} style={t.tone === "answer" && LIT}>{t.text}</T>
          </Spot>
        ))}
      </View>
    );
  const chars = Math.max(1, ...pic.lines.map((l) => l.reduce((n, t) => n + t.text.length + 1, 0)));
  const track =
    pic.lines.length === 1 && pic.lines[0].length > 2 && !/[=+−×÷]/.test(pic.lines[0].map((t) => t.text).join(""));
  const full = track
    ? Math.max(big ? 28 : 22, Math.min(big ? 46 : 36, (room - 16) / (chars * 0.72)))
    : Math.max(20, Math.min(big ? 48 : 42, (room - 16) / (chars * 0.6), (high - 60) / 1.6 / pic.lines.length));
  // Three rows of numbers over many blocks, on a low screen: smaller, so the answers stay in sight.
  const crowded = blocks?.hundreds > 5 && pic.lines.length > 2 && high < 340;
  const size = blocks ? Math.min(full, crowded ? 21 : blocks.hundreds > 5 ? 26 : 30) : full;
  return (
    <View style={{ alignItems: "center", gap: crowded ? 6 : 12, maxWidth: room }}>
      <View style={{ alignItems: "center", gap: crowded ? 2 : 6 }}>
        {pic.lines.map((line, i) => (
          <View key={i} style={[wrap, { columnGap: size * (track ? 0.5 : 0.25), rowGap: 4 }]}>
            {line.map((t, k) => (
              <Token key={`${k}-${t.text}`} token={t} size={size} mark={pic.mark} />
            ))}
          </View>
        ))}
      </View>
      {blocks && <BlockRow blocks={blocks} hit={hit} room={room} />}
    </View>
  );
}

export function Chart({ pic, last, hit, spots, headings, room }) {
  const places = Math.max(...pic.numbers.map((n) => String(n).length));
  const target = last?.kind === "chart" ? last.highlight : undefined;
  const byDigit = spots && spots.labels.length === pic.numbers.length && pic.highlight !== undefined;
  const size = places > 5 ? 28 : 34;
  const { mark } = pic;
  const later = (p) => mark?.on === "later" && pic.highlight !== undefined && p < pic.highlight;
  const wide = Math.min(80, (room - 4 * (places - 1)) / places);
  return (
    <View>
    <View style={{ flexDirection: "row", gap: 4 }}>
      {range(places).map((c) => {
        const p = places - 1 - c;
        const lit = p === pic.highlight;
        return (
          <View
            key={p}
            style={[
              { width: wide, gap: 2, padding: 3, borderRadius: 14, backgroundColor: lit ? "#facc15" : "#e4e4e7" },
              later(p) && { opacity: 0.3 },
              mark?.on === "left" && c === 0 && { padding: 0, borderWidth: 3, borderColor: POINT },
            ]}
          >
            <T
              size={16}
              color={mark?.on === "names" ? POINT : "#3f3f46"}
              style={[
                { textAlign: "center", paddingVertical: 3 },
                mark?.on === "names" && { paddingVertical: 1, borderWidth: 2, borderColor: POINT, borderRadius: 11, backgroundColor: "#ffedd5" },
              ]}
            >
              {headings[p] ?? ""}
            </T>
            {pic.numbers.map((n, r) => {
              const digit = String(n).at(-1 - p) ?? "";
              const words = <T size={size}>{digit}</T>;
              return (
                <View
                  key={r}
                  style={{ height: 54, alignItems: "center", justifyContent: "center", backgroundColor: lit ? "#fef08a" : "white" }}
                >
                  {byDigit && lit ? <Spot spots={spots} i={r}>{words}</Spot> : words}
                </View>
              );
            })}
            {hit && p === target && <Tap hit={hit} style={{ top: -4, bottom: -4, left: -4, right: -4 }} />}
            {spots && !byDigit && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={headings[p]}
                accessibilityState={{ disabled: spots.tried.includes(c) }}
                disabled={spots.tried.includes(c)}
                onPress={() => spots.onPick(c)}
                style={[
                  { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, minHeight: 48, borderRadius: 14, borderWidth: 2, borderColor: LAVENDER },
                  spots.tried.includes(c) && { backgroundColor: "rgba(255,255,255,0.6)" },
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
    <Under text={mark?.on === "worth" ? mark.text : undefined} />
    </View>
  );
}

export function Area({ rowParts, colParts, filled, gap, mark, room, high }) {
  const heads = mark?.on === "heads";
  const all = mark?.on === "all" ? mark.text : undefined;
  const tall = Math.max(48, Math.min(80, (high - 60 - (heads ? 52 : 0) - underRoom(all)) / rowParts.length));
  const cell = { flex: 1, alignItems: "center", justifyContent: "center" };
  const side = { width: 62, alignItems: "flex-end", paddingRight: 6 };
  return (
    <View style={{ width: room - 8, gap: 6 }}>
      {heads && (
        <Pop style={{ marginLeft: 68 }}>
          <T size={28} color={POINT} style={{ textAlign: "center" }}>{mark.text}</T>
          <View style={{ height: 12, marginHorizontal: 24, borderWidth: 4, borderBottomWidth: 0, borderColor: POINT, borderTopLeftRadius: 8, borderTopRightRadius: 8 }} />
        </Pop>
      )}
      <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
        <View style={side}><T size={24} color="#71717a">×</T></View>
        {colParts.map((c, i) => (
          <View key={i} style={cell}><T size={24} color="#aa5003">{num(c)}</T></View>
        ))}
      </View>
      {rowParts.map((r, ri) => (
        <View key={ri} style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
          <View style={side}><T size={24} color="#006d70">{num(r)}</T></View>
          {colParts.map((c, ci) => {
            const k = ri * colParts.length + ci;
            const done = k < filled;
            const open = mark?.on === "open" && k === filled;
            return (
              <Pop
                key={`${ci}-${done}`}
                style={[
                  cell,
                  { height: tall, borderRadius: 12, borderWidth: 3 },
                  done ? { borderColor: "#22c55e", backgroundColor: "#dcfce7" } : { borderColor: "#d4d4d8", backgroundColor: "white" },
                  open && { borderStyle: "dashed", borderColor: POINT },
                ]}
              >
                {done ? <T size={24} color={INK}>{num(r * c)}</T> : open ? <T size={24} color={POINT}>{mark.text}</T> : gap && k === filled ? <Box size={24} /> : null}
              </Pop>
            );
          })}
        </View>
      ))}
      <Under text={all} />
    </View>
  );
}

/**
 * "Now you": the child's own question comes back with its own picture, as big as the free space
 * allows, and with the answers to choose from where the question says nothing without them. The same
 * as the website (src/components/kids/OwnPicture.tsx). `own`: {visual, visualText, choices}.
 */
import React, { useState } from "react";
import { View } from "react-native";
import PracticeVisual from "../PracticeVisual";
import { BarGraph, Picto, Table } from "./Graphs";
import { INK, Words } from "./kit";
import { LessonClock } from "./Pointing";

/** Short answers to choose from, that the question itself does not name ("Which one is bigger?"). */
const needed = (text, choices) =>
  Array.isArray(choices) && choices.length > 1 && choices.length <= 4 &&
  choices.every((c) => typeof c === "string" && c.length <= 9) && !/\d|□/.test(text);

/** `grow`: how much bigger than in the question. Never so tall that it falls off a small phone. */
function Fit({ high, room, grow, children }) {
  const [tall, setTall] = useState(0);
  const k = tall * grow > high ? Math.max(0.45, high / tall) : grow;
  return (
    <View style={[{ width: room, alignItems: "center" }, tall > 0 && { height: tall * k }]}>
      <View
        onLayout={(e) => setTall(e.nativeEvent.layout.height)}
        style={{ width: room / grow, marginTop: (tall * (k - 1)) / 2, transform: [{ scale: k }] }}
      >
        {children}
      </View>
    </View>
  );
}

function Drawing({ visual, lang, room, high }) {
  switch (visual.kind) {
    case "clock":
      return <LessonClock pic={{ ...visual, rim: [] }} tight room={room} high={high} />;
    case "barGraph": {
      const h = Math.max(170, Math.min(300, high));
      return <BarGraph graph={visual} size={{ w: room, h }} px={room} />;
    }
    case "pictograph":
      return <Picto graph={visual} room={room} high={high} />;
    case "table":
      return <Table table={visual} room={room} high={high} />;
    default:
      return (
        <Fit high={high} room={room} grow={["numberLine", "placeValue"].includes(visual.kind) ? 1.4 : 1}>
          <PracticeVisual visual={visual} lang={lang} />
        </Fit>
      );
  }
}

export default function OwnQuestion({ text, own, lang, room, high }) {
  const { visual, visualText, choices } = own ?? {};
  const long = (text ?? "").length > 60 || (text ?? "").includes("\n");
  const size = visual ? (long ? 17 : text.length < 30 ? 24 : 19) : long ? 22 : 34;
  // Lines break between words, so a line is never quite full.
  const lines = (text ?? "").split("\n").reduce((n, line) => n + Math.ceil((line.length * size * 0.6) / room), 0);
  const answers = !visual && needed(text ?? "", choices) ? choices : [];
  return (
    <View
      accessible
      accessibilityLabel={[text, visual && visualText, answers.join(", ")].filter(Boolean).join(" ").replace(/_{2,}/g, "...")}
      style={{ paddingHorizontal: visual ? 2 : 8, gap: visual ? 8 : 18, alignItems: "center" }}
    >
      <Words text={text} align="center" scale={visual ? 1.3 : 1.6} color={INK} size={size} />
      {!!visual && <Drawing visual={visual} lang={lang} room={room} high={Math.max(110, high - lines * size * 1.3 - 12)} />}
      {answers.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 36, rowGap: 8 }}>
          {answers.map((c) => <Words key={c} text={c} size={28} scale={1.3} />)}
        </View>
      )}
    </View>
  );
}

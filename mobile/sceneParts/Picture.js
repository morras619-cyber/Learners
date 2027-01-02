/**
 * The picture of one lesson step, with the place to tap. A picture kind this app does not know, or
 * one that cannot be drawn, is shown in the server's own words, and what can be tapped becomes a
 * button: a lesson never stops and never crashes.
 */
import React from "react";
import { View } from "react-native";
import PracticeVisual from "../PracticeVisual";
import { Bar, Equivalent, Strips } from "./Bars";
import { BlockRow, blocksTake, Sticks } from "./Blocks";
import { Drawn } from "./Drawn";
import { GraphPiece, LessonGraph, Picto, Table } from "./Graphs";
import { INK, T, Tap, Words } from "./kit";
import { Jumps, openMark, Ruler } from "./NumberLines";
import { Area, Chart, Lines } from "./Numbers";
import { Joined, LessonClock, nextOnRim, PartsOfWhole, Stars, Under, underRoom } from "./Pointing";
import { Grouping, Plates, Rows, Sharing } from "./Things";
const { SCENE_KINDS, VISUAL_KINDS } = require("./lessonState.cjs");

const list = (x) => Array.isArray(x) && x.length > 0;
const sticks = (v) => v?.kind === "bundles" && !v.hundreds;
const known = ({ picture: p }) =>
  SCENE_KINDS.includes(p.kind) &&
  (p.kind !== "visual" || VISUAL_KINDS.includes(p.visual?.kind)) &&
  (p.kind !== "anim" || p.anim?.kind === "equivalent");

const STICK_TAPS = ["openTen", "addTens", "takeTens", "tieOnes", "addSticks", "takeSticks"];
/** Does the picture itself have the place for this tap? */
export function tapInPicture(show, last, ask) {
  try {
    return hasPlace(show, last, ask);
  } catch {
    return false;
  }
}
function hasPlace(show, last, ask) {
  if (!show || !known(show)) return false;
  const p = show.picture;
  switch (p.kind) {
    case "jumps":
      return ask === "jump" && p.shown < p.stops.length - 1;
    case "ruler":
      return ["gap", "land"].includes(ask) && openMark(p, last) !== undefined;
    case "sharing":
      return ask === "deal";
    case "grouping":
      return ask === "group" && p.made * p.size < p.total;
    case "clock":
      return ask === "fives" && nextOnRim(p, last) !== undefined;
    case "graph":
      return ask === "side";
    case "graphPiece":
      return ask === "line" && p.counted < p.to - p.from;
    case "plates":
      return (ask === "plate" && p.filled < p.count) || (ask === "sayPlate" && (p.said ?? 0) < p.count);
    case "drawn":
      return ask === "drawn";
    case "dots":
      return ask === "split" || ask === "turn" || (ask === "row" && last?.kind === "dots" && p.rows < last.rows);
    case "bar":
      return ["colour", "takeColour"].includes(ask);
    case "blocks":
      return blocksTake(ask, p.blocks);
    case "lines":
      return !!show.blocks && blocksTake(ask, show.blocks);
    case "chart":
      return ["left", "right", "findDigit"].includes(ask) && last?.kind === "chart" && last.highlight !== undefined;
    case "anim":
      return ask === "cut";
    case "visual":
      return sticks(p.visual)
        ? STICK_TAPS.includes(ask)
        : p.visual.kind === "fractionStrips" && ["cut", "together"].includes(ask);
    default:
      return false;
  }
}
/** Can the answers be tapped in the picture itself? Else they are buttons under it. */
export const spotsInPicture = (show) =>
  !!show && known(show) &&
  (["ruler", "lines", "chart", "graph"].includes(show.picture.kind) ||
    (show.picture.kind === "drawn" && list(show.picture.spots)));

/** Question pictures that a lesson draws itself, because a step can point at something in them. */
const drawnHere = (v) => sticks(v) || ["fractionStrips", "table"].includes(v?.kind);
/** PracticeVisual says its own words to a child who listens; every other picture needs them said. */
export const saysItself = (show) =>
  !!show && known(show) && show.picture.kind === "visual" && !drawnHere(show.picture.visual);

function Drawing({ show, last, hit, spots, headings, big, room, high, lang }) {
  const pic = show.picture;
  const size = { room, high };
  switch (pic.kind) {
    case "jumps":
      return <Jumps {...size} pic={pic} hit={hit} />;
    case "ruler":
      return <Ruler {...size} pic={pic} last={last} hit={hit} spots={spots} />;
    case "sharing":
      return <Sharing {...size} pic={pic} hit={hit} big={big} />;
    case "grouping":
      return <Grouping {...size} pic={pic} hit={hit} />;
    case "groups":
      return <Grouping {...size} pic={{ ...pic, made: Math.ceil(pic.total / pic.size) }} />;
    case "clock":
      return <LessonClock {...size} pic={pic} last={last} hit={hit} />;
    case "parts":
      return <PartsOfWhole {...size} pic={pic} />;
    case "joined":
      return <Joined {...size} pic={pic} />;
    case "stars":
      return <Stars {...size} pic={pic} />;
    case "graph":
      return <LessonGraph {...size} pic={pic} hit={hit} spots={spots} />;
    case "graphPiece":
      return <GraphPiece {...size} pic={pic} hit={hit} />;
    case "picto":
      return <Picto {...size} graph={pic.graph} look={pic} />;
    case "plates":
      return <Plates {...size} pic={pic} hit={hit} />;
    case "drawn": {
      const sum = pic.mark?.on === "sum" ? pic.mark.text : undefined;
      return (
        <View style={{ alignItems: "center" }}>
          <Drawn {...size} high={size.high - underRoom(sum)} pic={pic} hit={hit} spots={spots} />
          <Under text={sum} />
        </View>
      );
    }
    case "dots":
      return <Rows {...size} pic={pic} last={last} hit={hit} />;
    case "bar":
      return <Bar {...size} pic={pic} hit={hit} />;
    case "blocks":
      return (
        <View style={{ alignItems: "center", gap: 18 }}>
          <T size={36} color={INK}>{pic.text}</T>
          <BlockRow {...size} blocks={pic.blocks} hit={hit} />
        </View>
      );
    case "lines":
      return <Lines {...size} pic={pic} blocks={show.blocks} hit={hit} spots={spots} big={big} />;
    case "chart":
      return <Chart {...size} pic={pic} last={last} hit={hit} spots={spots} headings={headings} />;
    case "area":
    case "areaGap":
      return <Area {...size} {...pic} gap={pic.kind === "areaGap"} />;
    case "anim":
      return <Equivalent {...size} anim={pic.anim} hit={hit} />;
    default:
      if (sticks(pic.visual))
        return <Sticks {...size} tens={pic.visual.tens} ones={pic.visual.ones} hit={hit} big={big}
          called={pic.mark?.on === "called" ? pic.mark.names : undefined} />;
      if (pic.visual.kind === "fractionStrips")
        return <Strips {...size} strips={pic.visual.strips} last={last} hit={hit}
          each={pic.mark?.on === "each" ? pic.mark.text : undefined} />;
      if (pic.visual.kind === "table") return <Table {...size} table={pic.visual} mark={pic.mark} />;
      return (
        <View style={{ width: room - 8 }}>
          <PracticeVisual visual={pic.visual} description={show.words} lang={lang} />
          <Under text={pic.mark?.on === "called" ? pic.mark.names.join(" ") : undefined} />
        </View>
      );
  }
}

const InWords = ({ show }) => <Words text={show.words} size={22} align="center" style={{ padding: 8 }} />;
/** A picture that breaks is shown in words instead. */
class Safe extends React.Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? this.props.instead : this.props.children;
  }
}

export default function Picture(props) {
  const { show, last, hit } = props;
  const inside = hit && tapInPicture(show, last, hit.ask);
  const words = saysItself(show) ? (
    // It broke, so it said nothing.
    <View accessible accessibilityLabel={show.words}>
      <InWords show={show} />
    </View>
  ) : <InWords show={show} />;
  return (
    <View style={{ alignItems: "center", gap: 16, maxWidth: "100%" }}>
      {known(show) ? (
        <Safe key={JSON.stringify(show.picture).length} instead={words}>
          <Drawing {...props} hit={inside ? hit : undefined} />
        </Safe>
      ) : words}
      {hit && !inside && (
        <View style={{ height: 56, width: 140 }}>
          <Tap hit={hit} style={{ top: 0, bottom: 0, left: 0, right: 0 }} />
        </View>
      )}
    </View>
  );
}

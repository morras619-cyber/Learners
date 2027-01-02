import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, View, Text, Pressable, StyleSheet } from "react-native";
import { INK_SOFT, TEXT, useSketch } from "./SketchParts";
const { MINT } = require("./softMint.cjs");
const { subdivide, dotCounts } = require("./fractionExplore.cjs");
// `free` (P0.1, the live lessons from the server): every step whose picture is a fraction strip or
// a dot array gets the same hands-on controls, not only the offline lesson's chosen steps.
export default function FractionExplorer({ visual, lang, method, index, free = false }) {
  const s = useSketch() ? mint : styles;
  const [factor, F] = useState(1),
    [rows, R] = useState(
      !free && method === 2 && [1, 2].includes(index)
        ? 3
        : !free && method === 2 && index === 6
          ? 2
          : 1,
    );
  const [reduce, S] = useState(true);
  const opacity = useState(() => new Animated.Value(1))[0];
  useEffect(() => {
    let live = true,
      changed = false;
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (v) => {
      changed = true;
      S(v);
    });
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (live && !changed) S(v);
      })
      .catch(() => {});
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  useEffect(() => {
    opacity.stopAnimation();
    opacity.setValue(1);
    if (reduce) return;
    opacity.setValue(0.55);
    const a = Animated.timing(opacity, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
      isInteraction: false,
    });
    a.start();
    return () => a.stop();
  }, [factor, rows, reduce, opacity]);
  const t = (en, af) => (lang ? af : en);
  const base = visual.kind === "fractionStrips" ? visual.strips?.[0] : null;
  // Keep the non-equivalence warning and worked-example steps unchanged.
  const bar =
    (free || (method === 1 && index <= 2)) && base ? subdivide(base.n, base.d, factor) : null;
  const dots =
    (free || (method === 2 && [0, 1, 2, 6].includes(index))) && visual.kind === "dots"
      ? dotCounts(visual.rows, visual.cols, rows)
      : null;
  if (!bar && !dots) return null;
  const control = (label, fn, disabled = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={fn}
      style={[s.button, disabled && { opacity: 0.45 }]}
    >
      <Text style={s.bold}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={s.root}>
      <Text accessibilityRole="header" style={s.bold}>
        {t("Explore it yourself", "Verken dit self")}
      </Text>
      <Text style={s.body}>
        {bar
          ? t(
              "Split every part into smaller equal pieces.",
              "Verdeel elke deel in kleiner gelyke dele.",
            )
          : t("Choose how many rows to colour.", "Kies hoeveel rye om in te kleur.")}
      </Text>
      {bar ? (
        <>
          <Text style={s.bold}>
            {base.n}/{base.d} = {bar.n}/{bar.d}
          </Text>
          <View
            accessible
            accessibilityLabel={t(
              bar.n + " of " + bar.d + " equal parts coloured",
              bar.n + " uit " + bar.d + " gelyke dele ingekleur",
            )}
            style={s.bar}
          >
            {Array.from({ length: bar.d }, (_, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  height: "100%",
                  backgroundColor: i < bar.n ? "#FFB84D" : "#E5EBE7",
                  borderRightWidth: i === bar.d - 1 ? 0 : 2,
                  borderColor: "#526D67",
                }}
              />
            ))}
          </View>
          <View style={s.controls}>
            {control(t("Reset", "Herstel"), () => F(1), factor === 1)}
            {control(
              t("Split each part in two", "Verdeel elke deel in twee"),
              () => F((f) => Math.min(4, f * 2)),
              factor === 4,
            )}
          </View>
          <Text accessibilityLiveRegion="polite" style={s.body}>
            {t(
              "The coloured amount stays the same. Only the number of equal pieces changes.",
              "Die ingekleurde hoeveelheid bly dieselfde. Net die aantal gelyke dele verander.",
            )}
          </Text>
        </>
      ) : (
        <>
          <Animated.View style={{ gap: 6, opacity }}>
            {Array.from({ length: dots.totalRows }, (_, i) => (
              <View
                key={i}
                style={[s.dotRow, { backgroundColor: i < rows ? "#FFE4B2" : "#E5EBE7" }]}
              >
                {Array.from({ length: visual.cols }, (_, j) => (
                  <View
                    key={j}
                    style={[s.dot, { backgroundColor: i < rows ? "#C47C18" : "#A4B6AC" }]}
                  />
                ))}
              </View>
            ))}
          </Animated.View>
          <View style={s.controls}>
            {control(t("Fewer rows", "Minder rye"), () => R((v) => Math.max(0, v - 1)), rows === 0)}
            {control(
              t("More rows", "Meer rye"),
              () => R((v) => Math.min(visual.rows, v + 1)),
              rows === visual.rows,
            )}
          </View>
          <Text accessibilityLiveRegion="polite" style={s.bold}>
            {dots.selected}/{dots.totalRows} = {dots.dots}/{dots.totalDots}
          </Text>
          <Text style={s.body}>
            {t(
              dots.dots + " of " + dots.totalDots + " dots are coloured.",
              dots.dots + " uit " + dots.totalDots + " kolletjies is ingekleur.",
            )}
          </Text>
        </>
      )}
      <Text style={s.note}>
        {t("Exploration only • not a test", "Net om te verken • nie ’n toets nie")}
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { backgroundColor: "#FFF0CE", borderRadius: 16, padding: 14, gap: 12 },
  bold: { fontSize: 16, fontWeight: "700", color: "#193C38", textAlign: "center" },
  body: { fontSize: 15, color: "#193C38", lineHeight: 22 },
  note: { fontSize: 12, color: "#526D67" },
  bar: {
    flexDirection: "row",
    height: 48,
    borderWidth: 1,
    borderColor: "#526D67",
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: "#E5EBE7",
  },
  controls: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  button: {
    flexGrow: 1,
    flexBasis: 100,
    minHeight: 48,
    justifyContent: "center",
    padding: 10,
    borderRadius: 12,
    backgroundColor: WRAGGIES.gold,
  },
  dotRow: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 8,
    padding: 8,
    borderRadius: 10,
  },
  dot: { width: 22, height: 22, borderRadius: 11 },
});
// The one look with the intelligent home on (Soft Mint). The strip and the dots stay the same.
const mint = {
  ...styles,
  ...StyleSheet.create({
    root: { borderRadius: 10, padding: 14, gap: 12, backgroundColor: MINT.mint1 },
    bold: { ...styles.bold, fontFamily: "NunitoSans_800ExtraBold", fontWeight: undefined, color: TEXT },
    body: { fontFamily: "NunitoSans_700Bold", fontSize: 16, lineHeight: 23, color: TEXT },
    note: { fontFamily: "NunitoSans_700Bold", fontSize: 14, color: INK_SOFT },
    button: {
      ...styles.button,
      minHeight: 52,
      borderWidth: 1.5,
      borderColor: MINT.edge,
      borderRadius: 10,
      backgroundColor: "#fff",
    },
  }),
};

import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  Animated,
  View,
  Text,
  Image,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLearningMotion } from "./LearningMotion";
import { graphics, graphicsReady, GraphicBackdrop, useGraphicSurface, premium } from "./PremiumUI";
const { geometry, indexAt, subjectArtKey } = require("./subjectCarousel.cjs");
const worlds = {
  math: require("./assets/worlds/math.webp"),
  english: require("./assets/worlds/english.webp"),
  afrikaans: require("./assets/worlds/afrikaans.webp"),
  science: require("./assets/worlds/science.webp"),
  geography: require("./assets/worlds/geography.webp"),
  history: require("./assets/worlds/history.webp"),
  life: require("./assets/worlds/life.webp"),
  creative: require("./assets/worlds/creative.webp"),
  technology: require("./assets/worlds/technology.webp"),
};
export default function SubjectCarousel({ subjects, art, lang, onOpen }) {
  const [width, setWidth] = useState(0),
    [index, setIndex] = useState(0);
  const offset = useState(() => new Animated.Value(0))[0];
  const float = useState(() => new Animated.Value(0))[0];
  const list = useRef(null);
  const motion = useLearningMotion();
  const { fontScale, height } = useWindowDimensions();
  const { card, step, inset } = geometry(width);
  const artHeight = Math.max(130, Math.min(210, card * 0.83, height * 0.25));
  const t = (en, af) => (lang ? af : en);
  useEffect(() => {
    float.setValue(0);
    if (!motion) return;
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: -9,
          duration: 1600,
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );
    a.start();
    return () => {
      a.stop();
      float.setValue(0);
    };
  }, [motion, float]);
  // When the layout changes, line the carousel up with the card already chosen. Reading the card
  // through an effect event keeps this from re-running (and jumping) on every swipe.
  const alignToCard = useEffectEvent(() => {
    if (width) {
      list.current?.scrollTo({ x: index * step, animated: false });
      offset.setValue(index * step);
    }
  });
  useEffect(() => {
    alignToCard();
  }, [width, step, subjects.length]);
  const go = (i) => {
    const next = Math.max(0, Math.min(subjects.length - 1, i));
    setIndex(next);
    list.current?.scrollTo({ x: next * step, animated: motion });
  };
  const settle = (e) => setIndex(indexAt(e.nativeEvent.contentOffset.x, step, subjects.length));
  const arrow = (dir, label) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: dir < 0 ? index === 0 : index === subjects.length - 1 }}
      disabled={dir < 0 ? index === 0 : index === subjects.length - 1}
      onPress={() => go(index + dir)}
      style={[
        s.arrow,
        (dir < 0 ? index === 0 : index === subjects.length - 1) && { opacity: 0.35 },
      ]}
    >
      <Ionicons name={dir < 0 ? "chevron-back" : "chevron-forward"} size={25} color={WRAGGIES.teal} />
    </Pressable>
  );
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={s.root}>
      {width > 0 && (
        <Animated.ScrollView
          ref={list}
          horizontal
          removeClippedSubviews={false}
          style={{ flexGrow: 0 }}
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          decelerationRate="fast"
          disableIntervalMomentum
          nestedScrollEnabled
          directionalLockEnabled
          contentContainerStyle={{ paddingHorizontal: inset, gap: 12, paddingVertical: 4 }}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: offset } } }], {
            useNativeDriver: true,
          })}
          scrollEventThrottle={16}
          onMomentumScrollEnd={settle}
          onScrollEndDrag={settle}
        >
          {subjects.map((item, i) => {
            return (
              <View key={item.code} style={[s.card, { width: card }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.names[lang]}
                  accessibilityHint={t("Open subject", "Maak vak oop")}
                  onPress={() => (i === index ? onOpen(item) : go(i))}
                  style={s.press}
                >
                  <View style={[s.artFrame, { height: artHeight }]}>
                    {i === index && (
                      <Image
                        source={require("./assets/worlds/glow.webp")}
                        resizeMode="stretch"
                        style={{
                          position: "absolute",
                          bottom: 0,
                          width: card - 12,
                          height: artHeight * 0.8,
                          opacity: 1,
                        }}
                      />
                    )}
                    <Animated.View
                      collapsable={false}
                      style={{
                        width: card - 12,
                        height: artHeight,
                        transform: [{ translateY: motion ? float : 0 }],
                      }}
                    >
                      <Image
                        fadeDuration={0}
                        source={worlds[subjectArtKey(item.code)] || art[subjectArtKey(item.code)]}
                        resizeMode="contain"
                        style={{ width: card - 12, height: artHeight }}
                      />
                    </Animated.View>
                  </View>
                  <Text style={[s.name, { fontSize: fontScale > 1.3 ? 18 : 22 }]}>
                    {item.names[lang]}
                  </Text>
                  <SubjectActionFace label={t("Explore subject", "Verken vak")} />
                </Pressable>
              </View>
            );
          })}
        </Animated.ScrollView>
      )}
      <View style={s.controls}>
        {arrow(-1, t("Previous subject", "Vorige vak"))}
        <View style={{ flex: 1, alignItems: "center", gap: 6 }}>
          <View style={s.dots}>
            {subjects.map((item, i) => (
              <Pressable
                key={item.code}
                accessibilityRole="button"
                accessibilityLabel={item.names[lang]}
                accessibilityState={{ selected: index === i }}
                onPress={() => go(i)}
                style={s.dotTouch}
              >
                <View style={[s.dot, index === i && s.activeDot]} />
              </Pressable>
            ))}
          </View>
          <Text accessibilityLiveRegion="polite" style={s.caption}>
            {index + 1} / {subjects.length} · {t("Swipe to explore", "Swiep om te verken")}
          </Text>
        </View>
        {arrow(1, t("Next subject", "Volgende vak"))}
      </View>
    </View>
  );
}
// Decorative action face inside the existing single subject-card Pressable.
// It never adds a nested button or changes swipe/selection behaviour.
function SubjectActionFace({ label }) {
  const surface = useGraphicSurface();
  const showGraphic = graphicsReady;
  return (
    <View onLayout={surface.onLayout} style={[s.cta, showGraphic && surface.loaded && s.ctaLoaded]}>
      {showGraphic && <GraphicBackdrop source={graphics.gold} surface={surface} />}
      <Text style={s.ctaText}>{label}</Text>
      <Ionicons name="arrow-forward" size={20} color={WRAGGIES.ink} />
    </View>
  );
}
const s = StyleSheet.create({
  root: { gap: 6 },
  card: { backgroundColor: "transparent" },
  press: { padding: 6, gap: 6 },
  artFrame: { overflow: "visible", alignItems: "center", justifyContent: "center" },
  name: {
    ...premium.plaque,
    alignSelf: "stretch",
    fontFamily: DISPLAY_SEMIBOLD,
    color: WRAGGIES.ink,
    backgroundColor: "#FFF7E6",
    borderRadius: 14,
    padding: 10,
    textAlign: "center",
    paddingHorizontal: 6,
  },
  cta: {
    ...premium.goldButton,
    backgroundColor: WRAGGIES.gold,
    borderRadius: 14,
    minHeight: 56,
    paddingHorizontal: 14,
    paddingTop: 9,
    paddingBottom: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaLoaded: { backgroundColor: "transparent", borderWidth: 0, borderBottomWidth: 0, shadowOpacity: 0, elevation: 0 },
  ctaText: {
    color: WRAGGIES.ink,
    fontFamily: DISPLAY_SEMIBOLD,
    fontSize: 16,
    flexShrink: 1,
    textAlign: "center",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFF7E6",
    borderRadius: 18,
    padding: 6,
  },
  arrow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFE4B2",
    alignItems: "center",
    justifyContent: "center",
  },
  dots: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  dotTouch: { width: 24, height: 32, alignItems: "center", justifyContent: "center" },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: "#A9B9B0" },
  activeDot: { backgroundColor: WRAGGIES.teal, width: 16 },
  caption: {
    fontFamily: "NunitoSans_700Bold",
    color: WRAGGIES.teal,
    fontSize: 13,
    textAlign: "center",
  },
});

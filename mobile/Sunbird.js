import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import { useLearningMotion } from "./LearningMotion";

const { path, exposure, delay } = require("./sunbirdMotion.cjs");
const duration = path[path.length - 1][0];
// Anchor the chest in each 512px drawing, keeping the feet on the rail.
const drawings = [
  ["sing", require("./assets/cape/bird-sing.webp"), 235, 250],
  ["look", require("./assets/cape/bird-look.webp"), 218, 250],
  ["spring", require("./assets/cape/bird-spring.webp"), 240, 316],
  ["up", require("./assets/cape/bird-up.webp"), 240, 280],
  ["down", require("./assets/cape/bird-down.webp"), 222, 242],
  ["land", require("./assets/cape/bird-land.webp"), 206, 248],
].map(([key, source, x, y]) => ({ key, source, x, y, visible: exposure(key) }));

function track(clock, points, column = 1, scale = 1) {
  return clock.interpolate({
    inputRange: points.map((p) => p[0]),
    outputRange: points.map((p) => p[column] * scale),
    extrapolate: "clamp",
  });
}

export default function Sunbird({ size, lang, onError }) {
  const motion = useLearningMotion();
  const [clock] = useState(() => new Animated.Value(0));
  const launch = useRef(null);
  useEffect(() => {
    if (!motion) return;
    let flightTimer,
      glanceTimer,
      action,
      flying = false;
    function animate(from, to, done) {
      action?.stop();
      clock.setValue(from);
      action = Animated.timing(clock, {
        toValue: to,
        duration: to - from,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      });
      action.start(({ finished }) => {
        if (finished) done();
      });
    }
    function glance() {
      glanceTimer = setTimeout(() => animate(-2000, 0, glance), 5000 + Math.random() * 5000);
    }
    function schedule() {
      flying = false;
      clock.setValue(0);
      glance();
      flightTimer = setTimeout(fly, delay());
    }
    function fly() {
      if (flying) return;
      flying = true;
      clearTimeout(glanceTimer);
      clearTimeout(flightTimer);
      animate(0, duration, schedule);
    }
    launch.current = fly;
    schedule();
    return () => {
      launch.current = null;
      clearTimeout(flightTimer);
      clearTimeout(glanceTimer);
      action?.stop();
      clock.setValue(0);
    };
  }, [motion, clock]);

  const unit = size / 1536;
  const pixel = unit * 0.62;
  const target = Math.max(48, 240 * unit);
  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 826 * unit,
          top: 916 * unit,
          width: 195 * unit,
          height: 23 * unit,
          borderRadius: 100,
          backgroundColor: "#502000",
          opacity: track(clock, [
            [150, 0.34],
            [315, 0],
            [4190, 0],
            [4440, 0.34],
          ]),
        }}
      />
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          width: 512 * pixel,
          height: 512 * pixel,
          left: -256 * pixel,
          top: -256 * pixel,
          opacity: track(clock, [
            [2099, 1],
            [2100, 0],
            [2999, 0],
            [3000, 1],
          ]),
          transform: [
            { translateX: track(clock, path, 1, unit) },
            { translateY: track(clock, path, 2, unit) },
            { scale: track(clock, path, 3) },
          ],
        }}
      >
        {drawings.map(({ key, source, x, y, visible }) => (
          <Animated.Image
            key={key}
            source={source}
            accessible={false}
            fadeDuration={0}
            onError={onError}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              left: (256 - x) * pixel,
              top: (256 - y) * pixel,
              opacity: track(clock, visible),
            }}
          />
        ))}
        <Animated.View
          style={{
            position: "absolute",
            left: 225 * pixel,
            top: 130 * pixel,
            width: 24 * pixel,
            height: 23 * pixel,
            borderRadius: 20,
            backgroundColor: "#046737",
            borderBottomWidth: 1,
            borderColor: "#07251d",
            opacity: track(clock, [
              [-1810, 0],
              [-1780, 1],
              [-1700, 1],
              [-1660, 0],
            ]),
          }}
        />
      </Animated.View>
      {motion && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={lang ? "Laat die suikerbekkie vlieg" : "Let the sunbird fly"}
          onPress={() => launch.current?.()}
          style={{
            position: "absolute",
            left: 910 * unit - target / 2,
            top: 821 * unit - target / 2,
            width: target,
            height: target,
          }}
        />
      )}
    </View>
  );
}

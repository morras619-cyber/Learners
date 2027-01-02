import React, { useState, useEffect } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";
import { buddies, mascotExpression } from "./mascotAssets";
import { useLearningMotion } from "./LearningMotion";

// These transparent V3 layers share the neutral portrait's coordinate system.
const faces = {
  elephant: {
    smile: require("./assets/workshop/elephant-smile.webp"),
    blink: require("./assets/workshop/elephant-blink.webp"),
  },
  fox: {
    smile: require("./assets/workshop/fox-smile.webp"),
    blink: require("./assets/workshop/fox-blink.webp"),
  },
  giraffe: {
    smile: require("./assets/workshop/giraffe-smile.webp"),
    blink: require("./assets/workshop/giraffe-blink.webp"),
  },
  lion: {
    smile: require("./assets/workshop/lion-smile.webp"),
    blink: require("./assets/workshop/lion-blink.webp"),
  },
  owl: {
    smile: require("./assets/workshop/owl-smile.webp"),
    blink: require("./assets/workshop/owl-blink.webp"),
  },
  panda: {
    smile: require("./assets/workshop/panda-smile.webp"),
    blink: require("./assets/workshop/panda-blink.webp"),
  },
  penguin: {
    smile: require("./assets/workshop/penguin-smile.webp"),
    blink: require("./assets/workshop/penguin-blink.webp"),
  },
  rabbit: {
    smile: require("./assets/workshop/rabbit-smile.webp"),
    blink: require("./assets/workshop/rabbit-blink.webp"),
  },
  rhino: {
    smile: require("./assets/workshop/rhino-smile.webp"),
    blink: require("./assets/workshop/rhino-blink.webp"),
  },
  zebra: {
    smile: require("./assets/workshop/zebra-smile.webp"),
    blink: require("./assets/workshop/zebra-blink.webp"),
  },
};
const time = (value, toValue, duration) =>
  Animated.timing(value, { toValue, duration, useNativeDriver: true, isInteraction: false });
const layer = { position: "absolute", width: "100%", height: "100%" };
export default function BuddyPortrait({
  buddy, style, excited = false, paused = false, gesture, onError,
}) {
  const face = faces[Object.keys(buddies).find((key) => buddies[key] === buddy)];
  const motion = useLearningMotion() && !paused;
  const [bob] = useState(() => new Animated.Value(0));
  const [blink] = useState(() => new Animated.Value(0));
  const [beat] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!motion) return;
    const breathe = Animated.loop(Animated.sequence([time(bob, -1.5, 1950), time(bob, 0, 1950)]));
    const lids = Animated.loop(
      Animated.sequence(
        [3100, 4900, 3750, 5500].flatMap((rest) => [
          Animated.delay(rest),
          time(blink, 1, 55),
          Animated.delay(65),
          time(blink, 0, 85),
        ]),
      ),
    );
    breathe.start();
    lids.start();
    return () => {
      breathe.stop();
      lids.stop();
      bob.setValue(0);
      blink.setValue(0);
    };
  }, [motion, bob, blink]);
  useEffect(() => {
    if (!motion || !gesture) return;
    const action = time(beat, 1, gesture === "think" ? 1050 : 650);
    action.start();
    return () => {
      action.stop();
      beat.setValue(0);
    };
  }, [gesture, motion, beat]);
  const thinking = gesture === "think";
  const rotate = beat.interpolate({
    inputRange: [0, 0.35, 0.7, 1],
    outputRange: [
      "0deg",
      thinking ? "-3deg" : excited ? "2deg" : "-4deg",
      thinking ? "-3deg" : excited ? "-2deg" : "2deg",
      "0deg",
    ],
  });
  return (
    <View
      style={style}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        style={{
          flex: 1,
          transformOrigin: "center bottom",
          transform: [{ translateY: bob }, { rotate }],
        }}
      >
        <Image
          accessible={false}
          source={mascotExpression(buddy, "neutral")}
          onError={onError}
          resizeMode="contain"
          style={layer}
          fadeDuration={0}
        />
        {face && excited && (
          <Image
            accessible={false}
            source={face.smile}
            resizeMode="contain"
            style={layer}
            fadeDuration={0}
          />
        )}
        {face && motion && (
          <Animated.Image
            accessible={false}
            source={face.blink}
            resizeMode="contain"
            fadeDuration={0}
            style={[layer, { opacity: blink }]}
          />
        )}
      </Animated.View>
      {motion && gesture && !thinking && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: beat.interpolate({ inputRange: [0, 0.26, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateY: beat.interpolate({ inputRange: [0, 1], outputRange: [10, -26] }) },
              ],
            },
          ]}
        >
          {Array.from({ length: excited ? 8 : 4 }, (_, i) => (
            <Animated.Text
              key={i}
              style={{
                position: "absolute",
                left: [18, 77, 23, 73, 13, 82, 28, 68][i] + "%",
                top: [22, 38, 65, 11, 48, 59, 8, 72][i] + "%",
                fontSize: i % 3 ? 21 : 29,
                color: "#fff9b4",
                textShadowColor: "#ffac13",
                textShadowRadius: 5,
              }}
            >
              ✦
            </Animated.Text>
          ))}
        </Animated.View>
      )}
    </View>
  );
}

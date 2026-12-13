import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, AppState, Easing } from "react-native";
export default function Mascot({ source, style }) {
  const motion = useRef(new Animated.Value(0)).current;
  const [active, setActive] = useState(AppState.currentState === "active");
  const [reduce, setReduce] = useState(true);
  useEffect(() => {
    let live = true,
      changed = false;
    const a = AppState.addEventListener("change", (s) => setActive(s === "active"));
    const r = AccessibilityInfo.addEventListener("reduceMotionChanged", (v) => {
      changed = true;
      setReduce(v);
    });
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (live && !changed) setReduce(v);
      })
      .catch(() => {});
    return () => {
      live = false;
      a.remove();
      r.remove();
    };
  }, []);
  useEffect(() => {
    motion.setValue(0);
    if (!active || reduce) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(motion, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(motion, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
      motion.setValue(0);
    };
  }, [active, reduce, motion]);
  return (
    <Animated.Image
      source={source}
      resizeMode="contain"
      style={[
        style,
        {
          transformOrigin: "center bottom",
          transform: [
            { scaleY: motion.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] }) },
          ],
        },
      ]}
    />
  );
}

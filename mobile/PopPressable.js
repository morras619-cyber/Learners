import React, { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet } from "react-native";
import { useLearningMotion } from "./LearningMotion";

// Native press targets and callbacks remain unchanged. No wrapper changes layout.
// The effect is a preview trial until the founder approves it on-device.
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const POP_PREVIEW = process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1";
export function PopPressable({ style, onPressIn, onPressOut, disabled, ...props }) {
  const motion = useLearningMotion();
  const enabled = POP_PREVIEW && motion && !disabled;
  // One animated value per control, created once (state, so it is not read from a ref while rendering).
  const [scale] = useState(() => new Animated.Value(1));
  const running = useRef(null);
  const [pressedState, setPressed] = useState(false);
  // A stale "pressed" flag from before the effect was switched off is ignored, not reset in an effect.
  const pressed = enabled && pressedState;
  useEffect(() => {
    if (!enabled) {
      running.current?.stop();
      scale.setValue(1);
    }
    return () => running.current?.stop();
  }, [enabled, scale]);
  if (!enabled) {
    return <Pressable {...props} disabled={disabled} style={style} onPressIn={onPressIn} onPressOut={onPressOut} />;
  }
  const start = (animation) => {
    running.current?.stop();
    running.current = animation;
    animation.start();
  };
  const base = StyleSheet.flatten(typeof style === "function" ? style({ pressed }) : style) || {};
  return (
    <AnimatedPressable
      {...props}
      disabled={disabled}
      style={[base, { transform: [...(Array.isArray(base.transform) ? base.transform : []), { scale }] }]}
      onPressIn={(event) => {
        setPressed(true);
        start(Animated.timing(scale, { toValue: 0.96, duration: 65, useNativeDriver: true, isInteraction: false }));
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        start(Animated.spring(scale, { toValue: 1, speed: 28, bounciness: 8, useNativeDriver: true, isInteraction: false }));
        onPressOut?.(event);
      }}
    />
  );
}

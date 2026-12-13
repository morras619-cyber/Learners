import React, { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  AppState,
  Animated,
  Pressable,
  Text,
  View,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
export function useLearningMotion() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    let live = true,
      reduce = true,
      active = AppState.currentState === "active",
      changed = false;
    const update = () => {
      if (live) setEnabled(active && !reduce);
    };
    const a = AppState.addEventListener("change", (v) => {
      active = v === "active";
      update();
    });
    const b = AccessibilityInfo.addEventListener("reduceMotionChanged", (v) => {
      changed = true;
      reduce = v;
      update();
    });
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (!changed) {
          reduce = v;
          update();
        }
      })
      .catch(() => {});
    return () => {
      live = false;
      a.remove();
      b.remove();
    };
  }, []);
  return enabled;
}
export function AnswerCard({
  motion,
  selected,
  checked,
  correct,
  label,
  onPress,
  style,
  children,
}) {
  const scale = useState(() => new Animated.Value(1))[0],
    shake = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    scale.setValue(1);
    shake.setValue(0);
    if (!motion || !checked || !selected) return;
    const a = correct
      ? Animated.sequence([
          Animated.timing(scale, { toValue: 1.06, duration: 150, useNativeDriver: true }),
          Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
        ])
      : Animated.sequence(
          [-5, 5, -3, 3, 0].map((v) =>
            Animated.timing(shake, { toValue: v, duration: 65, useNativeDriver: true }),
          ),
        );
    a.start();
    return () => {
      a.stop();
      scale.setValue(1);
      shake.setValue(0);
    };
  }, [motion, checked, selected, correct, scale, shake]);
  const press = (v) => {
    if (motion)
      Animated.spring(scale, {
        toValue: v,
        useNativeDriver: true,
        speed: 25,
        bounciness: 5,
      }).start();
  };
  return (
    <Animated.View style={[style, { padding: 0, transform: [{ scale }, { translateX: shake }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected, disabled: checked }}
        disabled={checked}
        onPressIn={() => press(0.96)}
        onPressOut={() => press(1)}
        onPress={onPress}
        style={{ flex: 1, minHeight: 76, justifyContent: "center", padding: 8 }}
      >
        {children}
        {checked && (correct || selected) && (
          <Ionicons
            name={correct ? "checkmark-circle" : "close-circle"}
            color={correct ? "#357A48" : "#B45C4E"}
            size={23}
            style={{ position: "absolute", right: 8, top: 8 }}
          />
        )}
      </Pressable>
    </Animated.View>
  );
}
export function FeedbackBurst({ motion, correct }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    v.setValue(motion ? 0 : 1);
    if (!motion) return;
    const a = Animated.timing(v, { toValue: 1, duration: 650, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [motion, v]);
  return (
    <View accessible={false} style={{ height: 54, alignItems: "center", justifyContent: "center" }}>
      <Animated.View
        style={{
          transform: [
            { scale: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.65, 1.15, 1] }) },
          ],
        }}
      >
        <Ionicons
          name={correct ? "checkmark-circle" : "heart-circle"}
          size={44}
          color={correct ? "#357A48" : "#105B56"}
        />
      </Animated.View>
      {correct &&
        motion &&
        Array.from({ length: 8 }, (_, i) => (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              width: 7,
              height: 10,
              borderRadius: 2,
              backgroundColor: ["#FFB84D", "#8B80E8", "#105B56", "#E98270"][i % 4],
              opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
              transform: [
                {
                  translateX: v.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.cos((i * Math.PI) / 4) * 95],
                  }),
                },
                {
                  translateY: v.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.sin((i * Math.PI) / 4) * 30],
                  }),
                },
              ],
            }}
          />
        ))}
    </View>
  );
}
export function SplitLesson({ item, lang, motion, split, onSplit }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.timing(v, {
      toValue: split ? 1 : 0,
      duration: motion ? 500 : 0,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [split, motion, v]);
  const t = (en, af) => (lang ? af : en);
  return (
    <View style={{ gap: 10 }}>
      <Text style={styles.heading}>{t("Watch what happens!", "Kyk wat gebeur!")}</Text>
      <Text style={styles.body}>
        {t("Each piece can be split in two.", "Elke deel kan in twee verdeel word.")}
      </Text>
      <View
        accessible
        accessibilityLabel={split ? item.choices[item.correct] : item.base}
        style={styles.bar}
      >
        {Array.from({ length: item.parts }, (_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              backgroundColor: i < item.filled ? "#8B80E8" : "white",
              borderRightWidth: i === item.parts - 1 ? 0 : 1,
              borderColor: "#105B56",
            }}
          >
            <Animated.View
              style={{
                position: "absolute",
                left: "50%",
                top: 0,
                bottom: 0,
                width: 2,
                backgroundColor: "#105B56",
                opacity: v,
                transform: [{ scaleY: v }],
              }}
            />
          </View>
        ))}
      </View>
      <Text style={styles.heading}>{split ? item.choices[item.correct] : item.base}</Text>
      <Pressable accessibilityRole="button" onPress={onSplit} style={styles.button}>
        <Text style={styles.heading}>
          {split
            ? t("Start again", "Begin weer")
            : t("Split each piece in two", "Verdeel elke deel in twee")}
        </Text>
      </Pressable>
      {split && (
        <Text accessibilityLiveRegion="polite" style={styles.body}>
          {item.explain[lang]}
        </Text>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  heading: {
    fontSize: 18,
    fontFamily: "NunitoSans_800ExtraBold",
    color: "#193C38",
    textAlign: "center",
  },
  body: { fontSize: 16, fontFamily: "NunitoSans_700Bold", color: "#193C38", textAlign: "center" },
  bar: {
    height: 40,
    borderWidth: 2,
    borderColor: "#105B56",
    borderRadius: 6,
    overflow: "hidden",
    flexDirection: "row",
  },
  button: {
    backgroundColor: "#FFB84D",
    borderRadius: 12,
    padding: 12,
    minHeight: 48,
    justifyContent: "center",
  },
});

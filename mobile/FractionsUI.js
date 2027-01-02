import React from "react";
import { ImageBackground, View, Text, StyleSheet, useWindowDimensions } from "react-native";
import { WRAGGIES } from "./brandTheme";
import { GoldButton } from "./PremiumUI";

export function PrimaryAction({ label, onPress, disabled }) {
  const { fontScale } = useWindowDimensions();
  return (
    <GoldButton
      accessibilityLabel={label}
      useGraphic={fontScale <= 1.25}
      style={s.button}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={s.action}>{label}</Text>
    </GoldButton>
  );
}
export function Board({ children }) {
  return (
    <ImageBackground
      source={require("./assets/adventure/wood.webp")}
      resizeMode="stretch"
      imageStyle={{ borderRadius: 17, width: "100%", height: "100%" }}
      style={s.frame}
    >
      <View style={s.felt}>{children}</View>
    </ImageBackground>
  );
}
export function Strip({ filled, parts, purple = false, height = 40 }) {
  return (
    <View
      accessible
      accessibilityLabel={filled + " / " + parts}
      style={{ flexDirection: "row", height }}
    >
      {Array.from({ length: parts }, (_, i) => (
        <View key={i} style={[s.piece, i < filled && (purple ? s.purple : s.gold)]} />
      ))}
    </View>
  );
}
export function BoardLabel({ children }) {
  return (
    <Text accessibilityLiveRegion="polite" style={s.value}>
      {children}
    </Text>
  );
}
const s = StyleSheet.create({
  button: { alignSelf: "center", width: "100%", maxWidth: 276, minHeight: 66 },
  action: {
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 18,
    textAlign: "center",
    color: WRAGGIES.ink,
    paddingBottom: 4,
  },
  frame: {
    padding: 12,
    backgroundColor: "#90491e",
    borderRadius: 17,
    borderBottomWidth: 4,
    borderColor: "#613012",
  },
  felt: {
    backgroundColor: WRAGGIES.teal,
    borderRadius: 10,
    padding: 10,
    gap: 9,
    borderTopWidth: 4,
    borderColor: "#043738",
  },
  piece: {
    flex: 1,
    marginHorizontal: 1,
    borderRadius: 6,
    borderTopWidth: 3,
    borderTopColor: "#ffffff88",
    backgroundColor: "#fff2d5",
    borderBottomColor: "#be996a",
    borderBottomWidth: 4,
  },
  gold: { backgroundColor: "#ffbc39", borderBottomColor: "#c5690d" },
  purple: { backgroundColor: "#a495ff", borderBottomColor: "#6454b3" },
  value: {
    fontSize: 19,
    fontFamily: "NunitoSans_800ExtraBold",
    color: "white",
    textAlign: "center",
  },
});

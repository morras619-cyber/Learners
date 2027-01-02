import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { topicLook, useLook } from "./mintLook";

const icons = { quick: "flash-outline", memory: "refresh-outline", mastery: "star-outline" };

/** One extra way to practise: an open choice, never a clock, a count or a lock (#67 gap 13). */
export default function ChallengeCard({ kind, title, about, disabled, onPress }) {
  const s = useLook(styles, looks);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title + ". " + about}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={s.challenge}
    >
      <Ionicons name={icons[kind]} size={28} color={WRAGGIES.teal} />
      <View style={s.copy}>
        <Text style={s.name}>{title}</Text>
        <Text style={s.body}>{about}</Text>
      </View>
      <Ionicons name="chevron-forward" size={21} color={WRAGGIES.teal} />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  challenge: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#DCECE5",
    backgroundColor: "#FFFCF6",
  },
  copy: { flex: 1, minWidth: 0 },
  name: { fontFamily: DISPLAY_BOLD, fontSize: 18, color: WRAGGIES.teal },
  body: {
    fontFamily: "NunitoSans_400Regular",
    fontSize: 15,
    lineHeight: 21,
    color: WRAGGIES.ink,
  },
});
const looks = topicLook(styles);

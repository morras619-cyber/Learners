// RG3B.5: approved numbered-step layout; same shared wooden reading board.
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { InformationHeader } from "./InformationReading";
const { instructionParts } = require("./instructionsPresentation.cjs");

export function InstructionsHeader(props) {
  return <InformationHeader {...props} />;
}

export function InstructionsPassage({ layout }) {
  const parts = instructionParts(layout);
  return (
    <View style={s.page}>
      {!!layout.title && <Text accessibilityRole="header" style={s.title}>{layout.title}</Text>}
      {parts.map((part, i) => {
        if (part.kind === "materials") return (
          <View key={i} style={s.materials}>
            <View style={s.iconSlot} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Ionicons name="clipboard-outline" size={27} color="#76501F" accessible={false} />
            </View>
            <Text style={[s.body, s.materialText]}><Text style={s.bold}>{part.label}</Text>{part.body}</Text>
          </View>
        );
        if (part.kind === "steps") return (
          <View key={i} style={s.steps}>
            {part.rows.map((row, j) => (
              <View key={j} style={s.step} accessible accessibilityLabel={row.number + row.separator + row.body}>
                <View style={[s.number, j % 2 === 1 && s.gold]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <Text style={[s.numberText, j % 2 === 1 && s.goldText]}>{row.number}</Text>
                </View>
                <Text style={[s.body, s.stepText]}>{row.body}</Text>
              </View>
            ))}
          </View>
        );
        return <Text key={i} style={s.body}>{part.raw}</Text>;
      })}
    </View>
  );
}

const s = StyleSheet.create({
  page: { gap: 14, minWidth: 0 },
  title: { color: "#105B56", fontFamily: "NunitoSans_800ExtraBold", fontSize: 25, lineHeight: 30 },
  materials: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFF0D1", borderRadius: 13, padding: 12, gap: 12 },
  iconSlot: { width: 40, alignItems: "center", borderRightWidth: 1, borderRightColor: "#E8C98E", paddingRight: 8 },
  body: { color: "#193C38", fontFamily: "NunitoSans_400Regular", fontSize: 17, lineHeight: 25 },
  bold: { fontFamily: "NunitoSans_800ExtraBold" },
  materialText: { flex: 1, minWidth: 0 },
  steps: { gap: 12 },
  step: { flexDirection: "row", alignItems: "flex-start", gap: 12, minWidth: 0 },
  number: { minWidth: 36, minHeight: 36, paddingHorizontal: 6, paddingVertical: 5, borderRadius: 24, backgroundColor: "#105B56", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  gold: { backgroundColor: "#FFB84D" },
  numberText: { color: "#FFFFFF", fontFamily: "NunitoSans_800ExtraBold", fontSize: 17, textAlign: "center" },
  goldText: { color: "#193C38" },
  stepText: { flex: 1, minWidth: 0, paddingTop: 3 },
});

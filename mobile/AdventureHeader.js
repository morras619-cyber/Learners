import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import React from "react";
import { ImageBackground, View, Text, StyleSheet, useWindowDimensions } from "react-native";
import Mascot from "./Mascot";
export default function AdventureHeader({ title, subtitle, buddy, narrow = false }) {
  const { width, fontScale } = useWindowDimensions();
  const { stacked: small, mascotHeight } = require("./responsive.cjs").layout(width, fontScale);
  const stacked = narrow || small;
  return (
    <View style={[s.row, stacked && { flexDirection: "column" }]}>
      <View
        style={[
          s.buddyStage,
          { height: mascotHeight },
          stacked && { width: 110, height: 120, alignSelf: "center" },
        ]}
      >
        <Mascot source={buddy} style={s.buddy} />
        <View
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={s.fence}
        >
          <ImageBackground
            source={require("./assets/adventure/wood.webp")}
            imageStyle={{ width: "100%", height: "100%", borderRadius: 4 }}
            style={s.rail}
          />
          {[0, 1, 2, 3].map((i) => (
            <ImageBackground
              key={i}
              source={require("./assets/adventure/wood.webp")}
              imageStyle={{ width: "100%", height: "100%", borderRadius: 5 }}
              style={s.post}
            />
          ))}
          <View style={s.leaves}>
            <View style={s.leaf} />
            <View
              style={[s.leaf, { transform: [{ rotate: "35deg" }], backgroundColor: "#79A83D" }]}
            />
          </View>
        </View>
      </View>
      <View style={[s.signWrap, stacked && { width: "100%", flex: 0 }]}>
        <ImageBackground
          source={require("./assets/adventure/wood.webp")}
          imageStyle={{ width: "100%", height: "100%", borderRadius: 18 }}
          style={s.sign}
        >
          <Text accessibilityRole="header" style={s.title}>
            {title}
          </Text>
        </ImageBackground>
        <Text style={s.grade}>{subtitle}</Text>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 145 },
  buddyStage: { width: "36%", height: 148, position: "relative", alignSelf: "flex-end" },
  buddy: { width: "100%", height: "100%" },
  fence: {
    position: "absolute",
    bottom: 0,
    left: "8%",
    right: "8%",
    height: 29,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  rail: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 5,
    height: 14,
    borderWidth: 1,
    borderColor: "#DDA66A",
    borderRadius: 4,
    backgroundColor: "#985B32",
  },
  post: {
    width: "15%",
    height: 28,
    borderWidth: 1,
    borderColor: "#DDA66A",
    borderRadius: 5,
    backgroundColor: "#985B32",
  },
  leaves: { position: "absolute", bottom: 0, left: 0, flexDirection: "row" },
  leaf: {
    width: 13,
    height: 8,
    borderRadius: 8,
    backgroundColor: "#477B32",
    transform: [{ rotate: "-35deg" }],
  },
  signWrap: { flex: 1, minWidth: 0, alignItems: "stretch" },
  sign: {
    backgroundColor: "#985B32",
    borderWidth: 3,
    borderColor: "#DDA66A",
    borderRadius: 18,
    padding: 12,
    minHeight: 88,
    justifyContent: "center",
  },
  title: {
    fontFamily: DISPLAY_BOLD,
    fontSize: 25,
    color: "#FFF7E6",
    textAlign: "center",
    textShadowColor: "#583319",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  grade: {
    alignSelf: "center",
    marginTop: 4,
    backgroundColor: "#FFE2A8",
    borderColor: "#C88A43",
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 5,
    color: "#193C38",
    fontFamily: DISPLAY_SEMIBOLD,
    textAlign: "center",
    fontSize: 15,
  },
});

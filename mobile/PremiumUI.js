import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import React from "react";
import { Image, ImageBackground, StyleSheet, Text, View } from "react-native";
import { WRAGGIES } from "./brandTheme";
const wood = require("./assets/adventure/wood.webp");
export const graphics = Object.freeze({
  gold: require("./assets/premium/gold.png"),
  teal: require("./assets/premium/teal.png"),
  hanging: require("./assets/premium/hanging.png"),
  mission: require("./assets/premium/mission.png"),
  tile: require("./assets/premium/tile.png"),
});
export const graphicsReady = [ "gold", "teal", "hanging", "mission", "tile" ].every((key) => graphics[key] != null);

// Measure the real content-bearing parent; never measure the decorative image itself.
// Native fallback surfaces remain visible until the bundled PNG reports a successful load.
export function useGraphicSurface() {
  const [frame, setFrame] = React.useState(null);
  const [loaded, setLoaded] = React.useState(false);
  const onLayout = React.useCallback((event) => {
    const { width, height } = event.nativeEvent.layout;
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return;
    setFrame((previous) => previous?.width === width && previous?.height === height
      ? previous : { width, height });
  }, []);
  const onLoad = React.useCallback(() => setLoaded(true), []);
  const onError = React.useCallback(() => setLoaded(false), []);
  return { frame, loaded, onLayout, onLoad, onError };
}
export function GraphicBackdrop({ source, surface, resizeMode = "stretch" }) {
  if (!surface.frame || source == null) return null;
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants" style={[s.backdropHost, surface.frame]}>
      <Image accessible={false} source={source} resizeMode={resizeMode}
        onLoad={surface.onLoad} onError={surface.onError}
        style={[s.backdropImage, surface.frame]} />
    </View>
  );
}
export function MissionPanel({ children, style }) {
  const surface = useGraphicSurface();
  return (
    <View onLayout={surface.onLayout} style={[style, graphicsReady && s.graphicMission,
      graphicsReady && surface.loaded && s.loadedSurface]}>
      {graphicsReady && <GraphicBackdrop source={graphics.mission} surface={surface} />}
      {children}
    </View>
  );
}
const shadow = (opacity, radius, height) => ({
  shadowColor: "#182B20", shadowOpacity: opacity, shadowRadius: radius,
  shadowOffset: { width: 0, height }, elevation: height,
});
export const premium = StyleSheet.create({
  header: { borderBottomWidth: 2, borderBottomColor: "#043C3C", ...shadow(0.2, 5, 3) },
  goldButton: {
    backgroundColor: WRAGGIES.gold, borderRadius: 17, borderWidth: 2,
    borderTopColor: "#FFF1C8", borderLeftColor: "#FFE2A7",
    borderRightColor: "#E4AB52", borderBottomColor: "#B9792C", borderBottomWidth: 5,
    minHeight: 48, justifyContent: "center", alignItems: "center",
    paddingHorizontal: 10, paddingVertical: 7, ...shadow(0.23, 3, 3),
  },
  pressed: { transform: [{ translateY: 2 }], shadowOpacity: 0.08, elevation: 1 },
  disabled: { opacity: 0.5 },
  tealPanel: {
    backgroundColor: WRAGGIES.teal, borderRadius: 25, borderWidth: 4,
    borderTopColor: "#F6D398", borderLeftColor: "#D89B59",
    borderRightColor: "#B8793B", borderBottomColor: "#8C542B",
    padding: 10, gap: 8, ...shadow(0.28, 5, 4),
  },
  plaque: {
    alignSelf: "flex-start", borderRadius: 10, backgroundColor: WRAGGIES.gold,
    borderWidth: 1, borderTopColor: "#FFF0CA", borderLeftColor: "#FFE2A7",
    borderRightColor: "#C98B42", borderBottomColor: "#A9682F",
    borderBottomWidth: 3, paddingHorizontal: 10, paddingVertical: 5,
    ...shadow(0.2, 2, 2),
  },
  tile: {
    backgroundColor: "#FFF7E6", borderRadius: 19, borderWidth: 2,
    borderTopColor: "#FFFFFF", borderLeftColor: "#FFF0D2",
    borderRightColor: "#D9BD8D", borderBottomColor: "#BC945D", borderBottomWidth: 5,
    padding: 4, minHeight: 124, justifyContent: "space-between", ...shadow(0.25, 3, 3),
  },
  tileWell: { borderRadius: 13, overflow: "hidden", alignItems: "center", flex: 1, justifyContent: "center" },
  tileCaption: {
    backgroundColor: "#FFF7E6", borderRadius: 11, borderWidth: 1,
    borderTopColor: "#FFFFFF", borderLeftColor: "#FFF3D8",
    borderRightColor: "#E5CC9D", borderBottomColor: "#CDA975",
    paddingHorizontal: 3, paddingVertical: 4, justifyContent: "center", minHeight: 33,
  },
  creamCard: {
    backgroundColor: "#FFF7E6", borderRadius: 17, borderWidth: 2,
    borderTopColor: "#FFFFFF", borderLeftColor: "#FFF0D2",
    borderRightColor: "#D9BD8D", borderBottomColor: "#BC945D", borderBottomWidth: 4,
    padding: 12, gap: 5, ...shadow(0.22, 4, 3),
  },
});
export function GoldButton({ children, onPress, disabled = false, style, accessibilityLabel, variant = "gold", useGraphic = true, artResizeMode = "stretch" }) {
  const surface = useGraphicSurface();
  const showGraphic = graphicsReady && useGraphic;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} onLayout={surface.onLayout}
      style={({ pressed }) => [premium.goldButton, variant === "teal" && s.tealButton, style,
        showGraphic && s.graphicButton, showGraphic && surface.loaded && s.loadedSurface, pressed && premium.pressed, disabled && premium.disabled]}>
      {showGraphic && <GraphicBackdrop source={graphics[variant === "teal" ? "teal" : "gold"]} surface={surface} resizeMode={artResizeMode} />}
      {children}
    </Pressable>
  );
}
export function WoodenSign({ children, style, light = false, hanging = false }) {
  const surface = useGraphicSurface();
  if (graphicsReady && hanging && !light) {
    return <View onLayout={surface.onLayout} style={[s.signWrap, s.graphicHanging, style, surface.loaded && s.loadedSurface]}>
      <GraphicBackdrop source={graphics.hanging} surface={surface} />
      {children}
    </View>;
  }
  return (
    <View style={[s.signWrap, style]}>
      {hanging && <View pointerEvents="none" style={s.ropeRow}>
        {[0, 1].map((i) => <View key={i} style={s.rope}><View style={s.ropeHighlight} /></View>)}
      </View>}
      <ImageBackground source={wood} resizeMode="stretch" imageStyle={s.woodImage}
        style={[s.wood, light && s.light]}>
        {light && <View pointerEvents="none" style={s.warmOverlay} />}
        {[s.topLeft, s.topRight, s.bottomLeft, s.bottomRight].map((corner, i) =>
          <View key={i} pointerEvents="none" style={[s.stud, corner]} />)}
        {children}
      </ImageBackground>
    </View>
  );
}
export function GradePlaque({ children }) {
  return <View style={[premium.plaque, s.grade]}><Text style={s.gradeText}>{children}</Text></View>;
}
const s = StyleSheet.create({
  backdropHost: { position: "absolute", top: 0, left: 0, overflow: "hidden" },
  backdropImage: { position: "absolute", top: 0, left: 0 },
  loadedSurface: { backgroundColor: "transparent", borderColor: "transparent", borderTopColor: "transparent", borderLeftColor: "transparent", borderRightColor: "transparent", borderBottomColor: "transparent" },
  graphicButton: { borderWidth: 0, borderBottomWidth: 0,
    shadowOpacity: 0, elevation: 0, flexGrow: 0, flexShrink: 0, minHeight: 49, paddingHorizontal: 14, paddingTop: 7, paddingBottom: 11 },
  tealButton: { backgroundColor: WRAGGIES.teal, borderTopColor: "#438A80", borderLeftColor: "#357C72",
    borderRightColor: "#054140", borderBottomColor: "#032C2C" },
  graphicMission: { borderWidth: 0, borderBottomWidth: 0,
    shadowOpacity: 0, elevation: 0, minHeight: 190, paddingTop: 55, paddingBottom: 34, paddingHorizontal: 32, gap: 4 },
  graphicHanging: { backgroundColor: "#8D5029", borderRadius: 16, minHeight: 118, paddingTop: 36, paddingBottom: 10, paddingHorizontal: 15,
    gap: 4, alignItems: "center" },
  signWrap: { justifyContent: "center", minWidth: 0 },
  wood: {
    backgroundColor: "#995628", borderRadius: 18, borderWidth: 3,
    borderTopColor: "#F4D29C", borderLeftColor: "#D8A269",
    borderRightColor: "#B47A43", borderBottomColor: "#633817", borderBottomWidth: 6,
    paddingHorizontal: 14, paddingVertical: 12, alignItems: "center", gap: 7,
    ...shadow(0.3, 5, 4),
  },
  woodImage: { borderRadius: 14 },
  light: { backgroundColor: "#FDE2B6", borderBottomColor: "#98602C" },
  warmOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(255, 218, 155, 0.88)", borderRadius: 13 },
  ropeRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 25, marginBottom: -4, zIndex: 1 },
  rope: { width: 8, height: 17, borderRadius: 4, backgroundColor: "#BD8240", borderColor: "#EAC188", borderWidth: 1, overflow: "hidden" },
  ropeHighlight: { width: 3, flex: 1, backgroundColor: "#F3D7A5", transform: [{ rotate: "15deg" }] },
  stud: { position: "absolute", width: 7, height: 7, borderRadius: 4, backgroundColor: "#AF9B84", borderWidth: 1, borderTopColor: "#F1E4D3", borderLeftColor: "#D6C4AE", borderRightColor: "#6C5544", borderBottomColor: "#5A4435" },
  topLeft: { top: 7, left: 7 }, topRight: { top: 7, right: 7 },
  bottomLeft: { bottom: 7, left: 7 }, bottomRight: { bottom: 7, right: 7 },
  grade: { alignSelf: "center", paddingHorizontal: 14, paddingVertical: 4 },
  gradeText: { color: WRAGGIES.ink, fontFamily: DISPLAY_SEMIBOLD, fontSize: 15, textAlign: "center" },
});

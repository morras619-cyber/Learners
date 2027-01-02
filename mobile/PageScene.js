import React from "react";
import { Image, View, StyleSheet, useWindowDimensions } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
const { pageLayout } = require("./pageLayout.cjs");
export function usePageLayout() {
  const { width, height, fontScale } = useWindowDimensions();
  return pageLayout(width, height, fontScale, useSafeAreaInsets());
}
export default function PageScene({ children, source, home = false }) {
  return (
    <View style={styles.scene}>
      {source && !home ? (
        <Image accessible={false} source={source} resizeMode="cover" style={styles.art} />
      ) : null}
      <SafeAreaView edges={home ? [] : undefined} style={styles.safe}>
        {children}
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  scene: { flex: 1, backgroundColor: "#FFF7E6" },
  safe: { flex: 1 },
  art: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
});

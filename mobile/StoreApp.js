// A-SAF-2 (CAR1 SEC-20, NAV-03; handover rule 1.2): the app a store build starts. A child signs in
// with a real learner account; nothing sample-only is here. The sample learner, its local practice
// and its made-up answer data live in App.js and are loaded only when EXPO_PUBLIC_PREVIEW_TOOLS=1
// (index.js), so Metro leaves them out of store and preview builds. The fonts are the same as
// App.js loads (tests/storeBuild.test.cjs).
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  useFonts,
  NunitoSans_400Regular,
  NunitoSans_700Bold,
  NunitoSans_800ExtraBold,
} from "@expo-google-fonts/nunito-sans";
import { Fredoka_600SemiBold, Fredoka_700Bold } from "@expo-google-fonts/fredoka";
import MobileAccess from "./MobileAccess";
export default function StoreApp() {
  const [loaded, error] = useFonts({
    PatrickHand: require("./assets/practice-desk/PatrickHand.ttf"),
    NunitoSans_400Regular,
    NunitoSans_700Bold,
    NunitoSans_800ExtraBold,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
  });
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <MobileAccess />
    </SafeAreaProvider>
  );
}

import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { GoldButton, premium } from "./PremiumUI";
import React, { useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AdventureHome from "./AdventureHome";
import { BrandWordmark } from "./BrandLogo";
import LiveLearningCentre from "./LiveLearningCentre";
import { landscape, isRealArtwork } from "./PracticePolishArt";
const { centres } = require("./model.cjs");

export default function LiveLearner({ api, token, profile, buddy, onExpired, onLogout, busy }) {
  const [page, setPage] = useState("home");
  const [practice, setPractice] = useState(false);
  const [atPracticeRoot, setAtPracticeRoot] = useState(true);
  const [viewportHeight, setViewportHeight] = useState(0);
  const scrollRef = useRef(null);
  const practiceChanged = (active) => {
    setPractice(active);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const lang = profile.language === "af" || profile.language === "af-ZA" ? 1 : 0;
  const t = (en, af) => (lang ? af : en);
  const open = (id) => {
    if (id === "practice") setAtPracticeRoot(true);
    setPage(id === "practice" ? "learn" : id);
  };
  const showLandscape = page === "learn" && atPracticeRoot && !practice && isRealArtwork(landscape);
  const selected = centres.find((item) => item[0] === page);
  return (
    <SafeAreaView style={[s.safe, practice && s.practiceSafe]}>
      {!practice && (
        <View style={s.header}>
          <BrandWordmark />
          {page !== "home" && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Home", "Tuis")}
              onPress={() => setPage("home")}
              style={s.homeButton}
            >
              <Ionicons name="home-outline" size={23} color="#FFF7E6" />
            </Pressable>
          )}
          <GoldButton disabled={busy} onPress={onLogout} style={s.button}>
            <Ionicons name="log-out-outline" size={19} color={WRAGGIES.ink} />
            <Text style={s.label}>{t("Sign out", "Meld af")}</Text>
          </GoldButton>
        </View>
      )}
      <ImageBackground
        source={
          page === "learn"
            ? (showLandscape ? landscape : require("./assets/adventure/academy.webp"))
            : require("./assets/adventure/landscape.webp")
        }
        style={s.background}
        imageStyle={practice ? { opacity: 0 } : undefined}
        resizeMode="cover"
      >
        <ScrollView
          key={page}
          ref={scrollRef}
          onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
          style={s.viewport}
          bounces={!practice}
          nestedScrollEnabled
          contentContainerStyle={[s.content, practice && s.practiceContent]}
          keyboardShouldPersistTaps="handled"
        >
          {page === "home" ? (
            <AdventureHome
              live
              lang={lang}
              grade={profile.gradeNumber}
              name={profile.nickname}
              buddy={buddy}
              centres={centres}
              open={open}
            />
          ) : (
            <View
              style={[s.panel, page === "learn" && s.learningPanel, showLandscape && s.landscapePanel, practice && s.practicePanel]}
            >
              {page === "learn" ? (
                <LiveLearningCentre
                  api={api}
                  token={token}
                  profile={profile}
                  buddy={buddy}
                  onExpired={onExpired}
                  onPracticeChange={practiceChanged}
                  onRootChange={setAtPracticeRoot}
                  viewportHeight={viewportHeight}
                />
              ) : (
                <>
                  <Text style={s.label}>{page === "calendar" ? t("My calendar", "My kalender") : selected?.[lang ? 3 : 2]}</Text>
                  <Text style={s.body}>{page === "calendar" ? t("School calendar not connected yet.", "Skoolkalender nog nie gekoppel nie.") : t("Not connected yet.", "Nog nie gekoppel nie.")}</Text>
                </>
              )}
            </View>
          )}
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  practiceSafe: { backgroundColor: "#FFF7E6" },
  viewport: { flex: 1 },
  practiceContent: { flexGrow: 1 },
  practicePanel: { flex: 1, padding: 0 },
  safe: { flex: 1, backgroundColor: WRAGGIES.teal },
  header: { ...premium.header, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, paddingVertical: 6 },
  background: { flex: 1, backgroundColor: "#FFF7E6" },
  content: { width: "100%", maxWidth: 1100, alignSelf: "center" },
  panel: { padding: 12, gap: 12, backgroundColor: "#FFF7E6" },
  learningPanel: { paddingTop: 0 },
  landscapePanel: { backgroundColor: "transparent", paddingBottom: 18 },
  homeButton: { minWidth: 44, minHeight: 48, alignItems: "center", justifyContent: "center" },
  button: { flexDirection: "row", gap: 4, paddingHorizontal: 9 },
  label: { fontFamily: DISPLAY_SEMIBOLD, color: WRAGGIES.ink, textAlign: "center" },
  body: { fontFamily: "NunitoSans_400Regular", color: WRAGGIES.ink, fontSize: 16 },
});

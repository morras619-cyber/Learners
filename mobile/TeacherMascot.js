// A1.15 (founder, 22 December 2026): the child's teacher on the phone app's teaching screens
// (a lesson's steps, the help after an answer). With the living mascot switched on
// (LIVING_LAYER_ON) it is Astra's approved pose for this moment, moving once through the shared
// LivingMascot; otherwise, or for a mascot without poses, it is exactly the portrait shown
// before (Mascot). One code path for every build: the release switch decides.
//   buddy       the child's chosen buddy picture (mascotAssets)
//   pose        the pose for this moment (livingMascot/phonePoses.cjs), or null: still portrait
//   frame       a stable id for this moment (a new id plays the gesture once)
//   expression  the portrait shown when the living mascot is off ("neutral" or "excited")
import React from "react";
import { View, StyleSheet } from "react-native";
import Mascot from "./Mascot";
import LivingMascot, { LIVING_LAYER_ON } from "./LivingMascot";
import { buddies, mascotExpression } from "./mascotAssets";
import { poseArt } from "./livingMascot/poseArt";
const { cueFor } = require("./livingMascot/cue.cjs");

const teacherOf = (buddy) => Object.keys(buddies).find((id) => buddies[id] === buddy) ?? null;

export default function TeacherMascot({ buddy, pose, frame, expression, style }) {
  const teacher = teacherOf(buddy);
  if (!LIVING_LAYER_ON || !teacher || !poseArt[teacher] || !pose)
    return <Mascot source={mascotExpression(buddy, expression)} style={style} />;
  const { width = 110, height = 110 } = StyleSheet.flatten(style) ?? {};
  // A taught moment on a teaching screen (never an independent question: the host passes no pose).
  const cue = cueFor({ host: "lesson", phase: "show", state: "plain", pose, teacher, frame });
  return (
    <View style={style} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
      <LivingMascot art={poseArt[teacher]} pose={pose} box={{ w: width, h: height }} cue={cue} reducedMotion={false} muted narration={null} />
    </View>
  );
}

// Founder-requested preview trial, not a permanent brand-standard change.
// Production keeps the original typography. Learning content retains Nunito Sans.
export const DISPLAY_TRIAL = process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1";
export const DISPLAY_BOLD = DISPLAY_TRIAL ? "Fredoka_700Bold" : "NunitoSans_800ExtraBold";
export const DISPLAY_SEMIBOLD = DISPLAY_TRIAL ? "Fredoka_600SemiBold" : "NunitoSans_800ExtraBold";

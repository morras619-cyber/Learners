import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";

export async function GET(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const { learner, expiresAt } = auth.session;
  return mobileJson({
    version: 1,
    profile: {
      id: learner.id,
      nickname: learner.nickname,
      gradeNumber: learner.gradeNumber,
      avatarKey: learner.avatarKey,
      language: learner.language,
      homeLanguage: learner.homeLanguage,
      outfitHat: learner.outfitHat,
      outfitBackground: learner.outfitBackground,
    },
    // LE2.04, LE2.14: the study plan is inside My Calendar, so the phone's home has no tile for it.
    ...(getConfig().intelligentHome && { studyInCalendar: true }),
    expiresAt: expiresAt.toISOString(),
  });
}

import { mobileJson, mobileLearner } from "@/lib/mobile-api";

export const dynamic = "force-dynamic";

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
    expiresAt: expiresAt.toISOString(),
  });
}

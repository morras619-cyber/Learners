import { mobileHome, mobileInvitationTap } from "@/lib/mobile-tutor";

/** GET home: the child's home page as on the website (the intelligent homepage switch only). */
export const GET = mobileHome;
/** POST home: the child tapped the invitation; what it opens now, asked again from the planner. */
export const POST = mobileInvitationTap;

import { registerRootComponent } from "expo";
// A-SAF-2 (CAR1 SEC-20, NAV-03): the sample learner app (App.js) is development and preview
// tooling only. Without EXPO_PUBLIC_PREVIEW_TOOLS=1 (every EAS profile, so every store build) the
// app starts at real sign-in and Metro does not bundle App.js or anything only it uses.
const App =
  process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1"
    ? require("./App").default
    : require("./StoreApp").default;
registerRootComponent(App);

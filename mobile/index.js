import { registerRootComponent } from "expo";
const App = process.env.EXPO_PUBLIC_FIRST_DAY_PREVIEW === "1"
  ? require("./FirstDayPreview").default
  : require("./App").default;
registerRootComponent(App);

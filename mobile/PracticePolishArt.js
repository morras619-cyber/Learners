import { Image } from "react-native";
export const landscape = require("./assets/practice-centre/polish/landscape.webp");
export const track = require("./assets/practice-centre/polish/progress-track.webp");
export const fill = require("./assets/practice-centre/polish/progress-fill.webp");
export const icons = {
  afrikaans: require("./assets/practice-centre/polish/icon-afrikaans.webp"),
  creative: require("./assets/practice-centre/polish/icon-creative.webp"),
  ems: require("./assets/practice-centre/polish/icon-ems.webp"),
  english: require("./assets/practice-centre/polish/icon-english.webp"),
  geography: require("./assets/practice-centre/polish/icon-geography.webp"),
  history: require("./assets/practice-centre/polish/icon-history.webp"),
  languages: require("./assets/practice-centre/polish/icon-languages.webp"),
  life: require("./assets/practice-centre/polish/icon-life.webp"),
  math: require("./assets/practice-centre/polish/icon-math.webp"),
  science: require("./assets/practice-centre/polish/icon-science.webp"),
  social: require("./assets/practice-centre/polish/icon-social.webp"),
  technology: require("./assets/practice-centre/polish/icon-technology.webp"),
};
export function isRealArtwork(source) {
  const info = source && Image.resolveAssetSource(source);
  return !!(info?.width > 1 && info?.height > 1);
}

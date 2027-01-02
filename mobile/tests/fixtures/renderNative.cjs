/**
 * For tests only: runs a phone screen's real code (hooks, taps, screen changes) in Node, with plain
 * stand-ins for the React Native parts. It checks what is on the screen and what a tap does, not
 * how it looks; a real device check stays needed.
 */
const Module = require("node:module");
const path = require("node:path");
// GitHub's database job, where the made-up family's own replies are shown (LE9.19:
// src/lib/mobile-family-screens.db.test.ts), installs the website's packages only.
const installed = require("node:fs").existsSync(path.join(__dirname, "../../node_modules/react-reconciler"));
const { React, host, compile, mount } = require(installed ? "./engine.cjs" : "./engineWebsite.cjs");

const mobile = path.join(__dirname, "../..");
const still = { start: (done) => done?.({ finished: true }), stop() {} };
class Value {
  setValue() {}
  interpolate() {
    return 0;
  }
  addListener() {}
  removeAllListeners() {}
}
const window = { width: 390, height: 844, fontScale: 1 };
const backButton = new Set();
const appState = new Set();
/** What a test can set on the phone, and what the phone said aloud. */
const phone = { reduceMotion: true, said: [] };
/** The phone's safe storage. */
/** What the phone's secure storage holds. */
const stored = new Map();
/** The addresses the app opened in the phone's browser. */
const opened = [];
const native = {
  View: host("View"),
  Text: host("Text"),
  ScrollView: host("ScrollView"),
  Pressable: host("Pressable"),
  TextInput: host("TextInput"),
  ActivityIndicator: host("ActivityIndicator"),
  Image: Object.assign((props) => React.createElement(host("Image"), props), {
    resolveAssetSource: () => ({ width: 400, height: 500 }),
  }),
  ImageBackground: host("ImageBackground"),
  Modal: host("Modal"),
  Animated: {
    Value,
    View: host("View"),
    Text: host("Text"),
    Image: host("Image"),
    createAnimatedComponent: (x) => x,
    timing: () => still,
    spring: () => still,
    delay: () => still,
    loop: () => still,
    parallel: () => still,
    sequence: () => still,
  },
  Easing: new Proxy({}, { get: () => () => 0 }),
  // No movement in a test, as for a child whose phone asks for less movement (unless a test sets it).
  AccessibilityInfo: {
    isReduceMotionEnabled: async () => phone.reduceMotion,
    isScreenReaderEnabled: async () => false,
    addEventListener: () => ({ remove() {} }),
    announceForAccessibility: (words) => void phone.said.push(words),
  },
  AppState: {
    currentState: "active",
    addEventListener: (_, fn) => {
      appState.add(fn);
      return { remove: () => appState.delete(fn) };
    },
  },
  Keyboard: { dismiss() {}, addListener: () => ({ remove() {} }) },
  Platform: { OS: "android", select: (x) => x.android ?? x.default },
  PixelRatio: { get: () => 2, getFontScale: () => 1 },
  StatusBar: () => null,
  StyleSheet: {
    create: (x) => x,
    absoluteFill: {},
    absoluteFillObject: {},
    hairlineWidth: 1,
    flatten: (x) => Object.assign({}, ...[x].flat(9).filter(Boolean)),
  },
  useWindowDimensions: () => window,
  Linking: { openURL: async (url) => void opened.push(url) },
  BackHandler: {
    addEventListener: (_, fn) => {
      backButton.add(fn);
      return { remove: () => backButton.delete(fn) };
    },
  },
};
const STAND_INS = {
  "react-native": native,
  "react-native-safe-area-context": {
    SafeAreaView: host("SafeAreaView"),
    SafeAreaProvider: host("SafeAreaProvider"),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  },
  "react-native-webview": { WebView: host("WebView") },
  "@expo/vector-icons": { Ionicons: host("Icon") },
  "@react-native-async-storage/async-storage": {
    default: { getItem: async () => null, setItem: async () => {} },
  },
  "expo-secure-store": {
    getItemAsync: async (key) => stored.get(key) ?? null,
    setItemAsync: async (key, value) => void stored.set(key, value),
    deleteItemAsync: async (key) => void stored.delete(key),
  },
  "react-native-svg": new Proxy(
    { __esModule: true, default: host("Svg") },
    { get: (x, name) => x[name] ?? host(name) },
  ),
  // Moving pictures: nothing a child reads or taps to get on. Which buddy it is stays to be seen.
  "./BuddyPortrait": { default: host("BuddyPortrait") },
  "../BuddyPortrait": { default: host("BuddyPortrait") },
  "./Sunbird": { default: () => null },
};
for (const x of Object.values(STAND_INS)) if (x.default) x.__esModule = true;
// Screens ask for some pictures only while they are being shown, so this stays on.
for (const kind of [".webp", ".png", ".jpg", ".ttf"])
  Module._extensions[kind] = (module, file) => {
    module.exports = { uri: path.basename(file) };
  };

/** Load one of the app's own .js screens, with the stand-ins above. */
function loadScreen(file) {
  const load = Module._load;
  const usual = Module._extensions[".js"];
  Module._load = function (request, ...rest) {
    return STAND_INS[request] ?? load.call(this, request, ...rest);
  };
  Module._extensions[".js"] = function (module, filename) {
    if (!filename.startsWith(mobile + path.sep) || filename.includes("node_modules"))
      return usual(module, filename);
    module._compile(compile(filename), filename);
  };
  try {
    return require(path.join(mobile, file));
  } finally {
    Module._load = load;
    Module._extensions[".js"] = usual;
  }
}

/**
 * Render a screen; resolves once its first replies have come in. `caught`: gets the errors the
 * screen itself catches and shows something else for; without it they fail the test as well.
 */
async function render(element, { caught } = {}) {
  const root = { children: [] };
  const failures = [];
  const fail = (e) => failures.push(e);
  const show = mount(root, fail, caught ?? fail);
  const settle = async () => {
    for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 2));
    if (failures.length) throw failures[0];
  };
  show(element);
  await settle();
  const all = (node = root) => [node, ...(node.children ?? []).flatMap((c) => all(c))];
  const wordsOf = (node) =>
    node.text ?? (node.children ?? []).map(wordsOf).join(node.type === "Text" ? "" : "\n");
  const nameOf = (node) => node.props.accessibilityLabel ?? wordsOf(node);
  const buttons = () => all().filter((n) => n.type === "Pressable");
  return {
    all,
    buttons,
    nameOf,
    text: () => wordsOf(root),
    settle,
    /** Tell every part that asks how big the screen is. */
    async layout(width = window.width, height = window.height) {
      const layout = { x: 0, y: 0, width, height };
      for (const n of all()) n.props?.onLayout?.({ nativeEvent: { layout } });
      await settle();
    },
    /** Type in the box with this name. */
    async type(name, value) {
      const box = all().find((n) => n.type === "TextInput" && n.props.accessibilityLabel === name);
      if (!box) throw Error(`no box "${name}"`);
      box.props.onChangeText(value);
      await settle();
    },
    /** Tap the first button whose name has these words. */
    async tap(name) {
      const button = buttons().find((b) => nameOf(b).includes(name));
      if (!button) throw Error(`no button "${name}" among:\n${buttons().map(nameOf).join("\n")}`);
      button.props.onPress();
      await settle();
    },
    /** The child leaves the app ("background") or comes back ("active"). */
    async appState(state) {
      for (const fn of [...appState]) fn(state);
      await settle();
    },
    /** Android's back button: a window over the screen gets it first, as on a phone. */
    async androidBack() {
      const over = all().findLast((n) => n.type === "Modal" && n.props.visible !== false);
      if (over) {
        over.props.onRequestClose();
        return settle();
      }
      [...backButton].at(-1)();
      await settle();
    },
    async close() {
      show(null);
      await settle();
    },
  };
}
module.exports = { React, compile, loadScreen, render, opened, stored, phone, window, flatten: native.StyleSheet.flatten };

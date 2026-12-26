/**
 * For tests only: runs a phone screen's real code (hooks, taps, screen changes) in Node, with plain
 * stand-ins for the React Native parts. It checks what is on the screen and what a tap does, not
 * how it looks; a real device check stays needed.
 */
const Module = require("node:module");
const path = require("node:path");
const React = require("react");
const babel = require("@babel/core");
const Reconciler = require("react-reconciler");
const { ConcurrentRoot, DefaultEventPriority } = require("react-reconciler/constants");

// The installed react-reconciler is one version behind React and has no useEffectEvent; this does
// the same: one function that always runs the newest code.
React.useEffectEvent = (fn) => {
  const newest = React.useRef(fn);
  React.useInsertionEffect(() => {
    newest.current = fn;
  });
  return React.useCallback((...args) => newest.current(...args), []);
};

const mobile = path.join(__dirname, "../..");
const host = (name) => name;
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
/** What a test can set on the phone, and what the phone said aloud. */
const phone = { reduceMotion: true, said: [] };
/** The phone's safe storage. */
/** What the phone's secure storage holds. */
const stored = new Map();
const native = {
  View: host("View"),
  Text: host("Text"),
  ScrollView: host("ScrollView"),
  Pressable: host("Pressable"),
  TextInput: host("TextInput"),
  ActivityIndicator: host("ActivityIndicator"),
  Image: Object.assign((props) => React.createElement("Image", props), {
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
  AppState: { currentState: "active", addEventListener: () => ({ remove() {} }) },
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
    { __esModule: true, default: "Svg" },
    { get: (x, name) => x[name] ?? name },
  ),
  // Moving pictures: nothing a child reads or taps to get on.
  "./BuddyPortrait": { default: () => null },
  "../BuddyPortrait": { default: () => null },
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
  const compile = Module._extensions[".js"];
  Module._load = function (request, ...rest) {
    return STAND_INS[request] ?? load.call(this, request, ...rest);
  };
  Module._extensions[".js"] = function (module, filename) {
    if (!filename.startsWith(mobile + path.sep) || filename.includes("node_modules"))
      return compile(module, filename);
    const { code } = babel.transformFileSync(filename, {
      configFile: false,
      babelrc: false,
      plugins: [
        require.resolve("@babel/plugin-transform-react-jsx"),
        require.resolve("@babel/plugin-transform-modules-commonjs"),
      ],
    });
    module._compile(code, filename);
  };
  try {
    return require(path.join(mobile, file));
  } finally {
    Module._load = load;
    Module._extensions[".js"] = compile;
  }
}

let priority = DefaultEventPriority;
const add = (parent, child, before) => {
  const at = parent.children.indexOf(child);
  if (at >= 0) parent.children.splice(at, 1);
  const to = before ? parent.children.indexOf(before) : parent.children.length;
  parent.children.splice(to, 0, child);
};
const drop = (parent, child) => parent.children.splice(parent.children.indexOf(child), 1);
const renderer = Reconciler({
  supportsMutation: true,
  isPrimaryRenderer: true,
  getRootHostContext: () => ({}),
  getChildHostContext: (c) => c,
  shouldSetTextContent: () => false,
  createInstance: (type, props) => ({ type, props, children: [] }),
  createTextInstance: (text) => ({ text }),
  appendInitialChild: add,
  appendChild: add,
  appendChildToContainer: add,
  insertBefore: add,
  insertInContainerBefore: add,
  removeChild: drop,
  removeChildFromContainer: drop,
  finalizeInitialChildren: () => false,
  commitUpdate: (instance, _type, _old, props) => void (instance.props = props),
  commitTextUpdate: (instance, _old, text) => void (instance.text = text),
  clearContainer: (c) => void (c.children = []),
  prepareForCommit: () => null,
  resetAfterCommit: () => {},
  getPublicInstance: (x) => x,
  preparePortalMount: () => {},
  scheduleTimeout: setTimeout,
  cancelTimeout: clearTimeout,
  noTimeout: -1,
  detachDeletedInstance: () => {},
  getInstanceFromNode: () => null,
  beforeActiveInstanceBlur: () => {},
  afterActiveInstanceBlur: () => {},
  prepareScopeUpdate: () => {},
  getInstanceFromScope: () => null,
  setCurrentUpdatePriority: (p) => void (priority = p),
  getCurrentUpdatePriority: () => priority,
  resolveUpdatePriority: () => priority,
  shouldAttemptEagerTransition: () => false,
  trackSchedulerEvent: () => {},
  resolveEventType: () => null,
  resolveEventTimeStamp: () => 0,
  requestPostPaintCallback: () => {},
  maySuspendCommit: () => false,
  NotPendingTransition: null,
  HostTransitionContext: React.createContext(null),
  resetFormInstance: () => {},
});

/**
 * Render a screen; resolves once its first replies have come in. `caught`: gets the errors the
 * screen itself catches and shows something else for; without it they fail the test as well.
 */
async function render(element, { caught } = {}) {
  const root = { children: [] };
  const failures = [];
  const fail = (e) => failures.push(e);
  const container = renderer.createContainer(
    root,
    ConcurrentRoot,
    null,
    false,
    null,
    "",
    fail,
    caught ?? fail,
    fail,
    null,
  );
  const settle = async () => {
    for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 2));
    if (failures.length) throw failures[0];
  };
  renderer.updateContainer(element, container, null, null);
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
      renderer.updateContainer(null, container, null, null);
      await settle();
    },
  };
}
module.exports = { React, loadScreen, render, stored, phone, window, flatten: native.StyleSheet.flatten };

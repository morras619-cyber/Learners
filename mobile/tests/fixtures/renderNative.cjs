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

const mobile = path.join(__dirname, "../..");
const host = (name) => name;
const window = { width: 390, height: 844, fontScale: 1 };
const backButton = new Set();
const native = {
  View: host("View"),
  Text: host("Text"),
  ScrollView: host("ScrollView"),
  Pressable: host("Pressable"),
  StatusBar: () => null,
  StyleSheet: {
    create: (x) => x,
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
  "react-native-safe-area-context": { SafeAreaView: host("SafeAreaView") },
};

/** Load one of the app's own .js screens, with the stand-ins above. */
function loadScreen(file) {
  const load = Module._load;
  const compile = Module._extensions[".js"];
  Module._load = function (request, ...rest) {
    return STAND_INS[request] ?? load.call(this, request, ...rest);
  };
  Module._extensions[".js"] = function (module, filename) {
    if (path.dirname(filename) !== mobile) return compile(module, filename);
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

/** Render a screen; resolves once its first replies have come in. */
async function render(element) {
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
    fail,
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
    /** Tap the first button whose name has these words. */
    async tap(name) {
      const button = buttons().find((b) => nameOf(b).includes(name));
      if (!button) throw Error(`no button "${name}" among:\n${buttons().map(nameOf).join("\n")}`);
      button.props.onPress();
      await settle();
    },
    async androidBack() {
      [...backButton].at(-1)();
      await settle();
    },
    async close() {
      renderer.updateContainer(null, container, null, null);
      await settle();
    },
  };
}
module.exports = { React, loadScreen, render, window, flatten: native.StyleSheet.flatten };

/**
 * For tests only: what renderNative.cjs needs to run a screen's code, from the phone app's own
 * packages: React, a compiler for the screens' JSX and a renderer into plain objects
 * ({ type, props, children } and { text }). engineWebsite.cjs does the same without them.
 */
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

/** One screen file as a CommonJS module's code. */
const compile = (filename) =>
  babel.transformFileSync(filename, {
    configFile: false,
    babelrc: false,
    plugins: [
      require.resolve("@babel/plugin-transform-react-jsx"),
      require.resolve("@babel/plugin-transform-modules-commonjs"),
    ],
  }).code;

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
  createInstance: (type, props) => ({ type, props, children: [], scrollTo() {} }),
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

/** Shows elements in `root`; returns the function that shows the next one (null: nothing). */
function mount(root, fail, caught = fail) {
  const container = renderer.createContainer(
    root,
    ConcurrentRoot,
    null,
    false,
    null,
    "",
    fail,
    caught,
    fail,
    null,
  );
  return (element) => renderer.updateContainer(element, container, null, null);
}
module.exports = { React, host: (name) => name, compile, mount };

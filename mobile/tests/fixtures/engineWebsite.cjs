/**
 * For tests only: the same as engine.cjs, from the website's packages (React, react-dom and
 * TypeScript), for a computer where the phone app's packages are not installed. react-dom draws
 * into the few plain objects below instead of a browser page.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const React = require("react");
const ts = require("typescript");

const compile = (filename) =>
  ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: {
      jsx: ts.JsxEmit.React,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      allowJs: true,
    },
  }).outputText;

// ─── As much of a browser page as react-dom asks for ───

const page = { nodeType: 9, activeElement: null, addEventListener() {} };
const view = { document: page };
page.defaultView = view;
page.ownerDocument = null;
class Part {
  constructor(tag) {
    Object.assign(this, { nodeType: 1, nodeName: tag, tagName: tag, ownerDocument: page });
    Object.assign(this, { namespaceURI: "http://www.w3.org/1999/xhtml", children: [], props: {}, style: {} });
  }
  addEventListener() {}
  removeEventListener() {}
  setAttribute() {}
  /** What a screen asks of a ScrollView. */
  scrollTo() {}
  insertBefore(child, before) {
    const at = this.children.indexOf(child);
    if (at >= 0) this.children.splice(at, 1);
    const to = before ? this.children.indexOf(before) : this.children.length;
    this.children.splice(to, 0, child);
    child.parentNode = this;
  }
  appendChild(child) {
    this.insertBefore(child, null);
  }
  removeChild(child) {
    this.children.splice(this.children.indexOf(child), 1);
    child.parentNode = null;
  }
  get firstChild() {
    return this.children[0] ?? null;
  }
  get lastChild() {
    return this.children.at(-1) ?? null;
  }
  set textContent(text) {
    this.children = text === "" ? [] : [words(text)];
  }
}
/** Words in a part. react-dom changes them through nodeValue; the tests read `text`. */
const words = (text) => ({
  nodeType: 3,
  ownerDocument: page,
  text: String(text),
  set nodeValue(next) {
    this.text = String(next);
  },
});
Object.assign(page, { createElement: (tag) => new Part(tag), createTextNode: words });
view.HTMLIFrameElement = class {};

/** Our own copy of react-dom that sees this page. Nothing else in the test run does. */
const file = path.join(
  path.dirname(require.resolve("react-dom/package.json")),
  "cjs/react-dom-client.development.js",
);
const reactDom = { exports: {} };
vm.compileFunction(
  fs.readFileSync(file, "utf8"),
  ["module", "exports", "require", "window", "document"],
  { filename: file },
)(reactDom, reactDom.exports, require("node:module").createRequire(file), view, page);

/** A part of a phone screen. Its props go on the object itself, never through react-dom. */
const hosts = new Map();
function host(name) {
  if (typeof name !== "string") return name;
  if (!hosts.has(name))
    hosts.set(name, ({ children, ref, ...props }) => {
      const part = React.useRef(null);
      React.useLayoutEffect(() => {
        Object.assign(part.current, { type: name, props });
      });
      React.useImperativeHandle(ref, () => part.current);
      return React.createElement("phone-" + name.toLowerCase(), { ref: part }, children);
    });
  return hosts.get(name);
}

function mount(root, fail, caught = fail) {
  const top = new Part("DIV");
  // The caller's `root` is read through the same `children` list.
  Object.defineProperty(root, "children", { get: () => top.children });
  const shown = reactDom.exports.createRoot(top, {
    onUncaughtError: fail,
    onCaughtError: caught,
    onRecoverableError: fail,
  });
  return (element) => shown.render(element);
}
module.exports = { React, host, compile, mount };

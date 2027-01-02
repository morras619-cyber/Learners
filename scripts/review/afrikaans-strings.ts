/**
 * Finds the words in one code or JSON file (used by afrikaans-sheets.ts). It reads the file with the
 * TypeScript parser, so nothing is run, and gives every piece of text with a stable place: the names
 * it stands under ("kids.hi") and its line. A template string becomes one readable sentence:
 * `${n} ${n === 1 ? "dag" : "dae"}` is "{n} {dag|dae}". JSX text is joined in the same way.
 */
import ts from "typescript";

export type Lang = "en" | "af";
export type Found = {
  /** The names the text stands under, with the words for a language still in it. */
  path: string;
  /** The same path with the language taken out: the English and the Afrikaans share it. */
  key: string;
  /** Paths of the text beside it in a [English, Afrikaans] pair or an `af ? ... : ...`. */
  beside: string[];
  /** What the names say the language is, if they do. */
  lang: Lang | null;
  line: number;
  text: string;
  /** An answer, an option or another thing the marker compares. Never edit under the same id. */
  marked: boolean;
  /** Code compares or searches with it; nobody reads it on a screen. */
  matching: boolean;
};

const MARKED =
  /(^|[.\]])(options|targets|answers?|accepted?|acceptedAnswers|accepts?|right|choices|correct|order|pairs|memo|points|model)(?=[.[]|$)/;

/** "parentAf", "HELP_AF", "af", "nameAf" are Afrikaans; the same with En for English. */
export function langOf(name: string): Lang | null {
  if (/^(af|AF|afrikaans|Afrikaans|AFRIKAANS)$|[a-z0-9]Af$|_AF$|^AF_/.test(name)) return "af";
  if (/^(en|EN|english|English|ENGLISH)$|[a-z0-9]En$|_EN$|^EN_/.test(name)) return "en";
  return null;
}
const without = (name: string) =>
  langOf(name)
    ? name
        .replace(
          /^(af|en|AF|EN|[Aa]frikaans|[Ee]nglish|AFRIKAANS|ENGLISH)$|^(AF|EN)_|_(AF|EN)$/,
          "*",
        )
        .replace(/(Af|En)$/, "*")
    : name;

/** lessons-af.ts is Afrikaans, and its English partner is lessons-en.ts. */
export function fileLang(file: string): Lang | null {
  const m = /(?:^|[-/_])(af|en)\.[a-z]+$/.exec(file);
  return m ? (m[1] as Lang) : null;
}

const SEARCH =
  /\.(includes|startsWith|endsWith|indexOf|has|test|match|matchAll|exec|replace|replaceAll|split|querySelector|getItem|setItem|get|localeCompare)$/;

type Piece = { text: string; words: boolean };

/** One sentence from a text, a template, a sum of texts or a choice; null if there is no text in it. */
function say(node: ts.Node, src: ts.SourceFile): Piece {
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isNonNullExpression(node))
    return say(node.expression, src);
  if (ts.isStringLiteralLike(node)) return { text: node.text, words: true };
  if (ts.isTemplateExpression(node))
    return {
      text:
        node.head.text +
        node.templateSpans.map((s) => hole(s.expression, src) + s.literal.text).join(""),
      words: true,
    };
  if (
    ts.isBinaryExpression(node) &&
    node.operatorToken.kind === ts.SyntaxKind.PlusToken &&
    !hasPair(node, src)
  ) {
    const [a, b] = [say(node.left, src), say(node.right, src)];
    if (a.words || b.words)
      return {
        text:
          (a.words ? a.text : hole(node.left, src)) + (b.words ? b.text : hole(node.right, src)),
        words: true,
      };
  }
  return { text: "", words: false };
}

/** Is there a t("English", "Afrikaans") in this sum? Then its parts are read one by one. */
function hasPair(node: ts.Node, src: ts.SourceFile): boolean {
  if (ts.isCallExpression(node) && node.arguments.length === 2)
    if (node.arguments.every((a) => say(a, src).words)) return true;
  return !!ts.forEachChild(node, (c) => hasPair(c, src) || undefined);
}

/** What stands in a `${}`: its own words if it has any, or else its name. */
function hole(node: ts.Node, src: ts.SourceFile): string {
  const words: string[] = [];
  const look = (n: ts.Node, compared = false): void => {
    const p = say(n, src);
    if (p.words && !compared) {
      if (/\p{L}/u.test(p.text)) words.push(p.text);
      return;
    }
    if (ts.isBinaryExpression(n) && COMPARES.has(n.operatorToken.kind)) return;
    ts.forEachChild(n, (c) => look(c));
  };
  look(node);
  const name = node.getText(src).replace(/\s+/g, " ");
  return `{${words.length ? words.join("|") : name.length > 24 ? "..." : name}}`;
}

const COMPARES = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
  ts.SyntaxKind.InKeyword,
]);

/** Which side of `x ? a : b` is Afrikaans, if the question names a language. */
function choiceLang(condition: string): Lang | null {
  const m = /([=!])==? ?["'](af|en)["']/.exec(condition);
  if (m) return (m[1] === "=") === (m[2] === "af") ? "af" : "en";
  if (/^(af|isAf|afrikaans|isAfrikaans)$/.test(condition)) return "af";
  if (/^!(af|isAf|afrikaans|isAfrikaans)$/.test(condition)) return "en";
  return null;
}

const idOf = (node: ts.Node, src: ts.SourceFile): string | null => {
  if (!ts.isObjectLiteralExpression(node)) return null;
  for (const p of node.properties)
    if (
      ts.isPropertyAssignment(p) &&
      /^["']?(id|code|key|passageId|objectiveCode)["']?$/.test(p.name.getText(src)) &&
      ts.isStringLiteralLike(p.initializer)
    )
      return p.initializer.text;
  return null;
};

export function stringsIn(file: string, code: string): Found[] {
  const src = file.endsWith(".json")
    ? (ts.parseJsonText(file, code) as ts.SourceFile)
    : ts.createSourceFile(
        file,
        code,
        ts.ScriptTarget.Latest,
        true,
        /\.(tsx|js)$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
      );
  const out: Found[] = [];
  const seen = new Map<string, number>();
  const base = fileLang(file);

  const add = (node: ts.Node, text: string, path: string[], lang: Lang | null, match: boolean) => {
    if (!/\p{L}{2}/u.test(text)) return;
    const p = path.join(".").replaceAll(".[", "[");
    let key = path.map(without).join(".").replaceAll(".[", "[");
    // Two texts under one name (two returns in a function) are told apart by their turn.
    const turn = seen.get(`${lang}${key}`) ?? 0;
    seen.set(`${lang}${key}`, turn + 1);
    const nth = turn ? `#${turn + 1}` : "";
    key += nth;
    const other = (from: string, to: string) => {
      const i = key.lastIndexOf(from);
      return i < 0 ? [] : [key.slice(0, i) + to + key.slice(i + from.length)];
    };
    out.push({
      path: p + nth,
      key,
      beside: [
        ...other("[0]", "[1]"),
        ...other("[1]", "[0]"),
        ...other("(0)", "(1)"),
        ...other("(1)", "(0)"),
        ...other("?yes", "?no"),
        ...other("?no", "?yes"),
      ],
      lang,
      line: src.getLineAndCharacterOfPosition(node.getStart(src)).line + 1,
      text,
      marked: MARKED.test(p),
      matching: match,
    });
  };

  const visit = (node: ts.Node, path: string[], lang: Lang | null, match: boolean): void => {
    const into = (child: ts.Node, name?: string, l: Lang | null = null, m = match) =>
      visit(child, name ? [...path, name] : path, l ?? (name ? langOf(name) : null) ?? lang, m);

    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isTypeNode(node)) return;
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;
    if (ts.isRegularExpressionLiteral(node)) return add(node, node.text, path, lang, true);

    const sentence = say(node, src);
    if (sentence.words) return add(node, sentence.text, path, lang, match);

    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      if (ts.isJsxElement(node)) node.openingElement.attributes.properties.forEach((a) => into(a));
      if (node.children.some((c) => ts.isJsxText(c) && c.text.trim())) {
        const inside: ts.Node[] = [];
        const text = node.children
          .map((c) => {
            if (ts.isJsxText(c)) return c.text.replace(/\s+/g, " ");
            if (ts.isJsxExpression(c) && c.expression && !/<[A-Za-z>]/.test(c.getText(src))) {
              const p = say(c.expression, src);
              return p.words ? p.text : hole(c.expression, src);
            }
            inside.push(c);
            return "{...}";
          })
          .join("")
          .trim();
        const first = node.children.find((c) => ts.isJsxText(c) && c.text.trim())!;
        add(first, text, path, lang, match);
        inside.forEach((c) => into(c));
      } else node.children.forEach((c) => into(c));
      return;
    }
    if (ts.isJsxAttribute(node))
      return node.initializer && into(node.initializer, `@${node.name.getText(src)}`);
    if (ts.isConditionalExpression(node)) {
      const yes = choiceLang(node.condition.getText(src));
      into(node.condition);
      into(node.whenTrue, "?yes", yes);
      return into(node.whenFalse, "?no", yes && (yes === "af" ? "en" : "af"));
    }
    if (ts.isBinaryExpression(node) && COMPARES.has(node.operatorToken.kind))
      return ts.forEachChild(node, (c) => into(c, undefined, null, true));
    if (ts.isArrayLiteralExpression(node))
      return node.elements.forEach((e, i) => into(e, `[${idOf(e, src) ?? i}]`));
    if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
      const called = node.expression.getText(src);
      if (called === "require") return;
      into(node.expression);
      const m = match || SEARCH.test(called) || (ts.isNewExpression(node) && /Set$/.test(called));
      const short = /^[\w.]{1,30}$/.test(called) ? called.split(".").pop()! : "";
      node.arguments?.forEach((a, i) =>
        ts.isFunctionLike(a) ? into(a, undefined, null, m) : into(a, `${short}(${i})`, null, m),
      );
      return;
    }
    if (ts.isCaseClause(node)) {
      into(node.expression, undefined, null, true);
      return node.statements.forEach((s) => into(s, `case ${node.expression.getText(src)}`));
    }
    if (ts.isPropertyAssignment(node) || ts.isMethodDeclaration(node)) {
      const name = ts.isStringLiteralLike(node.name) ? node.name.text : node.name.getText(src);
      // A sentence as a name is looked up by its exact words.
      if (ts.isStringLiteralLike(node.name) && name.includes(" "))
        add(node.name, name, [...path, "name"], langOf(name) ?? lang, true);
      if (ts.isPropertyAssignment(node)) return into(node.initializer, name);
      return node.body && into(node.body, name);
    }
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name))
      return node.initializer && into(node.initializer, node.name.text);
    if (ts.isFunctionDeclaration(node) && node.name)
      return node.body && into(node.body, node.name.text);
    if (ts.isElementAccessExpression(node)) return into(node.expression);
    ts.forEachChild(node, (c) => into(c));
  };
  visit(src, [], base, false);
  return out;
}

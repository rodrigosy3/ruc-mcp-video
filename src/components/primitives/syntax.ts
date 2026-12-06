/**
 * Resaltado sintáctico determinístico (regex puras, sin dependencias externas).
 * Colores derivados exclusivamente de la paleta de `tokens.ts`.
 */
import { cad, laser, semantic, withAlpha } from "../../theme/tokens";

export type CodeLanguage = "python" | "csharp" | "typescript" | "json" | "bash" | "plain";

export type TokenKind =
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "function"
  | "decorator"
  | "key"
  | "literal"
  | "punctuation"
  | "text";

export interface SyntaxToken {
  readonly kind: TokenKind;
  readonly text: string;
}

export const TOKEN_COLORS: Record<TokenKind, string> = {
  keyword: semantic.mcp,
  string: withAlpha(semantic.allowed, 0.92),
  number: semantic.warning,
  comment: withAlpha(cad.textSecondary, 0.9),
  function: cad.textPrimary,
  decorator: laser.main,
  key: semantic.mcp,
  literal: semantic.warning,
  punctuation: withAlpha(cad.textSecondary, 0.95),
  text: cad.textPrimary,
};

const KEYWORDS: Record<Exclude<CodeLanguage, "json" | "plain">, readonly string[]> = {
  python: [
    "from", "import", "as", "def", "async", "await", "return", "class", "if", "else", "elif", "for", "in",
    "with", "None", "True", "False", "and", "or", "not", "raise", "try", "except", "lambda",
  ],
  csharp: [
    "var", "new", "public", "private", "static", "class", "async", "await", "return", "using", "namespace",
    "string", "int", "bool", "true", "false", "null", "void", "if", "else",
  ],
  typescript: [
    "import", "from", "export", "const", "let", "async", "await", "return", "function", "new", "true",
    "false", "null", "undefined", "type", "interface",
  ],
  bash: ["npm", "pip", "dotnet", "install", "add", "package"],
};

interface Rule {
  readonly kind: TokenKind;
  readonly re: RegExp;
}

const buildRules = (language: CodeLanguage): Rule[] => {
  if (language === "json") {
    return [
      { kind: "key", re: /"(?:[^"\\]|\\.)*"(?=\s*:)/y },
      { kind: "string", re: /"(?:[^"\\]|\\.)*"/y },
      { kind: "number", re: /-?\d+(?:\.\d+)?/y },
      { kind: "literal", re: /\b(?:true|false|null)\b/y },
      { kind: "punctuation", re: /[{}[\]:,]/y },
      { kind: "text", re: /\s+|[^\s"{}[\]:,]+/y },
    ];
  }
  if (language === "plain") {
    return [{ kind: "text", re: /[\s\S]+/y }];
  }
  const kw = KEYWORDS[language];
  const comment = language === "python" || language === "bash" ? /#.*$/y : /\/\/.*$/y;
  return [
    { kind: "comment", re: comment },
    { kind: "string", re: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/y },
    { kind: "decorator", re: /@[A-Za-z_][\w.]*/y },
    { kind: "number", re: /\b\d+(?:\.\d+)?\b/y },
    { kind: "keyword", re: new RegExp(`\\b(?:${kw.join("|")})\\b`, "y") },
    { kind: "function", re: /[A-Za-z_]\w*(?=\s*\()/y },
    { kind: "punctuation", re: /[()[\]{}.,:;=<>+\-*/]/y },
    { kind: "text", re: /\s+|[A-Za-z_]\w*|./y },
  ];
};

const RULE_CACHE = new Map<CodeLanguage, Rule[]>();

/** Tokeniza una línea de código para un lenguaje dado. */
export const tokenizeLine = (line: string, language: CodeLanguage): SyntaxToken[] => {
  let rules = RULE_CACHE.get(language);
  if (!rules) {
    rules = buildRules(language);
    RULE_CACHE.set(language, rules);
  }
  const tokens: SyntaxToken[] = [];
  let i = 0;
  while (i < line.length) {
    let matched = false;
    for (const rule of rules) {
      rule.re.lastIndex = i;
      const m = rule.re.exec(line);
      if (m && m[0].length > 0) {
        const prev = tokens[tokens.length - 1];
        if (prev && prev.kind === rule.kind && rule.kind === "text") {
          tokens[tokens.length - 1] = { kind: "text", text: prev.text + m[0] };
        } else {
          tokens.push({ kind: rule.kind, text: m[0] });
        }
        i += m[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      tokens.push({ kind: "text", text: line[i] });
      i += 1;
    }
  }
  return tokens;
};

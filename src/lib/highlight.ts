/**
 * Tiny Arduino / C++ syntax highlighter (runs on the server, no library).
 * Colour groups follow the Arduino IDE: types and constants teal, functions orange,
 * control words and #include green, strings and numbers dark teal, comments grey.
 */
export type TokenKind = 'com' | 'str' | 'num' | 'pre' | 'kw' | 'type' | 'fn' | 'const' | 'plain';
export interface Token { k: TokenKind; t: string }

const CONTROL = new Set(['if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue', 'return', 'goto', 'new', 'delete', 'sizeof', 'static', 'const', 'volatile', 'extern', 'class', 'struct', 'enum', 'public', 'private', 'namespace', 'using', 'template', 'typedef', 'auto']);
const TYPES = new Set(['void', 'bool', 'boolean', 'char', 'int', 'long', 'short', 'unsigned', 'signed', 'float', 'double', 'byte', 'word', 'String', 'size_t', 'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t', 'int8_t', 'int16_t', 'int32_t', 'int64_t', 'IPAddress', 'WebServer', 'Preferences', 'WiFiClient']);
const CONSTS = new Set(['HIGH', 'LOW', 'INPUT', 'OUTPUT', 'INPUT_PULLUP', 'true', 'false', 'nullptr', 'NULL', 'LED_BUILTIN', 'HTTP_GET', 'HTTP_POST', 'WIFI_AP', 'WIFI_STA', 'WL_CONNECTED']);
const STRUCTURE = new Set(['setup', 'loop']);

// order matters: comments and strings first so their insides are never coloured
const RE = new RegExp(
  [
    String.raw`(?<com>\/\/[^\n]*|\/\*[\s\S]*?\*\/)`,
    String.raw`(?<raw>R"(?<d>[^(\s]*)\([\s\S]*?\)\k<d>")`,
    String.raw`(?<str>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')`,
    String.raw`(?<pre>#\s*[a-z]+(?:[ \t]*<[^>\n]*>)?)`,
    String.raw`(?<num>\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)[uUlLfF]*\b)`,
    String.raw`(?<id>[A-Za-z_]\w*)`,
  ].join('|'),
  'g',
);

/** Splits code into lines of coloured tokens. */
export function highlight(code: string): Token[][] {
  const out: Token[] = [];
  let last = 0;
  for (const m of code.matchAll(RE)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ k: 'plain', t: code.slice(last, i) });
    const g = m.groups ?? {};
    const t = m[0];
    let k: TokenKind = 'plain';
    if (g.com) k = 'com';
    else if (g.raw || g.str) k = 'str';
    else if (g.pre) k = 'pre';
    else if (g.num) k = 'num';
    else if (g.id) {
      const after = code.slice(i + t.length).match(/^\s*\(/);
      if (CONTROL.has(t)) k = 'kw';
      else if (STRUCTURE.has(t)) k = 'type';
      else if (TYPES.has(t)) k = 'type';
      else if (CONSTS.has(t) || /^[A-Z][A-Z0-9_]{2,}$/.test(t)) k = 'const';
      else if (after) k = 'fn';
    }
    out.push({ k, t });
    last = i + t.length;
  }
  if (last < code.length) out.push({ k: 'plain', t: code.slice(last) });

  // split tokens that contain line breaks (comments, raw strings) into lines
  const lines: Token[][] = [[]];
  for (const tok of out) {
    const parts = tok.t.split('\n');
    parts.forEach((p, j) => {
      if (j > 0) lines.push([]);
      if (p) lines[lines.length - 1].push({ k: tok.k, t: p });
    });
  }
  return lines;
}

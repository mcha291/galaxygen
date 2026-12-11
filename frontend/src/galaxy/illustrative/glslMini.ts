// S118 (D): a very small GLSL interpreter FOR TESTS ONLY (nothing of the viewer imports it): it runs the layer's own
// GLSL text in JavaScript (float64), so a JavaScript twin of a shader formula (flocArcs.ts arcLevelAt) is compared with
// the shader's text itself, not with a copy of it. The subset: float / int / vec2-4 values, the arithmetic operators
// (component-wise, a scalar broadcast), comparisons, && || ! and ?:, swizzles, declarations, = += -= *= /=, if (with
// a statement or a block, and else), return, and the built-ins below. No loops, no matrices, no out parameters.
// `run` stops at a statement whose text starts with `stopAt` and returns the locals there.

type Val = number | number[];
type Fn = (...a: Val[]) => Val;

const SWZ: Record<string, number> = { x: 0, y: 1, z: 2, w: 3, r: 0, g: 1, b: 2, a: 3 };

function zip(a: Val, b: Val, f: (x: number, y: number) => number): Val {
  if (typeof a === "number" && typeof b === "number") return f(a, b);
  if (typeof a === "number") return (b as number[]).map((y) => f(a, y));
  if (typeof b === "number") return a.map((x) => f(x, b));
  if (a.length !== b.length) throw new Error(`glslMini: sizes ${a.length} and ${b.length}`);
  return a.map((x, i) => f(x, b[i]));
}
const map1 = (a: Val, f: (x: number) => number): Val => (typeof a === "number" ? f(a) : a.map(f));
const num = (a: Val): number => {
  if (typeof a !== "number") throw new Error("glslMini: a vector where a scalar is wanted");
  return a;
};
const flat = (args: Val[]): number[] => args.flatMap((a) => (typeof a === "number" ? [a] : a));
const vec = (n: number) => (...args: Val[]): Val => {
  const f = flat(args);
  return f.length === 1 ? new Array(n).fill(f[0]) : f.slice(0, n);
};
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export const GLSL_BUILTINS: Record<string, Fn> = {
  float: (a) => num(a),
  int: (a) => Math.trunc(num(a)),
  vec2: vec(2),
  vec3: vec(3),
  vec4: vec(4),
  floor: (a) => map1(a, Math.floor),
  fract: (a) => map1(a, (x) => x - Math.floor(x)),
  abs: (a) => map1(a, Math.abs),
  sin: (a) => map1(a, Math.sin),
  cos: (a) => map1(a, Math.cos),
  exp: (a) => map1(a, Math.exp),
  log: (a) => map1(a, Math.log),
  sqrt: (a) => map1(a, Math.sqrt),
  max: (a, b) => zip(a, b, Math.max),
  min: (a, b) => zip(a, b, Math.min),
  pow: (a, b) => zip(a, b, Math.pow),
  mix: (a, b, t) => zip(zip(a, t, (x, y) => x * (1 - y)), zip(b, t, (x, y) => x * y), (x, y) => x + y),
  smoothstep: (e0, e1, x) => {
    if (typeof x === "number") return smooth(num(e0), num(e1), x);
    return x.map((v, i) => smooth(typeof e0 === "number" ? e0 : e0[i], typeof e1 === "number" ? e1 : e1[i], v));
  },
  dot: (a, b) => flat([zip(a, b, (x, y) => x * y)]).reduce((s, x) => s + x, 0),
  length: (a) => Math.sqrt(flat([a]).reduce((s, x) => s + x * x, 0)),
};

const TOKEN = /\s*(?:(\d+\.\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?|\d+(?:[eE][-+]?\d+)?)|([A-Za-z_]\w*)|(\+=|-=|\*=|\/=|<=|>=|==|!=|&&|\|\||[-+*/(),;{}.=<>?:!]))/y;

function tokenize(src: string): string[] {
  const text = src.replace(/\/\/[^\n]*/g, "");
  const out: string[] = [];
  TOKEN.lastIndex = 0;
  for (;;) {
    const at = TOKEN.lastIndex;
    if (/^\s*$/.test(text.slice(at))) break;
    const m = TOKEN.exec(text);
    if (!m) throw new Error(`glslMini: cannot read "${text.slice(at, at + 30)}"`);
    out.push(m[1] ?? m[2] ?? m[3]);
  }
  return out;
}

type Env = { vars: Map<string, Val>; parent: Env | null };
const lookup = (e: Env, n: string): Val | undefined => (e.vars.has(n) ? e.vars.get(n) : e.parent ? lookup(e.parent, n) : undefined);
const assign = (e: Env, n: string, v: Val): void => {
  for (let s: Env | null = e; s; s = s.parent) if (s.vars.has(n)) { s.vars.set(n, v); return; }
  throw new Error(`glslMini: ${n} not declared`);
};

class Stop { constructor(public locals: Record<string, Val>) {} }
class Ret { constructor(public value: Val) {} }

const TYPES = new Set(["float", "int", "vec2", "vec3", "vec4", "bool"]);
const PREC: Record<string, number> = { "||": 1, "&&": 2, "==": 3, "!=": 3, "<": 4, ">": 4, "<=": 4, ">=": 4, "+": 5, "-": 5, "*": 6, "/": 6 };

/** The functions of `src` (GLSL global scope), callable with the uniforms `globals` and overrides of any function. */
export class GlslMini {
  private fns = new Map<string, { params: string[]; body: string[] }>();
  constructor(src: string, private globals: Record<string, Val>, private overrides: Record<string, Fn> = {}) {
    const t = tokenize(src);
    for (let i = 0; i + 2 < t.length; i += 1) {
      if (!(TYPES.has(t[i]) && /^[A-Za-z_]\w*$/.test(t[i + 1]) && t[i + 2] === "(")) continue;
      // A definition: type name ( params ) { body }
      let j = i + 3;
      const params: string[] = [];
      while (t[j] !== ")") {
        if (t[j] !== ",") { params.push(t[j + 1]); j += 2; } else j += 1;
      }
      if (t[j + 1] !== "{") continue;
      let depth = 0;
      let k = j + 1;
      for (; k < t.length; k += 1) {
        if (t[k] === "{") depth += 1;
        if (t[k] === "}" && --depth === 0) break;
      }
      this.fns.set(t[i + 1], { params, body: t.slice(j + 2, k) });
      i = k;
    }
  }

  has(name: string): boolean {
    return this.fns.has(name);
  }

  /** Calls `name`; with `stopAt` (the start of a statement's text) the locals at that statement are returned instead. */
  run(name: string, args: Val[], stopAt?: string): { value?: Val; locals?: Record<string, Val> } {
    try {
      return { value: this.call(name, args, stopAt ? tokenize(stopAt) : null) };
    } catch (e) {
      if (e instanceof Stop) return { locals: e.locals };
      throw e;
    }
  }

  private call(name: string, args: Val[], stop: string[] | null): Val {
    if (this.overrides[name]) return this.overrides[name](...args);
    const f = this.fns.get(name);
    if (!f) {
      if (GLSL_BUILTINS[name]) return GLSL_BUILTINS[name](...args);
      throw new Error(`glslMini: no function ${name}`);
    }
    const env: Env = { vars: new Map(f.params.map((p, i) => [p, args[i]])), parent: null };
    try {
      this.block(f.body, 0, f.body.length, env, stop);
    } catch (e) {
      if (e instanceof Ret) return e.value;
      throw e;
    }
    throw new Error(`glslMini: ${name} returned nothing`);
  }

  private block(t: string[], from: number, to: number, env: Env, stop: string[] | null): void {
    let i = from;
    while (i < to) i = this.statement(t, i, env, stop);
  }

  /** One statement from t[i]; returns the index after it. */
  private statement(t: string[], i: number, env: Env, stop: string[] | null): number {
    if (stop && stop.every((s, k) => t[i + k] === s)) {
      const locals: Record<string, Val> = {};
      for (let s: Env | null = env; s; s = s.parent) for (const [k, v] of s.vars) if (!(k in locals)) locals[k] = v;
      throw new Stop(locals);
    }
    if (t[i] === "{") {
      const end = this.match(t, i);
      this.block(t, i + 1, end, { vars: new Map(), parent: env }, stop);
      return end + 1;
    }
    if (t[i] === "if") {
      const close = this.match(t, i + 1);
      const cond = num(this.expr(t.slice(i + 2, close), env));
      let next = this.skip(t, close + 1);
      const hasElse = t[next] === "else";
      if (cond) this.statement(t, close + 1, env, stop);
      if (hasElse) {
        const after = this.skip(t, next + 1);
        if (!cond) this.statement(t, next + 1, env, stop);
        next = after;
      }
      return next;
    }
    const end = t.indexOf(";", i);
    const s = t.slice(i, end);
    if (s[0] === "return") throw new Ret(this.expr(s.slice(1), env));
    if (TYPES.has(s[0])) {
      // Declarations: type a = e (, b = e)*
      let k = 1;
      while (k < s.length) {
        const name = s[k];
        let e = k + 1;
        let depth = 0;
        if (s[e] === "=") {
          e += 1;
          const start = e;
          for (; e < s.length; e += 1) {
            if (s[e] === "(") depth += 1;
            if (s[e] === ")") depth -= 1;
            if (s[e] === "," && depth === 0) break;
          }
          env.vars.set(name, this.expr(s.slice(start, e), env));
        } else env.vars.set(name, 0);
        k = e + 1;
      }
      return end + 1;
    }
    const op = s[1];
    if (["=", "+=", "-=", "*=", "/="].includes(op)) {
      const value = this.expr(s.slice(2), env);
      const old = lookup(env, s[0]) as Val;
      const f = { "=": (_a: number, b: number) => b, "+=": (a: number, b: number) => a + b, "-=": (a: number, b: number) => a - b, "*=": (a: number, b: number) => a * b, "/=": (a: number, b: number) => a / b }[op]!;
      assign(env, s[0], op === "=" ? value : zip(old, value, f));
      return end + 1;
    }
    throw new Error(`glslMini: cannot run "${s.join(" ")}"`);
  }

  /** The end of the statement starting at i (for if / else without running it). */
  private skip(t: string[], i: number): number {
    if (t[i] === "{") return this.match(t, i) + 1;
    if (t[i] === "if") {
      let next = this.skip(t, this.match(t, i + 1) + 1);
      if (t[next] === "else") next = this.skip(t, next + 1);
      return next;
    }
    return t.indexOf(";", i) + 1;
  }

  private match(t: string[], i: number): number {
    const open = t[i];
    const close = open === "(" ? ")" : "}";
    let depth = 0;
    for (let k = i; k < t.length; k += 1) {
      if (t[k] === open) depth += 1;
      if (t[k] === close && --depth === 0) return k;
    }
    throw new Error("glslMini: unbalanced");
  }

  private expr(t: string[], env: Env): Val {
    let pos = 0;
    const peek = () => t[pos];
    const primary = (): Val => {
      const tok = t[pos++];
      let v: Val;
      if (tok === "(") {
        v = ternary();
        pos += 1;
      } else if (tok === "-") v = map1(unary(), (x) => -x);
      else if (tok === "+") v = unary();
      else if (tok === "!") v = num(unary()) ? 0 : 1;
      else if (/^[\d.]/.test(tok)) v = Number(tok);
      else if (peek() === "(") {
        pos += 1;
        const args: Val[] = [];
        while (peek() !== ")") {
          args.push(ternary());
          if (peek() === ",") pos += 1;
        }
        pos += 1;
        v = this.call(tok, args, null);
      } else {
        const g = lookup(env, tok) ?? this.globals[tok];
        if (g === undefined) throw new Error(`glslMini: unknown ${tok}`);
        v = g;
      }
      while (peek() === ".") {
        const sw = t[pos + 1];
        pos += 2;
        const idx = [...sw].map((c) => SWZ[c]);
        const vv = v as number[];
        v = idx.length === 1 ? vv[idx[0]] : idx.map((k) => vv[k]);
      }
      return v;
    };
    const unary = (): Val => primary();
    const binary = (min: number): Val => {
      let left = unary();
      for (;;) {
        const op = peek();
        const p = PREC[op];
        if (p === undefined || p < min) return left;
        pos += 1;
        const right = binary(p + 1);
        left = zip(left, right, (a, b) => {
          switch (op) {
            case "+": return a + b;
            case "-": return a - b;
            case "*": return a * b;
            case "/": return a / b;
            case "<": return a < b ? 1 : 0;
            case ">": return a > b ? 1 : 0;
            case "<=": return a <= b ? 1 : 0;
            case ">=": return a >= b ? 1 : 0;
            case "==": return a === b ? 1 : 0;
            case "!=": return a !== b ? 1 : 0;
            case "&&": return a && b ? 1 : 0;
            default: return a || b ? 1 : 0;
          }
        });
      }
    };
    const ternary = (): Val => {
      const c = binary(1);
      if (peek() !== "?") return c;
      pos += 1;
      const a = ternary();
      pos += 1;
      const b = ternary();
      return num(c) ? a : b;
    };
    const v = ternary();
    if (pos !== t.length) throw new Error(`glslMini: left over "${t.slice(pos).join(" ")}"`);
    return v;
  }
}

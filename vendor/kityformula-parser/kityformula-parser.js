// src/parser.js
var e = {}, t = {};
function n(e, ...t) {
	for (let n of t) for (let [t, r] of Object.entries(n ?? {})) e[t] = r;
}
function r(e, t, r) {
	if (typeof t == "string") e[t] = r;
	else if (typeof t == "object") n(e, t);
	else throw Error("invalid option");
}
var i = {
	use(e) {
		if (!t[e]) throw Error("unknown parser type");
		return this.proxy(t[e]);
	},
	config(t, n) {
		return r(e, t, n), this;
	},
	register(e, n) {
		return t[e.toLowerCase()] = n, this;
	},
	implement(e) {
		let t = e.constructor || function() {};
		function r() {
			o.call(this), t.call(this);
		}
		return r.prototype = Object.create(o.prototype), delete e.constructor, n(r.prototype, e), r;
	},
	proxy(e) {
		return new a(e);
	}
}, a = class {
	constructor(e) {
		this.impl = new e(), this.conf = {};
	}
	config(e, t) {
		r(this.conf, e, t);
	}
	set(e, t) {
		this.impl.set(e, t);
	}
	parse(t) {
		let r = {
			config: {},
			tree: this.impl.parse(t)
		};
		return n(r.config, e, this.conf), r;
	}
	serialization(e, t) {
		return this.impl.serialization(e, t);
	}
	expand(e) {
		this.impl.expand(e);
	}
};
function o() {
	this.conf = {};
}
Object.assign(o.prototype, {
	set(e, t) {
		n(this.conf, e, t);
	},
	parse() {
		throw Error("Abstract function");
	}
});
// src/expression-registry.js
var s = class {
	constructor(e = {}) {
		this.constructors = /* @__PURE__ */ new Map();
		for (let [t, n] of Object.entries(e)) t.endsWith("Expression") && typeof n == "function" && this.register(t, n);
	}
	register(e, t) {
		if (typeof e != "string" || !e.endsWith("Expression") || typeof t != "function") throw TypeError("An expression requires a constructor and a name ending in Expression.");
		if (this.has(e) && this.get(e) !== t) throw Error("Expression already registered: " + e);
		return this.constructors.set(e, t), this;
	}
	has(e) {
		return this.constructors.has(e);
	}
	get(e) {
		return this.constructors.get(e);
	}
}, c = "", l = class {
	constructor(e, t) {
		if (!t) throw TypeError("Assembly requires an explicit renderer or ExpressionRegistry.");
		this.formula = e, this.expressions = t instanceof s ? t : new s(t);
	}
	generateBy({ tree: e }) {
		if (typeof e == "string") throw Error("Unhandled error");
		let t = {}, n = {}, r = {};
		return this.formula.appendExpression(u(e, p(e), t, r, n, this.expressions)), {
			select: n,
			parsedTree: e,
			tree: t,
			mapping: r
		};
	}
	regenerateBy(e) {
		return this.formula.clearExpressions(), this.generateBy(e);
	}
};
function u(e, t, n, r, i, a) {
	let o = t.operand || [], s = [];
	if (n.operand = [], !t.name.includes("text")) {
		for (let [f, p] of o.entries()) if (p === c) {
			var l;
			s.push(f), Object.prototype.hasOwnProperty.call(i, "startOffset") || (i.startOffset = f), i.endOffset = f, (l = t.attr) != null && l.id && (i.groupId = t.attr.id);
		} else if (!p) o[f] = d(a, "empty"), n.operand.push(o[f]);
		else if (typeof p == "string") o[f] = t.name === "brackets" && f < 2 || t.name === "function" && f === 0 ? p : d(a, "text", p), n.operand.push(o[f]);
		else {
			let t = {};
			n.operand.push(t), o[f] = u(e.operand[f], p, t, r, i, a);
		}
		s.length === 2 && --i.endOffset;
		for (let t of s.reverse()) o.splice(t, 1), e.operand.splice(t, 1);
	}
	let p = f(a, t.name);
	if (!p) throw Error(`Expression constructor not found: ${t.name}`);
	let m = Reflect.construct(p, o);
	n.func = m;
	for (let [e, n] of Object.entries(t.callFn ?? {})) m[e] && Reflect.apply(m[e], m, n ?? []);
	return t.attr && (t.attr.id && (r[t.attr.id] = {
		objGroup: m,
		strGroup: e
	}), t.attr["data-root"] && (r.root = {
		objGroup: m,
		strGroup: e
	}), m.setAttr(t.attr)), m;
}
function d(e, t, n) {
	let r = f(e, t);
	if (!r) throw Error(`Expression constructor not found: ${t}`);
	return t === "empty" ? new r() : new r(n);
}
function f(e, t) {
	let n = t.replace(/^[a-z]/i, (e) => e.toUpperCase()).replace(/-([a-z])/gi, (e, t) => t.toUpperCase());
	return e.get(`${n}Expression`);
}
function p(e) {
	return Array.isArray(e) ? Array.from(e, m) : Object.fromEntries(Object.entries(e).map(([e, t]) => [e, m(t)]));
}
function m(e) {
	return e && typeof e == "object" ? p(e) : e;
}
// src/impl/latex/base/rpn.js
function h(e) {
	let t = [], n;
	for (e = g(e); n = e.shift();) n.name === "combination" && n.operand.length === 1 && n.operand[0].name === "brackets" && (n = n.operand[0]), Array.isArray(n) ? t.push(h(n)) : t.push(n);
	return t;
}
function g(e) {
	let t = [], n;
	for (; (n = e.pop()) !== void 0;) if (n && typeof n == "object" && (n.sign === !1 || n.name === "function")) {
		let e = n.handler(n, [], t.reverse());
		t.unshift(e), t.reverse();
	} else t.push(n);
	return t.reverse();
}
// src/impl/latex/handler/combination.js
function _(e) {
	return {
		name: "combination",
		operand: e || []
	};
}
// src/impl/latex/base/tree.js
function v(e) {
	let t, n = [];
	for (let t = 0; t < e.length; t++) Array.isArray(e[t]) && (e[t] = v(e[t]));
	for (; t = e.shift();) typeof t == "object" && t.handler ? n.push(t.handler(t, n, e)) : n.push(t);
	return _(n);
}
// src/impl/latex/base/latex-utils.js
var y = {
	toRPNExpression: h,
	generateTree: v
};
// src/impl/latex/pre/int.js
function b(e) {
	return e.replace(/\\(i+)nt(\b|[^a-zA-Z])/g, (e, t, n) => `\\int ${t.length}${n}`);
}
// src/impl/latex/pre/quot.js
function x(e) {
	return e.replace(/``/g, "“");
}
// src/impl/latex/define/pre.js
var S = {
	int: b,
	quot: x
};
// src/impl/latex/reverse/combination.js
function C(e) {
	return this.attr["data-root"] || this.attr["data-placeholder"] ? e.join("") : `{${e.join("")}}`;
}
// src/impl/latex/reverse/fraction.js
function w(e) {
	return `\\frac ${e[0]} ${e[1]}`;
}
// src/impl/latex/reverse/func.js
function ee(e) {
	let [t, n, r, i] = e, a = [`\\${t}`];
	return r && a.push(`^${r}`), i && a.push(`_${i}`), n && a.push(` ${n}`), a.join("");
}
// src/impl/latex/reverse/integration.js
function te(e) {
	var t;
	let [n, r, i] = e, a = ["\\int "];
	if ((t = this.callFn) != null && t.setType) {
		a = ["\\"];
		let e = this.callFn.setType;
		for (let t = 0; t < e; t++) a.push("i");
		a.push("nt ");
	}
	return r && a.push(`^${r}`), i && a.push(`_${i}`), n && a.push(` ${n}`), a.join("");
}
// src/impl/latex/reverse/subscript.js
function ne(e) {
	return `${e[0]}_${e[1]}`;
}
// src/impl/latex/reverse/superscript.js
function re(e) {
	return `${e[0]}^${e[1]}`;
}
// src/impl/latex/reverse/script.js
function ie(e) {
	return `${e[0]}^${e[1]}_${e[2]}`;
}
// src/impl/latex/reverse/sqrt.js
function ae(e) {
	let t = ["\\sqrt"];
	return e[1] && t.push(`[${e[1]}]`), t.push(` ${e[0]}`), t.join("");
}
// src/impl/latex/reverse/summation.js
function oe(e) {
	let [t, n, r] = e, i = ["\\sum "];
	return n && i.push(`^${n}`), r && i.push(`_${r}`), t && i.push(` ${t}`), i.join("");
}
// src/impl/latex/reverse/brackets.js
function se(e) {
	return (e[0] === "{" || e[0] === "}") && (e[0] = `\\${e[0]}`), (e[1] === "{" || e[1] === "}") && (e[1] = `\\${e[1]}`), [
		"\\left",
		e[0],
		e[2],
		"\\right",
		e[1]
	].join(" ");
}
// src/impl/latex/reverse/mathcal.js
function T(e) {
	return `\\mathcal{${e[0]}}`;
}
// src/impl/latex/reverse/mathfrak.js
function E(e) {
	return `\\mathfrak{${e[0]}}`;
}
// src/impl/latex/reverse/mathbb.js
function D(e) {
	return `\\mathbb{${e[0]}}`;
}
// src/impl/latex/reverse/mathrm.js
function O(e) {
	return `\\mathrm{${e[0]}}`;
}
// src/impl/latex/define/reverse.js
var k = {
	combination: C,
	fraction: w,
	function: ee,
	integration: te,
	subscript: ne,
	superscript: re,
	script: ie,
	radical: ae,
	summation: oe,
	brackets: se,
	mathcal: T,
	mathfrak: E,
	mathbb: D,
	mathrm: O
}, A = {
	"#": 1,
	$: 1,
	"%": 1,
	_: 1,
	"&": 1,
	"{": 1,
	"}": 1,
	"^": 1,
	"~": 1
}, j = /(\\(?:[\w]+)|(?:[^a-z]))\\/gi;
function M(e, t) {
	return N(e, t);
}
function N(e, t) {
	var n;
	let r = [];
	if (typeof e != "object") return P(e) ? `\\${e} ` : e.replace(j, (e, t) => `${t} `);
	e.name === "combination" && e.operand.length === 1 && e.operand[0].name === "combination" && (e = e.operand[0]);
	let i = e.operand, a = i.length;
	for (let e = 0; e < a; e++) {
		let t = i[e];
		r.push(t && N(t));
	}
	return k[((n = e.attr) == null ? void 0 : n._reverse) || e.name].call(e, r, t);
}
function P(e) {
	return !!A[e];
}
// src/impl/latex/handler/script.js
function F(e, t, n) {
	let r = t.pop(), i = n.shift() || null;
	if (!i) throw Error("Missing script");
	if (r ||= "", r.name === e.name || r.name === "script") throw Error("script error");
	return r.name === "subscript" ? (r.name = "script", r.operand[2] = r.operand[1], r.operand[1] = i, r) : r.name === "superscript" ? (r.name = "script", r.operand[2] = i, r) : (e.operand = [r, i], delete e.handler, e);
}
// src/impl/latex/define/type.js
var I = {
	OP: 1,
	FN: 2
};
// src/impl/latex/handler/fraction.js
function L(e, t, n) {
	let r = n.shift(), i = n.shift();
	if (r === void 0 || i === void 0) throw Error("Frac: Syntax Error");
	return r.handler && r.name === "integration" ? (r = r.handler(r, t, [i]), i = n.shift()) : i.handler && i.name === "integration" && (i = i.handler(i, t, [n.shift()])), e.operand = [r, i], delete e.handler, e;
}
// src/impl/latex/handler/sqrt.js
function R(e, t, n) {
	let r = n.shift(), i, a;
	if (r === "[") {
		for (r = []; (i = n.shift()) && i !== "]";) r.push(i);
		r = r.length ? _(r) : null, a = n.shift();
	} else a = r, r = null;
	return e.operand = [a, r], delete e.handler, e;
}
// src/impl/latex/handler/lib/script-extractor.js
var z = { exec(e) {
	var t;
	let n = B(e), r = e.shift();
	if (r != null && (t = r.name) != null && t.includes("script")) throw Error("Script: syntax error!");
	return n.expr = r || null, n;
} };
function B(e) {
	let t = V(e), n = {
		superscript: null,
		subscript: null
	};
	if (!t) return n;
	let r = V(e);
	if (n[t.type] = t.value || null, r) {
		if (r.type === t.type) throw Error("Script: syntax error!");
		n[r.type] = r.value || null;
	}
	return n;
}
function V(e) {
	let t = e.shift();
	return t ? t.name === "subscript" || t.name === "superscript" ? {
		type: t.name,
		value: e.shift()
	} : (e.unshift(t), null) : null;
}
// src/impl/latex/handler/summation.js
function H(e, t, n) {
	var r;
	let i = z.exec(n);
	return ((r = i.expr) == null ? void 0 : r.type) === I.FN && i.expr.handler && i.expr.name === "integration" && (i.expr = i.expr.handler(i.expr, t, [n.shift()])), e.operand = [
		i.expr,
		i.superscript,
		i.subscript
	], delete e.handler, e;
}
// src/impl/latex/handler/integration.js
function U(e, t, n) {
	var r;
	let i = n.shift(), a = z.exec(n);
	return ((r = a.expr) == null ? void 0 : r.type) === I.FN && a.expr.handler && a.expr.name === "integration" && (a.expr = a.expr.handler(a.expr, t, [n.shift()])), e.operand = [
		a.expr,
		a.superscript,
		a.subscript
	], e.callFn = { setType: [i | 0] }, delete e.handler, e;
}
// src/impl/latex/define/brackets.js
var W = {
	".": !0,
	"{": !0,
	"}": !0,
	"[": !0,
	"]": !0,
	"(": !0,
	")": !0,
	"|": !0
};
// src/impl/latex/handler/brackets.js
function G(e, t, n) {
	for (let t of e.params) if (!(t in W)) throw Error("Brackets: invalid params");
	return e.operand = e.params, e.params[2] = n.shift(), delete e.handler, delete e.params, e;
}
// src/impl/latex/handler/mathcal.js
function K(e, t, n) {
	let r = n.shift();
	return typeof r == "object" && r.name === "combination" && (r = r.operand.join("")), e.name = "text", e.attr = { _reverse: "mathcal" }, e.callFn = { setFamily: ["KF AMS CAL"] }, e.operand = [r], delete e.handler, e;
}
// src/impl/latex/handler/mathfrak.js
function ce(e, t, n) {
	let r = n.shift();
	return typeof r == "object" && r.name === "combination" && (r = r.operand.join("")), e.name = "text", e.attr = { _reverse: "mathfrak" }, e.callFn = { setFamily: ["KF AMS FRAK"] }, e.operand = [r], delete e.handler, e;
}
// src/impl/latex/handler/mathbb.js
function le(e, t, n) {
	let r = n.shift();
	return typeof r == "object" && r.name === "combination" && (r = r.operand.join("")), e.name = "text", e.attr = { _reverse: "mathbb" }, e.callFn = { setFamily: ["KF AMS BB"] }, e.operand = [r], delete e.handler, e;
}
// src/impl/latex/handler/mathrm.js
function ue(e, t, n) {
	let r = n.shift();
	return typeof r == "object" && r.name === "combination" && (r = r.operand.join("")), e.name = "text", e.attr = { _reverse: "mathrm" }, e.callFn = { setFamily: ["KF AMS ROMAN"] }, e.operand = [r], delete e.handler, e;
}
// src/impl/latex/define/operator.js
var q = {
	"^": {
		name: "superscript",
		type: I.OP,
		handler: F
	},
	_: {
		name: "subscript",
		type: I.OP,
		handler: F
	},
	frac: {
		name: "fraction",
		type: I.FN,
		sign: !1,
		handler: L
	},
	sqrt: {
		name: "radical",
		type: I.FN,
		sign: !1,
		handler: R
	},
	sum: {
		name: "summation",
		type: I.FN,
		traversal: "rtl",
		handler: H
	},
	int: {
		name: "integration",
		type: I.FN,
		traversal: "rtl",
		handler: U
	},
	brackets: {
		name: "brackets",
		type: I.FN,
		handler: G
	},
	mathcal: {
		name: "mathcal",
		type: I.FN,
		sign: !1,
		handler: K
	},
	mathfrak: {
		name: "mathfrak",
		type: I.FN,
		sign: !1,
		handler: ce
	},
	mathbb: {
		name: "mathbb",
		type: I.FN,
		sign: !1,
		handler: le
	},
	mathrm: {
		name: "mathrm",
		type: I.FN,
		sign: !1,
		handler: ue
	}
}, de = {
	sin: 1,
	cos: 1,
	arccos: 1,
	cosh: 1,
	det: 1,
	inf: 1,
	limsup: 1,
	Pr: 1,
	tan: 1,
	arcsin: 1,
	cot: 1,
	dim: 1,
	ker: 1,
	ln: 1,
	sec: 1,
	tanh: 1,
	arctan: 1,
	coth: 1,
	exp: 1,
	lg: 1,
	log: 1,
	arg: 1,
	csc: 1,
	gcd: 1,
	lim: 1,
	max: 1,
	sinh: 1,
	deg: 1,
	hom: 1,
	liminf: 1,
	min: 1,
	sup: 1
};
// src/impl/latex/handler/func.js
function J(e, t, n) {
	var r;
	let i = z.exec(n);
	return (r = i.expr) != null && r.handler && i.expr.name === "integration" && (i.expr = i.expr.handler(i.expr, t, [n.shift()])), e.operand = [
		e.params,
		i.expr,
		i.superscript,
		i.subscript
	], delete e.params, delete e.handler, e;
}
// src/impl/latex/base/utils.js
var Y = {
	getLatexType(e) {
		return e = e.replace(/^\\/, ""), q[e] ? "operator" : de[e] ? "function" : "text";
	},
	getDefine(e) {
		return { ...q[e.replace("\\", "")] };
	},
	getFuncDefine(e) {
		return {
			name: "function",
			params: e.replace(/^\\/, ""),
			handler: J
		};
	},
	getBracketsDefine(e, t) {
		return {
			params: [e, t],
			...q.brackets
		};
	}
}, X = "￸", Z = "￼", fe = RegExp(`${X}|${Z}`, "g"), Q = new RegExp(X, "g"), $ = new RegExp(Z, "g");
i.register("latex", i.implement({
	parse(e) {
		let t = this.split(this.format(e));
		return t = this.parseToGroup(t), t = this.parseToStruct(t), this.generateTree(t);
	},
	serialization(e, t) {
		return M(e, t);
	},
	expand({ parse: e, pre: t, reverse: n }) {
		for (let [t, n] of Object.entries(e ?? {})) q[t.replace(/\\/g, "")] = n;
		for (let [e, t] of Object.entries(n ?? {})) k[e.replace(/\\/g, "")] = t;
		for (let [e, n] of Object.entries(t ?? {})) S[e.replace(/\\/g, "")] = n;
	},
	format(e) {
		e = ge(e), e = e.replace(fe, "").replace(/\\{/gi, X).replace(/\\}/gi, Z);
		for (let t of Object.keys(S)) e = S[t](e);
		return e;
	},
	split(e) {
		let t = [];
		for (let [n] of e.trim().matchAll(/(?:\\[^a-z]\s*)|(?:\\[a-z]+\s*)|(?:[{}]\s*)|(?:[^\\{}]\s*)/gi)) {
			let e = n.trim();
			e && t.push(e);
		}
		return t;
	},
	generateTree(e) {
		let t = [], n;
		for (; n = e.shift();) Array.isArray(n) ? t.push(this.generateTree(n)) : t.push(n);
		return t = y.toRPNExpression(t), y.generateTree(t);
	},
	parseToGroup(e) {
		let t = [], n = [t], r = 0, i = 0;
		for (let a = 0; a < e.length; a++) switch (e[a]) {
			case "{":
				r++, n.push(t), t.push([]), t = t[t.length - 1];
				break;
			case "}":
				r--, t = n.pop();
				break;
			case "\\left":
				i++, n.push(t), t.push([[]]), t = t[t.length - 1][0], t.type = "brackets", a++, t.leftBrackets = e[a].replace(Q, "{").replace($, "}");
				break;
			case "\\right":
				i--, a++, t.rightBrackets = e[a].replace(Q, "{").replace($, "}"), t = n.pop();
				break;
			default: t.push(e[a].replace(Q, "\\{").replace($, "\\}"));
		}
		if (r !== 0) throw Error("Group Error!");
		if (i !== 0) throw Error("Brackets Error!");
		return n[0];
	},
	parseToStruct(e) {
		let t = [];
		for (let n of e) Array.isArray(n) ? (n.type === "brackets" && t.push(Y.getBracketsDefine(n.leftBrackets, n.rightBrackets)), t.push(this.parseToStruct(n))) : t.push(pe(n));
		return t;
	}
}));
function pe(e) {
	if (he(e)) return e.substring(1);
	switch (Y.getLatexType(e)) {
		case "operator": return Y.getDefine(e);
		case "function": return Y.getFuncDefine(e);
		default: return me(e);
	}
}
function me(e) {
	return e.startsWith("\\") ? `${e}\\` : e;
}
function he(e) {
	return e.startsWith("\\") ? !!A[e.substring(1)] : !1;
}
function ge(e) {
	return e.replace(/\\\s+/, "").replace(/\s*([^a-z0-9\s])\s*/gi, (e, t) => t);
}
export { l as Assembly, s as ExpressionRegistry, i as Parser, o as ParserInterface };

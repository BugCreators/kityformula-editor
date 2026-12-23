import e from "kity/formula";
// src/kity.js
var t = e;
// src/create-class.js
function n(e, n) {
	let { constructor: r, ...i } = n, a = t.createClass(e, i);
	return Object.prototype.hasOwnProperty.call(n, "constructor") && (Object.assign(r, {
		__KityClassName: e,
		__KityBaseClass: a.__KityBaseClass,
		__KityMethodName: "constructor",
		__KityMethodClass: a
	}), a.__KityConstructor = r), a;
}
// src/def/gtype.js
var r = {
	UNKNOWN: -1,
	EXP: 0,
	COMPOUND_EXP: 1,
	OP: 2
}, i = {
	zoom: .66,
	font: {
		meanline: 19,
		baseline: 40,
		baseHeight: 50,
		list: [
			{
				meta: {
					fontFamily: "KF AMS MAIN",
					src: "KF_AMS_MAIN.woff"
				},
				map: {
					Alpha: "Α",
					Beta: "Β",
					Gamma: "Γ",
					Delta: "Δ",
					Epsilon: "Ε",
					Zeta: "Ζ",
					Eta: "Η",
					Theta: "Θ",
					Iota: "Ι",
					Kappa: "Κ",
					Lambda: "Λ",
					Mu: "Μ",
					Nu: "Ν",
					Xi: "Ξ",
					Omicron: "Ο",
					Pi: "Π",
					Rho: "Ρ",
					Sigma: "Σ",
					Tau: "Τ",
					Upsilon: "Υ",
					Phi: "Φ",
					Chi: "Χ",
					Psi: "Ψ",
					Omega: "Ω",
					alpha: "α",
					beta: "β",
					gamma: "γ",
					delta: "δ",
					epsilon: "ε",
					zeta: "ζ",
					eta: "η",
					theta: "θ",
					iota: "ι",
					kappa: "κ",
					lambda: "λ",
					mu: "μ",
					nu: "ν",
					xi: "ξ",
					omicron: "ο",
					pi: "π",
					rho: "ρ",
					sigma: "σ",
					tau: "τ",
					upsilon: "υ",
					phi: "φ",
					varkappa: "ϰ",
					chi: "χ",
					psi: "ψ",
					omega: "ω",
					digamma: "Ϝ",
					varepsilon: "ϵ",
					varrho: "ϱ",
					varphi: "ϕ",
					vartheta: "ϑ",
					varpi: "ϖ",
					varsigma: "Ϲ",
					aleph: "ℵ",
					beth: "ℶ",
					daleth: "ℸ",
					gimel: "ℷ",
					eth: "ð",
					hbar: "ℎ",
					hslash: "ℏ",
					mho: "℧",
					partial: "∂",
					wp: "℘",
					Game: "⅁",
					Bbbk: "⅌",
					Finv: "Ⅎ",
					Im: "ℑ",
					Re: "ℜ",
					complement: "∁",
					ell: "ℓ",
					circledS: "Ⓢ",
					imath: "ı",
					jmath: "ȷ",
					doublecap: "⋒",
					Cap: "⋒",
					doublecup: "⋓",
					Cup: "⋓",
					ast: "*",
					divideontimes: "⋇",
					rightthreetimes: "⋌",
					leftthreetimes: "⋋",
					cdot: "·",
					odot: "⊙",
					dotplus: "∔",
					rtimes: "⋊",
					ltimes: "⋉",
					centerdot: "▪",
					doublebarwedge: "⌭",
					setminus: "⒁",
					amalg: "∐",
					circ: "◦",
					bigcirc: "◯",
					gtrdot: "⋗",
					lessdot: "⋖",
					smallsetminus: "⒅",
					circledast: "⊛",
					circledcirc: "⊚",
					sqcap: "⊓",
					sqcup: "⊔",
					barwedge: "⊼",
					circleddash: "⊝",
					star: "⋆",
					bigtriangledown: "▽",
					bigtriangleup: "△",
					cup: "∪",
					cap: "∩",
					times: "×",
					mp: "∓",
					pm: "±",
					triangleleft: "⊲",
					triangleright: "⊳",
					boxdot: "⊡",
					curlyvee: "⋏",
					curlywedge: "⋎",
					boxminus: "⊟",
					boxtimes: "⊠",
					ominus: "⊖",
					oplus: "⊕",
					oslash: "⊘",
					otimes: "⊗",
					uplus: "⊎",
					boxplus: "⊞",
					dagger: "†",
					ddagger: "‡",
					vee: "∨",
					lor: "∨",
					veebar: "⊻",
					bullet: "•",
					diamond: "⋄",
					wedge: "∧",
					land: "∧",
					div: "÷",
					wr: "≀",
					geqq: "≧",
					lll: "⋘",
					llless: "⋘",
					ggg: "⋙",
					gggtr: "⋙",
					preccurlyeq: "≼",
					geqslant: "⩾",
					lnapprox: "⪉",
					preceq: "⪯",
					gg: "≫",
					lneq: "⪇",
					precnapprox: "⪹",
					approx: "≈",
					lneqq: "≨",
					precneqq: "⪵",
					approxeq: "≊",
					gnapprox: "⪊",
					lnsim: "⋦",
					precnsim: "⋨",
					asymp: "≍",
					gneq: "⪈",
					lvertneqq: "⌮",
					precsim: "≾",
					backsim: "∽",
					gneqq: "≩",
					ncong: "≇",
					risingdotseq: "≓",
					backsimeq: "⋍",
					gnsim: "⋧",
					sim: "∼",
					simeq: "≃",
					bumpeq: "≏",
					gtrapprox: "⪆",
					ngeq: "≱",
					Bumpeq: "≎",
					gtreqless: "⋛",
					ngeqq: "⌱",
					succ: "≻",
					circeq: "≗",
					gtreqqless: "⪌",
					ngeqslant: "⌳",
					succapprox: "⪸",
					cong: "≅",
					gtrless: "≷",
					ngtr: "≯",
					succcurlyeq: "≽",
					curlyeqprec: "⋞",
					gtrsim: "≳",
					nleq: "≰",
					succeq: "⪰",
					curlyeqsucc: "⋟",
					gvertneqq: "⌯",
					neq: "≠",
					ne: "≠",
					nequiv: "≢",
					nleqq: "⌰",
					succnapprox: "⪺",
					doteq: "≐",
					leq: "≤",
					le: "≤",
					nleqslant: "⌲",
					succneqq: "⪶",
					doteqdot: "≑",
					Doteq: "≑",
					leqq: "≦",
					nless: "≮",
					succnsim: "⋩",
					leqslant: "⩽",
					nprec: "⊀",
					succsim: "≿",
					eqsim: "≂",
					lessapprox: "⪅",
					npreceq: "⋠",
					eqslantgtr: "⪖",
					lesseqgtr: "⋚",
					nsim: "≁",
					eqslantless: "⪕",
					lesseqqgtr: "⪋",
					nsucc: "⊁",
					triangleq: "≜",
					eqcirc: "≖",
					equiv: "≡",
					lessgtr: "≶",
					nsucceq: "⋡",
					fallingdotseq: "≒",
					lesssim: "≲",
					prec: "≺",
					geq: "≥",
					ge: "≥",
					ll: "≪",
					precapprox: "⪷",
					uparrow: "↑",
					downarrow: "↓",
					updownarrow: "↕",
					Uparrow: "⇑",
					Downarrow: "⇓",
					Updownarrow: "⇕",
					circlearrowleft: "↺",
					circlearrowright: "↻",
					curvearrowleft: "↶",
					curvearrowright: "↷",
					downdownarrows: "⇊",
					downharpoonleft: "⇃",
					downharpoonright: "⇂",
					leftarrow: "←",
					gets: "←",
					Leftarrow: "⇐",
					leftarrowtail: "↢",
					leftharpoondown: "↽",
					leftharpoonup: "↼",
					leftleftarrows: "⇇",
					leftrightarrow: "↔",
					Leftrightarrow: "⇔",
					leftrightarrows: "⇄",
					leftrightharpoons: "⇋",
					leftrightsquigarrow: "↭",
					Lleftarrow: "⇚",
					looparrowleft: "↫",
					looparrowright: "↬",
					multimap: "⊸",
					nLeftarrow: "⇍",
					nRightarrow: "⇏",
					nLeftrightarrow: "⇎",
					nearrow: "↗",
					nleftarrow: "↚",
					nleftrightarrow: "↮",
					nrightarrow: "↛",
					nwarrow: "↖",
					rightarrow: "→",
					to: "→",
					Rightarrow: "⇒",
					rightarrowtail: "↣",
					rightharpoondown: "⇁",
					rightharpoonup: "⇀",
					rightleftarrows: "⇆",
					rightleftharpoons: "⇌",
					rightrightarrows: "⇉",
					rightsquigarrow: "⇝",
					Rrightarrow: "⇛",
					searrow: "↘",
					swarrow: "↙",
					twoheadleftarrow: "↞",
					twoheadrightarrow: "↠",
					upharpoonleft: "↿",
					upharpoonright: "↾",
					restriction: "↾",
					upuparrows: "⇈",
					Lsh: "↰",
					Rsh: "↱",
					longleftarrow: "⟵",
					longrightarrow: "⟶",
					Longleftarrow: "⟸",
					Longrightarrow: "⟹",
					implies: "⟹",
					longleftrightarrow: "⟷",
					Longleftrightarrow: "⟺",
					backepsilon: "∍",
					because: "∵",
					therefore: "∴",
					between: "≬",
					blacktriangleleft: "◀",
					blacktriangleright: "▸",
					dashv: "⊣",
					bowtie: "⋈",
					frown: "⌢",
					in: "∈",
					notin: "∉",
					mid: "∣",
					parallel: "∥",
					models: "⊨",
					ni: "∋",
					owns: "∋",
					nmid: "∤",
					nparallel: "∦",
					nshortmid: "⏒",
					nshortparallel: "⏓",
					nsubseteq: "⊈",
					nsubseteqq: "⫇",
					nsupseteq: "⊉",
					nsupseteqq: "⫈",
					ntriangleleft: "⋪",
					ntrianglelefteq: "⋬",
					ntriangleright: "⋫",
					ntrianglerighteq: "⋭",
					nvdash: "⊬",
					nVdash: "⊮",
					nvDash: "⊭",
					nVDash: "⊯",
					perp: "⊥",
					pitchfork: "⋔",
					propto: "∝",
					shortmid: "⏐",
					shortparallel: "⏑",
					smile: "⌣",
					sqsubset: "⊏",
					sqsubseteq: "⊑",
					sqsupset: "⊐",
					sqsupseteq: "⊒",
					subset: "⊂",
					Subset: "⋐",
					subseteq: "⊆",
					subseteqq: "⫅",
					subsetneq: "⊊",
					subsetneqq: "⫋",
					supset: "⊃",
					Supset: "⋑",
					supseteq: "⊇",
					supseteqq: "⫆",
					supsetneq: "⊋",
					supsetneqq: "⫌",
					trianglelefteq: "⊴",
					trianglerighteq: "⊵",
					varpropto: "⫉",
					varsubsetneq: "⏔",
					varsubsetneqq: "⏖",
					varsupsetneq: "⏕",
					varsupsetneqq: "⏗",
					vdash: "⊢",
					Vdash: "⊩",
					vDash: "⊨",
					Vvdash: "⊪",
					vert: "|",
					Vert: "ǁ",
					"|": "ǁ",
					"{": "{",
					"}": "}",
					backslash: "\\",
					langle: "〈",
					rangle: "〉",
					lceil: "⌈",
					rceil: "⌉",
					lbrace: "{",
					rbrace: "}",
					lfloor: "⌊",
					rfloor: "⌋",
					cdots: "⋯",
					ddots: "⋰",
					vdots: "⋮",
					dots: "…",
					ldots: "…",
					"#": "#",
					bot: "⊥",
					angle: "∠",
					backprime: "‵",
					bigstar: "★",
					blacklozenge: "◆",
					blacksquare: "■",
					blacktriangle: "▲",
					blacktriangledown: "▼",
					clubsuit: "♣",
					diagdown: "⒁",
					diagup: "⒂",
					diamondsuit: "♢",
					emptyset: "ø",
					exists: "∃",
					flat: "♭",
					forall: "∀",
					heartsuit: "♡",
					infty: "∞",
					lozenge: "◇",
					measuredangle: "∡",
					nabla: "∇",
					natural: "♮",
					neg: "¬",
					lnot: "¬",
					nexists: "∄",
					prime: "′",
					sharp: "♯",
					spadesuit: "♠",
					sphericalangle: "∢",
					surd: "√",
					top: "⊤",
					varnothing: "∅",
					triangle: "△",
					triangledown: "▽"
				}
			},
			{ meta: {
				fontFamily: "KF AMS CAL",
				src: "KF_AMS_CAL.woff"
			} },
			{ meta: {
				fontFamily: "KF AMS FRAK",
				src: "KF_AMS_FRAK.woff"
			} },
			{ meta: {
				fontFamily: "KF AMS BB",
				src: "KF_AMS_BB.woff"
			} },
			{ meta: {
				fontFamily: "KF AMS ROMAN",
				src: "KF_AMS_ROMAN.woff"
			} }
		]
	},
	resource: { path: "resource/" },
	func: { "ud-script": { lim: !0 } }
}, a = {}, o = i.font.list;
for (let e of Object.values(o)) a[e.meta.fontFamily] = e;
var s = {
	setFontSources(e) {
		for (let t of Object.values(a)) {
			let n = e[t.meta.src];
			n && (t.meta.src = n);
		}
	},
	getFontList() {
		return a;
	},
	getCharacterValue(e, t) {
		return a[t] && a[t].map[e] || null;
	}
}, c = /* @__PURE__ */ "0 1 2 3 4 5 6 7 8 9 A B C D E F G H I J K L M N O P Q R S T U V W X Y Z a b c d e f g h i j k l m n o p q r s t u v w x y z &#x237; &#x131; &#x3b1; &#x3b2; &#x3b3; &#x3b4; &#x3b5; &#x3b6; &#x3b7; &#x3b8; &#x3b9; &#x3ba; &#x3bb; &#x3bc; &#x3bd; &#x3be; &#x3bf; &#x3c0; &#x3c1; &#x3c2; &#x3c3; &#x3c4; &#x3c5; &#x3c6; &#x3c7; &#x3c8; &#x3c9; &#x3d1; &#x3d5; &#x3d6; &#x3de; &#x3dc; &#x3f5; &#x3f1; &#x3f9; &#x211c; &#x2135; &#x2111; &#x2127; &#x2136; &#x2137; &#x2138; &#xf0; &#x210f; &#x2141; &#x210e; &#x2202; &#x2118; &#x214c; &#x2132; &#x2201; &#x2113; &#x24c8; ( ) &#x393; &#x394; &#x395; &#x396; &#x397; &#x398; &#x399; &#x39a; &#x39b; &#x39c; &#x39d; &#x39e; &#x39f; &#x3a0; &#x3a1; &#x3a3; &#x3a4; &#x3a5; &#x3a6; &#x3a7; &#x3a8; &#x3a9; &#x391; &#x392; # ! $ % &#x26; &#x2220; &#x2032; &#x2035; &#x2605; &#x25c6; &#x25a0; &#x25b2; &#x25bc; &#x22a4; &#x22a5; &#x2663; &#x2660; &#x2662; &#x2661; &#x2203; &#x2204; &#x266d; &#x266e; &#x266f; &#x2200; &#x221e; &#x2221; &#x2207; &#xac; &#x2222; &#x221a; &#x25b3; &#x25bd; &#x2205; &#xf8; &#x25c7; &#x25c0; &#x25b8; [ ] { } &#x3008; &#x3009; &#x3f0; , . / : ; ? \\ &#x22ee; &#x22ef; &#x22f0; &#x2026; @ &#x22; ' | ^ ` &#x201c; _ * + - &#x2210; &#x22bc; &#x22bb; &#x25ef; &#x22a1; &#x229f; &#x229e; &#x22a0; &#x2022; &#x2229; &#x222a; &#x22d2; &#x22d3; &#x22d0; &#x22d1; &#xb7; &#x25aa; &#x25e6; &#x229b; &#x229a; &#x2296; &#x2299; &#x229d; &#x2295; &#x2297; &#x2298; &#xb1; &#x2213; &#x22cf; &#x22ce; &#x2020; &#x2021; &#x22c4; &#xf7; &#x22c7; &#x2214; &#x232d; &#x22d7; &#x22d6; &#x22c9; &#x22ca; &#x22cb; &#x22cc; &#x2293; &#x2294; &#x2291; &#x2292; &#x228f; &#x2290; &#x22c6; &#xd7; &#x22b3; &#x22b2; &#x22b5; &#x22b4; &#x228e; &#x2228; &#x2227; &#x2240; &#x3c; = &#x3e; &#x2248; &#x2247; &#x224d; &#x2252; &#x2253; &#x224a; &#x223d; &#x2241; &#x2242; &#x2243; &#x22cd; &#x224f; &#x224e; &#x2257; &#x2245; &#x22de; &#x22df; &#x2250; &#x2251; &#x2256; &#x2a96; &#x2a95; &#x2261; &#x2265; &#x2264; &#x2266; &#x2267; &#x2a7e; &#x2a7d; &#x226b; &#x226a; &#x2268; &#x2269; &#x22d8; &#x22d9; &#x2a87; &#x2a88; &#x2a89; &#x2a8a; &#x22e7; &#x22e6; &#x2a86; &#x2a85; &#x22db; &#x22da; &#x2a8b; &#x2a8c; &#x2277; &#x2276; &#x2273; &#x2272; &#x232e; &#x232f; &#x226f; &#x2271; &#x2270; &#x226e; &#x2331; &#x2330; &#x2332; &#x2333; &#x226c; &#x2280; &#x2281; &#x22e0; &#x22e1; &#x227a; &#x227b; &#x227c; &#x227d; &#x227e; &#x227f; &#x2282; &#x2283; &#x2288; &#x2289; &#x2286; &#x2287; &#x228a; &#x228b; &#x2ab7; &#x2ab8; &#x2aaf; &#x2ab0; &#x2ab9; &#x2aba; &#x2ab5; &#x2ab6; &#x22e8; &#x22e9; &#x223c; &#x225c; &#x21b6; &#x21b7; &#x21ba; &#x21bb; &#x21be; &#x21bf; &#x21c2; &#x21c3; &#x21c4; &#x21c6; &#x21c8; &#x21ca; &#x21cb; &#x21cc; &#x21cd; &#x21ce; &#x21cf; &#x21d0; &#x21d1; &#x21d2; &#x21d3; &#x21d4; &#x21d5; &#x21da; &#x21db; &#x21dd; &#x21ab; &#x21ac; &#x21ad; &#x21ae; &#x2190; &#x2191; &#x2192; &#x2193; &#x2194; &#x2195; &#x2196; &#x2197; &#x2198; &#x2199; &#x219e; &#x21a0; &#x21a2; &#x21a3; &#x21b0; &#x21b1; &#x22a2; &#x22a3; &#x22a8; &#x22a9; &#x22aa; &#x22ad; &#x22af; &#x22b8; &#x22ba; &#x22d4; &#x22ea; &#x22eb; &#x22ec; &#x22ed; &#x2308; &#x2309; &#x230a; &#x230b; &#x2acb; &#x2acc; &#x2ac5; &#x2ac6; &#x2208; &#x220b; &#x221d; &#x2224; &#x2226; &#x2234; &#x2235; &#x220d; &#x22c8; &#x2322; &#x2323; &#x2223; &#x2225; &#x23d0; &#x23d1; &#x23d2; &#x23d3; &#x2ac7; &#x2ac8; &#x22ae; &#x22ac; &#x2ac9; &#x23d4; &#x23d5; &#x23d6; &#x23d7; &#x21c7; &#x21c9; &#x21bc; &#x21bd; &#x21c0; &#x21c1; &#x219a; &#x219b; &#x27f5; &#x27f6; &#x27f7; &#x27f9; &#x27f8; &#x27fa; &#x2262; &#x2260; &#x2209;".split(" "), l = [
	"<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\">",
	"<text id=\"abcd\" font-family=\"KF AMS MAIN\" font-size=\"50\" x=\"0\" y=\"0\">x</text>",
	"</svg>"
], u = i.font, d = n("FontInstaller", {
	constructor(e, t = "resource/") {
		this.doc = e, this.resource = t;
	},
	async mount(e) {
		let t = [];
		try {
			await Promise.allSettled(Object.values(s.getFontList()).map((e) => {
				let n = e.meta.src, r = n.includes("/") ? new URL(n, this.doc.baseURI).href : new URL(n, new URL(this.resource, this.doc.baseURI)).href;
				e.meta.src = r;
				let i = this.doc.createElement("style");
				return i.textContent = `@font-face { font-family: ${JSON.stringify(e.meta.fontFamily)}; src: url(${JSON.stringify(r)}) format("woff"); }`, this.doc.head.appendChild(i), t.push(i), this.doc.fonts.load(`50px ${JSON.stringify(e.meta.fontFamily)}`, c.join(""));
			})), f(this.doc), e == null || e();
		} catch (e) {
			throw t.forEach((e) => e.remove()), e;
		}
	}
});
function f(e) {
	let t = e.createElement("div");
	t.style.cssText = "position: absolute; top: 0; left: -100000px;", t.innerHTML = l.join(""), e.body.appendChild(t);
	let n = t.getElementsByTagName("text")[0].getBBox();
	u.spaceHeight = n.height, u.topSpace = -n.y - u.baseline, u.bottomSpace = u.spaceHeight - u.topSpace - u.baseHeight, u.offset = u.baseline + u.topSpace, u.baselinePosition = (u.topSpace + u.baseline) / u.spaceHeight, u.meanlinePosition = (u.topSpace + u.meanline) / u.spaceHeight, u.ascenderPosition = u.topSpace / u.spaceHeight, u.descenderPosition = (u.topSpace + u.baseHeight) / u.spaceHeight, e.body.removeChild(t);
}
// src/base/output.js
var p = n("Output", {
	constructor(e) {
		this.formula = e;
	},
	toJPG(e) {
		m(this.formula, "image/jpeg", e);
	},
	toPNG(e) {
		m(this.formula, "image/png", e);
	}
});
function m(e, t, n) {
	let r = e.container.getRenderBox();
	return ne(e.node.ownerDocument, {
		width: r.width,
		height: r.height,
		content: ee(e.node)
	}, t, n);
}
function ee(e) {
	let t = e.ownerDocument.createElement("div"), n = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${e.getAttribute("width")}" height="${e.getAttribute("height")}">`;
	return t.appendChild(e.cloneNode(!0)), t.innerHTML.replace(/<svg[^>]+?>/i, n).replace(/&nbsp;/g, "");
}
function te(e, t, n, r) {
	let i = e.createElement("canvas"), a = i.getContext("2d");
	return i.width = t, i.height = n, r !== "image/png" && (a.fillStyle = "white", a.fillRect(0, 0, i.width, i.height)), i;
}
function ne(e, t, n, r) {
	let i = te(e, t.width, t.height, n);
	i.style.cssText = "position: absolute; top: 0; left: 100000px; z-index: -1;", window.setTimeout(async () => {
		e.body.appendChild(i);
		try {
			let { default: e } = await import("./canvg-C5CHy_fh.js");
			e(i, t.content);
		} finally {
			i.remove();
		}
		r(i.toDataURL(n));
	}, 0);
}
// src/fpaper.js
var h = n("FPaper", {
	base: t.Paper,
	constructor(e) {
		t.Paper.__KityConstructor.call(this, e), this.doc = e.ownerDocument, this.container = new t.Group(), this.container.setAttr("data-type", "kf-container"), this.background = new t.Group(), this.background.setAttr("data-type", "kf-bg"), this.baseZoom = 1, this.zoom = 1, t.Paper.prototype.addShape.call(this, this.background), t.Paper.prototype.addShape.call(this, this.container);
	},
	getZoom() {
		return this.zoom;
	},
	getBaseZoom() {
		return this.baseZoom;
	},
	addShape(e, t) {
		return this.container.addShape(e, t);
	},
	getBackground() {
		return this.background;
	},
	removeShape(e) {
		return this.container.removeShape(e);
	},
	clear() {
		return this.container.clear();
	}
}), g = {
	fontsize: 50,
	autoresize: !0,
	padding: [0]
}, re = 10, ie = n("ExpressionWrap", {
	constructor(e, n) {
		this.wrap = new t.Group(), this.bg = new t.Rect(0, 0, 0, 0).fill("transparent"), this.exp = e, this.config = n, this.wrap.setAttr("data-type", "kf-exp-wrap"), this.bg.setAttr("data-type", "kf-exp-wrap-bg"), this.wrap.addShape(this.bg), this.wrap.addShape(this.exp);
	},
	getWrapShape() {
		return this.wrap;
	},
	getExpression() {
		return this.exp;
	},
	getBackground() {
		return this.bg;
	},
	resize() {
		let e = this.config.padding, t = this.exp.getFixRenderBox();
		e.length === 1 && (e[1] = e[0]), this.bg.setSize(e[1] * 2 + t.width, e[0] * 2 + t.height), this.exp.translate(e[1], e[0]);
	}
}), _ = n("Formula", {
	base: h,
	constructor(e, n) {
		h.__KityConstructor.call(this, e), this.expressions = [], this.fontInstaller = new d(this), this.config = t.Utils.extend({}, g, n), this.initEnvironment(), this.initInnerFont();
	},
	getContentContainer() {
		return this.container;
	},
	initEnvironment() {
		this.zoom = this.config.fontsize / 50, "width" in this.config && this.setWidth(this.config.width), "height" in this.config && this.setHeight(this.config.height), this.node.setAttribute("font-size", g.fontsize);
	},
	initInnerFont() {
		for (let { meta: e } of Object.values(s.getFontList())) {
			let t = this.doc.createElement("style");
			t.setAttribute("type", "text/css"), t.textContent = `@font-face{font-family: "${e.fontFamily}";font-style: normal;src: url("${e.src}") format("woff");}`, this.resourceNode.appendChild(t);
		}
	},
	insertExpression(e, t) {
		let n = this.wrap(e);
		this.container.clearTransform(), this.expressions.splice(t, 0, n.getWrapShape()), this.addShape(n.getWrapShape()), v.call(this, n.getExpression()), n.resize(), ae.call(this), this.resetZoom(), this.config.autoresize && this.resize();
	},
	appendExpression(e) {
		this.insertExpression(e, this.expressions.length);
	},
	resize() {
		let e = this.container.getRenderBox("paper");
		this.node.setAttribute("width", e.width), this.node.setAttribute("height", e.height);
	},
	resetZoom() {
		let e = this.zoom / this.getBaseZoom();
		e !== 0 && this.container.scale(e);
	},
	wrap(e) {
		return new ie(e, this.config);
	},
	clear() {
		h.prototype.clear.call(this), this.expressions = [];
	},
	clearExpressions() {
		t.Utils.each(this.expressions, (e) => {
			e.remove();
		}), this.expressions = [];
	},
	toJPG(e) {
		new p(this).toJPG(e);
	},
	toPNG(e) {
		new p(this).toPNG(e);
	}
});
t.Utils.extend(_, { registerFont(e) {
	s.registerFont(e);
} });
function ae() {
	let e = 0;
	return t.Utils.each(this.expressions, (n) => {
		if (!n) return;
		n.setMatrix(new t.Matrix(1, 0, 0, 1, 0, 0));
		let r = n.getFixRenderBox();
		n.translate(0 - r.x, e), e += r.height + re;
	}), this;
}
function v(e) {
	if (e) {
		if (e.getType() === r.EXP) for (let t = 0, n = e.getChildren().length; t < n; t++) v(e.getChild(t));
		else if (e.getType() === r.COMPOUND_EXP) {
			for (let t = 0, n = e.getOperands().length; t < n; t++) v(e.getOperand(t));
			v(e.getOperator());
		}
		e.addedCall && e.addedCall();
	}
}
// src/resource-loader.js
function oe(e, t, n) {
	let r;
	return { ready(i, a = {}) {
		if (!r) {
			let i = new URL(a.path ?? "resource/", n()).href;
			r = Promise.resolve().then(() => e(i)).then(() => t).catch((e) => {
				throw r = void 0, e;
			});
		}
		return r.then((e) => (i == null || i(e), e));
	} };
}
// src/resource-manager.js
var se = oe((e) => new d(document, e).mount(), _, () => document.baseURI), y = { ready(e, t) {
	return se.ready(e, {
		...i.resource,
		...t
	});
} }, b = n("SignGroup", {
	base: t.Group,
	constructor() {
		t.Group.__KityConstructor.call(this), this.box = new t.Rect(0, 0, 0, 0), this.type = r.UNKNOWN, this.addShape(this.box), this.zoom = 1;
	},
	setZoom(e) {
		this.zoom = e;
	},
	getZoom() {
		return this.zoom;
	},
	setBoxSize(e, t) {
		return this.box.setSize(e, t);
	},
	setBoxWidth(e) {
		return this.box.setWidth(e);
	},
	setBoxHeight(e) {
		return this.box.setHeight(e);
	},
	getType() {
		return this.type;
	},
	getBaseHeight() {
		return this.getHeight();
	},
	getBaseWidth() {
		return this.getWidth();
	},
	addedCall() {}
}), x = n("Operator", {
	base: b,
	constructor(e) {
		b.__KityConstructor.call(this), this.type = r.OP, this.parentExpression = null, this.operatorName = e, this.operatorShape = new t.Group(), this.addShape(this.operatorShape);
	},
	applyOperand() {
		throw Error("applyOperand is abstract");
	},
	setParentExpression(e) {
		this.parentExpression = e;
	},
	getParentExpression() {
		return this.parentExpression;
	},
	clearParentExpression() {
		this.parentExpression = null;
	},
	addOperatorShape(e) {
		return this.operatorShape.addShape(e);
	},
	getOperatorShape() {
		return this.operatorShape;
	}
}), S = i.font, C = [], w = {}, T = n("Expression", {
	base: b,
	constructor() {
		b.__KityConstructor.call(this), this.type = r.EXP, this._offset = {
			top: 0,
			bottom: 0
		}, this.children = [], this.box.fill("transparent").setAttr("data-type", "kf-editor-exp-box"), this.box.setAttr("data-type", "kf-editor-exp-bg-box"), this.expContent = new t.Group(), this.expContent.setAttr("data-type", "kf-editor-exp-content-box"), this.addShape(this.expContent);
	},
	getChildren() {
		return this.children;
	},
	getChild(e) {
		return this.children[e] || null;
	},
	getTopOffset() {
		return this._offset.top;
	},
	getBottomOffset() {
		return this._offset.bottom;
	},
	getOffset() {
		return this._offset;
	},
	setTopOffset(e) {
		this._offset.top = e;
	},
	setBottomOffset(e) {
		this._offset.bottom = e;
	},
	setOffset(e, t) {
		this._offset.top = e, this._offset.bottom = t;
	},
	setFlag(e) {
		this.setAttr("data-flag", e || "Expression");
	},
	setChildren(e, t) {
		this.children[e] && this.children[e].remove(), this.children[e] = t, this.expContent.addShape(t);
	},
	getBaselineProportion() {
		return S.baselinePosition;
	},
	getMeanlineProportion() {
		return S.meanlinePosition;
	},
	getBaseline(e) {
		return this.getRenderBox(e).height * S.baselinePosition - 3;
	},
	getMeanline(e) {
		return this.getRenderBox(e).height * S.meanlinePosition - 1;
	},
	getAscenderline() {
		return this.getFixRenderBox().height * S.ascenderPosition;
	},
	getDescenderline() {
		return this.getFixRenderBox().height * S.descenderPosition;
	},
	translateElement(e, t) {
		this.expContent.translate(e, t);
	},
	expand(e, t) {
		let n = this.getFixRenderBox();
		this.setBoxSize(n.width + e, n.height + t);
	},
	getBaseWidth() {
		return this.getWidth();
	},
	getBaseHeight() {
		return this.getHeight();
	},
	updateBoxSize() {
		let e = this.expContent.getFixRenderBox();
		this.setBoxSize(e.width, e.height);
	},
	getBox() {
		return this.box;
	}
});
t.Utils.extend(T, {
	registerWrap(e, t) {
		w[e] = C.length, C.push(t);
	},
	revokeWrap(e) {
		let t = null;
		return e in w && (t = C[w[e]], C[w[e]] = null, delete w[e]), t;
	},
	wrap(e) {
		let n;
		return t.Utils.each(C, (t) => {
			if (t && (n = t(e), n)) return !1;
		}), n;
	}
});
// src/expression/compound.js
var E = n("CompoundExpression", {
	base: T,
	constructor() {
		T.__KityConstructor.call(this), this.type = r.COMPOUND_EXP, this.operands = [], this.operator = null, this.operatorBox = new t.Group(), this.operatorBox.setAttr("data-type", "kf-editor-exp-op-box"), this.operandBox = new t.Group(), this.operandBox.setAttr("data-type", "kf-editor-exp-operand-box"), this.setChildren(0, this.operatorBox), this.setChildren(1, this.operandBox);
	},
	setOperator(e) {
		return e === void 0 || (this.operator && this.operator.remove(), this.operatorBox.addShape(e), this.operator = e, this.operator.setParentExpression(this), e.expression = this), this;
	},
	getOperator() {
		return this.operator;
	},
	setOperand(e, t, n) {
		return n === !1 ? (this.operands[t] = e, this) : (e = T.wrap(e), this.operands[t] && this.operands[t].remove(), this.operands[t] = e, this.operandBox.addShape(e), this);
	},
	getOperand(e) {
		return this.operands[e];
	},
	getOperands() {
		return this.operands;
	},
	addedCall() {
		return this.operator.applyOperand(...this.operands), this;
	}
}), D = document.createElement("div"), ce = "http://www.w3.org/XML/1998/namespace";
function le(e) {
	let n = new t.Text();
	return "innerHTML" in n.node ? n.node.setAttributeNS(ce, "xml:space", "preserve") : e.indexOf(" ") != -1 && (e = ue(e)), n.setContent(e), n;
}
function ue(e) {
	return D.innerHTML = `<svg><text gg="asfdas">${e.replace(/\s/gi, "&nbsp;")}</text></svg>`, D.firstChild.firstChild.textContent;
}
var de = { create(e) {
	return le(e);
} }, O = i.font, k = n("Text", {
	base: b,
	constructor(e, n) {
		b.__KityConstructor.call(this), this.fontFamily = n, this.fontSize = 50, this.content = e || "", this.box.remove(), this.translationContent = this.translation(this.content), this.contentShape = new t.Group(), this.contentNode = this.createContent(), this.contentShape.addShape(this.contentNode), this.addShape(this.contentShape);
	},
	createContent() {
		let e = de.create(this.translationContent);
		return e.setAttr({
			"font-family": this.fontFamily,
			"font-size": 50,
			x: 0,
			y: O.offset
		}), e;
	},
	setFamily(e) {
		this.fontFamily = e, this.contentNode.setAttr("font-family", e);
	},
	setFontSize(e) {
		this.fontSize = e, this.contentNode.setAttr("font-size", `${e}px`), this.contentNode.setAttr("y", e / 50 * O.offset);
	},
	getBaseHeight() {
		let e = this.contentShape.getItems(), t = null, n = 0, r = 0;
		for (; t = e[n];) r = Math.max(r, t.getHeight()), n++;
		return r;
	},
	translation(e) {
		let t = this.fontFamily;
		return e.replace(/``/g, "“").replace(/\\([a-zA-Z,]+)\\/g, (e, n) => n === "," ? " " : s.getCharacterValue(n, t) || "");
	}
}), A = { defaultFont: "KF AMS MAIN" }, j = n("TextExpression", {
	base: T,
	constructor(e, n) {
		T.__KityConstructor.call(this), this.fontFamily = n || A.defaultFont, this.setFlag("Text"), this.content = e + "", this.textContent = new k(this.content, this.fontFamily), this.setChildren(0, this.textContent), this.setChildren(1, new t.Rect(0, 0, 0, 0).fill("transparent"));
	},
	setFamily(e) {
		this.textContent.setFamily(e);
	},
	setFontSize(e) {
		this.textContent.setFontSize(e);
	},
	addedCall() {
		let e = this.textContent.getFixRenderBox();
		return this.getChild(1).setSize(e.width, e.height), this.updateBoxSize(), this;
	}
});
T.registerWrap("text", (e) => {
	let t = typeof e;
	return (t === "number" || t === "string") && (e = new j(e)), e;
});
// src/expression/empty.js
var fe = i.font, M = n("EmptyExpression", {
	base: T,
	constructor() {
		T.__KityConstructor.call(this), this.setFlag("Empty");
	},
	getRenderBox() {
		return {
			width: 0,
			height: fe.spaceHeight,
			x: 0,
			y: 0
		};
	}
});
M.isEmpty = (e) => e instanceof M, T.registerWrap("empty", (e) => {
	if (e == null) return new M();
});
// src/operator/combination.js
var pe = n("CombinationOperator", {
	base: x,
	constructor() {
		x.__KityConstructor.call(this, "Combination");
	},
	applyOperand(...e) {
		let n = 0, r = 0, i = 0, a = 0, o = [];
		t.Utils.each(e, (e) => {
			let t = e.getFixRenderBox(), n = e.getOffset();
			o.push(t), i = Math.max(n.top, i), a = Math.max(n.bottom, a), r = Math.max(t.height, r);
		}), t.Utils.each(e, (e, t) => {
			let i = o[t];
			e.translate(n - i.x, (r - (i.y + i.height)) / 2), n += i.width;
		}), this.parentExpression.setOffset(i, a), this.parentExpression.updateBoxSize();
	}
}), me = i.font, N = n("CombinationExpression", {
	base: E,
	constructor(...e) {
		E.__KityConstructor.call(this), this.setFlag("Combination"), this.setOperator(new pe()), e.forEach((e, t) => {
			this.setOperand(e, t);
		});
	},
	getRenderBox(e) {
		let t = E.prototype.getRenderBox.call(this, e);
		return this.getOperands().length === 0 && (t.height = me.spaceHeight), t;
	},
	getBaseline(e) {
		let n = 0, r = this.getOperands();
		return r.length === 0 ? E.prototype.getBaseline.call(this, e) : (t.Utils.each(r, (t) => {
			n = Math.max(t.getBaseline(e), n);
		}), n);
	},
	getMeanline(e) {
		let n = 1e7, r = this.getOperands();
		return r.length === 0 ? E.prototype.getMeanline.call(this, e) : (t.Utils.each(r, (t) => {
			n = Math.min(t.getMeanline(e), n);
		}), n);
	}
}), he = {
	subOffset: 0,
	supOffset: 0,
	zoom: .66
}, P = n("ScriptController", {
	constructor(e, n, r, i, a) {
		this.observer = e.getParentExpression(), this.target = n, this.sup = r, this.sub = i, this.options = t.Utils.extend({}, he, a);
	},
	applyUpDown() {
		let { target: e, sup: t, sub: n, options: r } = this;
		t.scale(r.zoom), n.scale(r.zoom);
		let i = e.getFixRenderBox();
		return M.isEmpty(t) && M.isEmpty(n) ? {
			width: i.width,
			height: i.height,
			top: 0,
			bottom: 0
		} : !M.isEmpty(t) && M.isEmpty(n) ? this.applyUp(e, t) : M.isEmpty(t) && !M.isEmpty(n) ? this.applyDown(e, n) : this.applyUpDownScript(e, t, n);
	},
	applySide() {
		let { target: e, sup: t, sub: n } = this;
		if (M.isEmpty(t) && M.isEmpty(n)) {
			let t = e.getRenderBox(this.observer);
			return {
				width: t.width,
				height: t.height,
				top: 0,
				bottom: 0
			};
		}
		return M.isEmpty(t) && !M.isEmpty(n) ? this.applySideSub(e, n) : !M.isEmpty(t) && M.isEmpty(n) ? this.applySideSuper(e, t) : this.applySideScript(e, t, n);
	},
	applySideSuper(e, t) {
		t.scale(this.options.zoom);
		let n = e.getRenderBox(this.observer), r = t.getRenderBox(this.observer), i = e.getMeanline(this.observer), a = t.getBaseline(this.observer) - i, o = {
			top: 0,
			bottom: 0,
			width: n.width + r.width,
			height: n.height
		};
		return t.translate(n.width, 0), this.options.supOffset && t.translate(this.options.supOffset, 0), a > 0 ? (e.translate(0, a), o.bottom = a, o.height += a) : t.translate(0, -a), o;
	},
	applySideSub(e, t) {
		t.scale(this.options.zoom);
		let n = e.getRenderBox(this.observer), r = t.getRenderBox(this.observer), i = t.getOffset(), a = e.getBaseline(this.observer), o = (r.height + i.top + i.bottom) / 2, s = n.height - a - o, c = {
			top: 0,
			bottom: 0,
			width: n.width + r.width,
			height: n.height
		};
		return t.translate(n.width, i.top + a - o), this.options.subOffset && t.translate(this.options.subOffset, 0), s < 0 && (c.top = -s, c.height -= s), c;
	},
	applySideScript(e, t, n) {
		t.scale(this.options.zoom), n.scale(this.options.zoom);
		let r = e.getRenderBox(this.observer), i = n.getRenderBox(this.observer), a = t.getRenderBox(this.observer), o = e.getMeanline(this.observer), s = e.getBaseline(this.observer), c = t.getBaseline(this.observer), l = n.getAscenderline(this.observer), u = o, d = o + (s - o) * 2 / 3, f = u - c, p = r.height - d - (i.height - l), m = {
			top: 0,
			bottom: 0,
			width: r.width + Math.max(i.width, a.width),
			height: r.height
		};
		return t.translate(r.width, f), n.translate(r.width, d - l), this.options.supOffset && t.translate(this.options.supOffset, 0), this.options.subOffset && n.translate(this.options.subOffset, 0), f > 0 ? p < 0 && (r.height -= p, m.top = -p) : (e.translate(0, -f), t.translate(0, -f), n.translate(0, -f), m.height -= f, p > 0 ? m.bottom = -f : (m.height -= p, f = -f, p = -p, f > p ? m.bottom = f - p : m.top = p - f)), m;
	},
	applyUp(e, t) {
		let n = t.getFixRenderBox(), r = e.getFixRenderBox(), i = {
			width: Math.max(r.width, n.width),
			height: n.height + r.height,
			top: 0,
			bottom: n.height
		};
		return t.translate((i.width - n.width) / 2, 0), e.translate((i.width - r.width) / 2, n.height), i;
	},
	applyDown(e, t) {
		let n = t.getFixRenderBox(), r = e.getFixRenderBox(), i = {
			width: Math.max(r.width, n.width),
			height: n.height + r.height,
			top: n.height,
			bottom: 0
		};
		return t.translate((i.width - n.width) / 2, r.height), e.translate((i.width - r.width) / 2, 0), i;
	},
	applyUpDownScript(e, t, n) {
		let r = t.getFixRenderBox(), i = n.getFixRenderBox(), a = e.getFixRenderBox(), o = {
			width: Math.max(a.width, r.width, i.width),
			height: r.height + i.height + a.height,
			top: 0,
			bottom: 0
		};
		return t.translate((o.width - r.width) / 2, 0), e.translate((o.width - a.width) / 2, r.height), n.translate((o.width - i.width) / 2, r.height + a.height), o;
	}
}), ge = n("FunctionOperator", {
	base: x,
	constructor(e) {
		x.__KityConstructor.call(this, `Function: ${e}`), this.funcName = e;
	},
	applyOperand(e, t, n) {
		let r = _e.call(this), i = e.getFixRenderBox(), a = this.parentExpression.isSideScript() ? "applySide" : "applyUpDown", o = new P(this, r, t, n, { zoom: .5 })[a](), s = (o.height + o.top + o.bottom - i.height) / 2;
		r.translate(0, o.top), t.translate(0, o.top), n.translate(0, o.top), s >= 0 ? e.translate(o.width + 5, s) : (s = -s, r.translate(0, s), t.translate(0, s), n.translate(0, s), e.translate(o.width + 5, 0)), this.parentExpression.expand(5, 10), this.parentExpression.translateElement(5, 5);
	}
});
function _e() {
	let e = new k(this.funcName, "KF AMS ROMAN");
	return this.addOperatorShape(e), e.getBaseline = () => e.getFixRenderBox().height, e.getMeanline = () => 0, e;
}
// src/expression/compound-exp/func.js
var ve = i.func, F = n("FunctionExpression", {
	base: E,
	constructor(e, t, n, r) {
		E.__KityConstructor.call(this), this.setFlag("Func"), this.funcName = e, this.setOperator(new ge(e)), this.setExpr(t), this.setSuperscript(n), this.setSubscript(r);
	},
	isSideScript() {
		return !ve["ud-script"][this.funcName];
	},
	setExpr(e) {
		return this.setOperand(e, 0);
	},
	setSuperscript(e) {
		return this.setOperand(e, 1);
	},
	setSubscript(e) {
		return this.setOperand(e, 2);
	}
}), I = i.zoom, ye = n("FractionOperator", {
	base: x,
	constructor() {
		x.__KityConstructor.call(this, "Fraction");
	},
	applyOperand(e, t) {
		e.scale(I), t.scale(I);
		let n = Math.ceil(e.getWidth()), r = Math.ceil(t.getWidth()), i = Math.ceil(e.getHeight()), a = Math.ceil(t.getHeight()), o = Math.max(n, r), s = Math.max(i, a), c = be(o, 3);
		this.addOperatorShape(c), e.translate((o - n) / 2 + 3, 0), c.translate(0, i + 1), t.translate((o - r) / 2 + 3, i + c.getHeight() + 2), this.parentExpression.setOffset(s - i, s - a), this.parentExpression.expand(2, 2), this.parentExpression.translateElement(1, 1);
	}
});
function be(e, n) {
	return new t.Rect(e + n * 2, 1).fill("black");
}
// src/expression/compound-exp/binary.js
var L = n("BinaryExpression", {
	base: E,
	constructor(e, t) {
		E.__KityConstructor.call(this), this.setFirstOperand(e), this.setLastOperand(t);
	},
	setFirstOperand(e) {
		return this.setOperand(e, 0);
	},
	getFirstOperand() {
		return this.getOperand(0);
	},
	setLastOperand(e) {
		return this.setOperand(e, 1);
	},
	getLastOperand() {
		return this.getOperand(1);
	}
}), R = n("FractionExpression", {
	base: L,
	constructor(e, t) {
		L.__KityConstructor.call(this, e, t), this.setFlag("Fraction"), this.setOperator(new ye());
	},
	getBaseline(e) {
		let t = this.getOperand(1), n = t.getRenderBox(e);
		return n.y + t.getBaselineProportion() * n.height;
	},
	getMeanline(e) {
		let t = this.getOperand(0), n = t.getRenderBox(e);
		return t.getMeanlineProportion() * n.height;
	}
}), xe = n("IntegrationOperator", {
	base: x,
	constructor(e) {
		x.__KityConstructor.call(this, "Integration"), this.opType = e || 1;
	},
	setType(e) {
		this.opType = e | 0;
	},
	resetType() {
		this.opType = 1;
	},
	applyOperand(e, t, n) {
		let r = this.getOperatorShape(), i = e.getFixRenderBox(), a = new P(this, r, t, n, {
			supOffset: 3,
			subOffset: -15
		}).applySide(), o = (a.height + a.top - i.height) / 2;
		r.translate(0, a.top), t.translate(0, a.top), n.translate(0, a.top), o >= 0 ? e.translate(a.width + 3, o) : (o = -o, r.translate(0, o), t.translate(0, o), n.translate(0, o), e.translate(a.width + 3, 0)), this.parentExpression.expand(3, 6), this.parentExpression.translateElement(3, 3);
	},
	getOperatorShape() {
		let e = new t.Group(), n = new t.Group(), r = new t.Path("M1.318,48.226c0,0,0.044,0.066,0.134,0.134c0.292,0.313,0.626,0.447,1.006,0.447c0.246,0.022,0.358-0.044,0.604-0.268   c0.782-0.782,1.497-2.838,2.324-6.727c0.514-2.369,0.938-4.693,1.586-8.448C8.559,24.068,9.9,17.878,11.978,9.52   c0.917-3.553,1.922-7.576,3.866-8.983C16.247,0.246,16.739,0,17.274,0c1.564,0,2.503,1.162,2.592,2.57   c0,0.827-0.424,1.386-1.273,1.386c-0.671,0-1.229-0.514-1.229-1.251c0-0.805,0.514-1.095,1.185-1.274   c0.022,0-0.291-0.29-0.425-0.379c-0.201-0.134-0.514-0.224-0.737-0.224c-0.067,0-0.112,0-0.157,0.022   c-0.469,0.134-0.983,0.939-1.453,2.234c-0.537,1.475-0.961,3.174-1.631,6.548c-0.424,2.101-0.693,3.464-1.229,6.727   c-1.608,9.185-2.949,15.487-5.006,23.756c-0.514,2.034-0.849,3.24-1.207,4.335c-0.559,1.698-1.162,2.95-1.811,3.799   c-0.514,0.715-1.385,1.408-2.436,1.408c-1.363,0-2.391-1.185-2.458-2.592c0-0.804,0.447-1.363,1.273-1.363   c0.671,0,1.229,0.514,1.229,1.251C2.503,47.757,1.989,48.047,1.318,48.226z").fill("black"), i = new t.Rect(0, 0, 0, 0).fill("transparent");
		n.addShape(r), e.addShape(i), e.addShape(n), this.addOperatorShape(e);
		for (let e = 1; e < this.opType; e++) {
			let i = new t.Use(r).translate(r.getWidth() / 2 * e, 0);
			n.addShape(i);
		}
		return n.scale(1.6), e.getBaseline = () => n.getFixRenderBox().height, e.getMeanline = () => 10, e;
	}
}), z = n("IntegrationExpression", {
	base: E,
	constructor(e, t, n) {
		E.__KityConstructor.call(this), this.setFlag("Integration"), this.setOperator(new xe()), this.setIntegrand(e), this.setSuperscript(t), this.setSubscript(n);
	},
	setType(e) {
		return this.getOperator().setType(e), this;
	},
	resetType() {
		return this.getOperator().resetType(), this;
	},
	setIntegrand(e) {
		this.setOperand(e, 0);
	},
	setSuperscript(e) {
		this.setOperand(e, 1);
	},
	setSubscript(e) {
		this.setOperand(e, 2);
	}
}), B = 1, V = 2 * Math.PI / 360, H = Math.sin(15 * V), U = Math.cos(15 * V), W = Math.tan(15 * V), Se = n("RadicalOperator", {
	base: x,
	constructor() {
		x.__KityConstructor.call(this, "Radical");
	},
	applyOperand(e, t) {
		Ce.call(this, e, t);
	}
});
function Ce(e, t) {
	let n = we(e), r = Te(e), i = Ee(e);
	this.addOperatorShape(n), this.addOperatorShape(r), this.addOperatorShape(i), Oe.call(this, De(n, r, i), this.operatorShape, e, t), this.parentExpression.expand(0, 10), this.parentExpression.translateElement(0, 5);
}
function we(e) {
	let n = new t.Path(), r = B, i = e.getHeight() / 3, a = n.getDrawer();
	return a.moveTo(0, U * r * 6), a.lineBy(H * r, U * r), a.lineBy(U * r * 3, -H * r * 3), a.lineBy(W * i, i), a.lineBy(H * r * 3, -U * r * 3), a.lineBy(-H * i, -i), a.close(), n.fill("black");
}
function Te(e) {
	let n = new t.Path(), r = e.getHeight() * .9, i = n.getDrawer();
	return i.moveTo(W * r, 0), i.lineTo(0, r), i.lineBy(H * B * 3, U * B * 3), i.lineBy(W * r + H * B * 3, -(r + 3 * U)), i.close(), n.fill("black");
}
function Ee(e) {
	let n = e.getWidth() + 2;
	return new t.Rect(n, 2).fill("black");
}
function De(e, t, n) {
	let r = e.getFixRenderBox(), i = t.getFixRenderBox();
	return t.translate(r.width - H * B * 3, 0), e.translate(0, i.height - r.height), i = t.getFixRenderBox(), n.translate(i.x + i.width - B / U, 0), {
		x: i.x + i.width - B / U,
		y: 0
	};
}
function Oe(e, t, n, r) {
	let i = {
		x: 0,
		y: 0
	}, a = t.getFixRenderBox();
	r.scale(.66);
	let o = r.getFixRenderBox();
	o.width > 0 && o.height > 0 && (i.y = o.height - a.height / 2, i.y < 0 && (r.translate(0, -i.y), i.y = 0), i.x = o.width + a.height / 2 * W - e.x), t.translate(i.x, i.y), n.translate(i.x + e.x + B, i.y + 2);
}
// src/expression/compound-exp/radical.js
var G = n("RadicalExpression", {
	base: L,
	constructor(e, t) {
		L.__KityConstructor.call(this, e, t), this.setFlag("Radicand"), this.setOperator(new Se());
	},
	setRadicand(e) {
		return this.setFirstOperand(e);
	},
	getRadicand() {
		return this.getFirstOperand();
	},
	setExponent(e) {
		return this.setLastOperand(e);
	},
	getExponent() {
		return this.getLastOperand();
	}
}), ke = n("ScriptOperator", {
	base: x,
	constructor(e) {
		x.__KityConstructor.call(this, e || "Script");
	},
	applyOperand(e, t, n) {
		let r = this.parentExpression, i = new P(this, e, t, n).applySide();
		this.getOperatorShape(), i && r.setOffset(i.top, i.bottom), r.expand(4, 2), r.translateElement(2, 1);
	}
}), K = n("ScriptExpression", {
	base: E,
	constructor(e, t, n) {
		E.__KityConstructor.call(this), this.setFlag("Script"), this.setOperator(new ke()), this.setOpd(e), this.setSuperscript(t), this.setSubscript(n);
	},
	setOpd(e) {
		this.setOperand(e, 0);
	},
	setSuperscript(e) {
		this.setOperand(e, 1);
	},
	setSubscript(e) {
		this.setOperand(e, 2);
	}
}), q = n("SuperscriptExpression", {
	base: K,
	constructor(e, t) {
		K.__KityConstructor.call(this, e, t, null), this.setFlag("Superscript");
	}
}), J = n("SubscriptExpression", {
	base: K,
	constructor(e, t) {
		K.__KityConstructor.call(this, e, null, t), this.setFlag("Subscript");
	}
}), Y = n("SummationOperator", {
	base: x,
	constructor() {
		x.__KityConstructor.call(this, "Summation"), this.displayType = "equation";
	},
	applyOperand(e, t, n) {
		let r = this.getOperatorShape(), i = e.getFixRenderBox(), a = new P(this, r, t, n).applyUpDown(), o = (a.height - a.top - a.bottom - i.height) / 2;
		o >= 0 ? e.translate(a.width + 0, o + a.bottom) : (o = -o, r.translate(0, o), t.translate(0, o), n.translate(0, o), e.translate(a.width + 0, a.bottom)), this.parentExpression.setOffset(a.top, a.bottom), this.parentExpression.expand(0, 0), this.parentExpression.translateElement(0, 0);
	},
	getOperatorShape() {
		let e = new t.Path("M0.672,33.603c-0.432,0-0.648,0-0.648-0.264c0-0.024,0-0.144,0.24-0.432l12.433-14.569L0,0.96c0-0.264,0-0.72,0.024-0.792   C0.096,0.024,0.12,0,0.672,0h28.371l2.904,6.745h-0.6C30.531,4.8,28.898,3.72,28.298,3.336c-1.896-1.2-3.984-1.608-5.28-1.8   c-0.216-0.048-2.4-0.384-5.617-0.384H4.248l11.185,15.289c0.168,0.24,0.168,0.312,0.168,0.36c0,0.12-0.048,0.192-0.216,0.384   L3.168,31.515h14.474c4.608,0,6.96-0.624,7.464-0.744c2.76-0.72,5.305-2.352,6.241-4.848h0.6l-2.904,7.681H0.672z").fill("black"), n = new t.Rect(0, 0, 0, 0).fill("transparent"), r = new t.Group();
		r.addShape(n), r.addShape(e), e.scale(1.6), this.addOperatorShape(r);
		let i = e.getFixRenderBox();
		return this.displayType === "inline" ? (e.translate(5, 15), n.setSize(i.width + 10, i.height + 25)) : (e.translate(2, 5), n.setSize(i.width + 4, i.height + 8)), r;
	}
}), X = n("SummationExpression", {
	base: E,
	constructor(e, t, n) {
		E.__KityConstructor.call(this), this.setFlag("Summation"), this.setOperator(new Y()), this.setExpr(e), this.setSuperscript(t), this.setSubscript(n);
	},
	setExpr(e) {
		this.setOperand(e, 0);
	},
	setSuperscript(e) {
		this.setOperand(e, 1);
	},
	setSubscript(e) {
		this.setOperand(e, 2);
	}
}), Ae = n("BracketsOperator", {
	base: x,
	constructor() {
		x.__KityConstructor.call(this, "Brackets");
	},
	applyOperand(e) {
		je.call(this, e);
	}
});
function je(e) {
	let n = this.getParentExpression().getLeftSymbol(), r = this.getParentExpression().getRightSymbol(), i = e.getFixRenderBox().height, a = new t.Group(), o = 0, s = new k(n === "." ? "" : n, "KF AMS MAIN").fill("black"), c = new k(r === "." ? "" : r, "KF AMS MAIN").fill("black");
	s.setFontSize(i), c.setFontSize(i), this.addOperatorShape(a.addShape(s).addShape(c)), o += s.getFixRenderBox().width, e.translate(o, 0), o += e.getFixRenderBox().width, c.translate(o, 0);
}
// src/expression/compound-exp/brackets.js
var Z = n("BracketsExpression", {
	base: E,
	constructor(...e) {
		E.__KityConstructor.call(this), this.setFlag("Brackets");
		let [t] = e, n = e.length === 2 ? t : e[1], r = e.length === 2 ? e[1] : e[2];
		this.leftSymbol = t, this.rightSymbol = n, this.setOperator(new Ae()), this.setOperand(r, 0);
	},
	getLeftSymbol() {
		return this.leftSymbol;
	},
	getRightSymbol() {
		return this.rightSymbol;
	}
});
// src/index.js
t.extendClass(t.Shape, {
	getFixRenderBox() {
		return this.getRenderBox(this.container.container);
	},
	getTranslate() {
		return this.transform.translate;
	}
});
function Q(e) {
	return !!s.getCharacterValue(e, "KF AMS MAIN");
}
function $(e) {
	s.setFontSources(e);
}
var Me = {
	Formula: _,
	ResourceManager: y,
	hasLatexSymbol: Q,
	setFontSources: $,
	Operator: x,
	Expression: T,
	CompoundExpression: E,
	TextExpression: j,
	EmptyExpression: M,
	CombinationExpression: N,
	FunctionExpression: F,
	FractionExpression: R,
	IntegrationExpression: z,
	RadicalExpression: G,
	ScriptExpression: K,
	SuperscriptExpression: q,
	SubscriptExpression: J,
	SummationExpression: X,
	BracketsExpression: Z
};
export { Z as BracketsExpression, N as CombinationExpression, E as CompoundExpression, M as EmptyExpression, T as Expression, _ as Formula, R as FractionExpression, F as FunctionExpression, z as IntegrationExpression, x as Operator, G as RadicalExpression, y as ResourceManager, K as ScriptExpression, J as SubscriptExpression, X as SummationExpression, q as SuperscriptExpression, j as TextExpression, Me as default, Q as hasLatexSymbol, $ as setFontSources };

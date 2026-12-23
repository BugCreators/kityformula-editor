// src/vendor/canvg.js
var e;
(function() {
	function t(e) {
		this.ok = !1, e.charAt(0) == "#" && (e = e.substr(1, 6)), e = e.replace(/ /g, ""), e = e.toLowerCase();
		var n = {
			aliceblue: "f0f8ff",
			antiquewhite: "faebd7",
			aqua: "00ffff",
			aquamarine: "7fffd4",
			azure: "f0ffff",
			beige: "f5f5dc",
			bisque: "ffe4c4",
			black: "000000",
			blanchedalmond: "ffebcd",
			blue: "0000ff",
			blueviolet: "8a2be2",
			brown: "a52a2a",
			burlywood: "deb887",
			cadetblue: "5f9ea0",
			chartreuse: "7fff00",
			chocolate: "d2691e",
			coral: "ff7f50",
			cornflowerblue: "6495ed",
			cornsilk: "fff8dc",
			crimson: "dc143c",
			cyan: "00ffff",
			darkblue: "00008b",
			darkcyan: "008b8b",
			darkgoldenrod: "b8860b",
			darkgray: "a9a9a9",
			darkgreen: "006400",
			darkkhaki: "bdb76b",
			darkmagenta: "8b008b",
			darkolivegreen: "556b2f",
			darkorange: "ff8c00",
			darkorchid: "9932cc",
			darkred: "8b0000",
			darksalmon: "e9967a",
			darkseagreen: "8fbc8f",
			darkslateblue: "483d8b",
			darkslategray: "2f4f4f",
			darkturquoise: "00ced1",
			darkviolet: "9400d3",
			deeppink: "ff1493",
			deepskyblue: "00bfff",
			dimgray: "696969",
			dodgerblue: "1e90ff",
			feldspar: "d19275",
			firebrick: "b22222",
			floralwhite: "fffaf0",
			forestgreen: "228b22",
			fuchsia: "ff00ff",
			gainsboro: "dcdcdc",
			ghostwhite: "f8f8ff",
			gold: "ffd700",
			goldenrod: "daa520",
			gray: "808080",
			green: "008000",
			greenyellow: "adff2f",
			honeydew: "f0fff0",
			hotpink: "ff69b4",
			indianred: "cd5c5c",
			indigo: "4b0082",
			ivory: "fffff0",
			khaki: "f0e68c",
			lavender: "e6e6fa",
			lavenderblush: "fff0f5",
			lawngreen: "7cfc00",
			lemonchiffon: "fffacd",
			lightblue: "add8e6",
			lightcoral: "f08080",
			lightcyan: "e0ffff",
			lightgoldenrodyellow: "fafad2",
			lightgrey: "d3d3d3",
			lightgreen: "90ee90",
			lightpink: "ffb6c1",
			lightsalmon: "ffa07a",
			lightseagreen: "20b2aa",
			lightskyblue: "87cefa",
			lightslateblue: "8470ff",
			lightslategray: "778899",
			lightsteelblue: "b0c4de",
			lightyellow: "ffffe0",
			lime: "00ff00",
			limegreen: "32cd32",
			linen: "faf0e6",
			magenta: "ff00ff",
			maroon: "800000",
			mediumaquamarine: "66cdaa",
			mediumblue: "0000cd",
			mediumorchid: "ba55d3",
			mediumpurple: "9370d8",
			mediumseagreen: "3cb371",
			mediumslateblue: "7b68ee",
			mediumspringgreen: "00fa9a",
			mediumturquoise: "48d1cc",
			mediumvioletred: "c71585",
			midnightblue: "191970",
			mintcream: "f5fffa",
			mistyrose: "ffe4e1",
			moccasin: "ffe4b5",
			navajowhite: "ffdead",
			navy: "000080",
			oldlace: "fdf5e6",
			olive: "808000",
			olivedrab: "6b8e23",
			orange: "ffa500",
			orangered: "ff4500",
			orchid: "da70d6",
			palegoldenrod: "eee8aa",
			palegreen: "98fb98",
			paleturquoise: "afeeee",
			palevioletred: "d87093",
			papayawhip: "ffefd5",
			peachpuff: "ffdab9",
			peru: "cd853f",
			pink: "ffc0cb",
			plum: "dda0dd",
			powderblue: "b0e0e6",
			purple: "800080",
			red: "ff0000",
			rosybrown: "bc8f8f",
			royalblue: "4169e1",
			saddlebrown: "8b4513",
			salmon: "fa8072",
			sandybrown: "f4a460",
			seagreen: "2e8b57",
			seashell: "fff5ee",
			sienna: "a0522d",
			silver: "c0c0c0",
			skyblue: "87ceeb",
			slateblue: "6a5acd",
			slategray: "708090",
			snow: "fffafa",
			springgreen: "00ff7f",
			steelblue: "4682b4",
			tan: "d2b48c",
			teal: "008080",
			thistle: "d8bfd8",
			tomato: "ff6347",
			turquoise: "40e0d0",
			violet: "ee82ee",
			violetred: "d02090",
			wheat: "f5deb3",
			white: "ffffff",
			whitesmoke: "f5f5f5",
			yellow: "ffff00",
			yellowgreen: "9acd32"
		};
		for (var r in n) e == r && (e = n[r]);
		for (var i = [
			{
				re: /^rgb\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\)$/,
				example: ["rgb(123, 234, 45)", "rgb(255,234,245)"],
				process: function(e) {
					return [
						parseInt(e[1]),
						parseInt(e[2]),
						parseInt(e[3])
					];
				}
			},
			{
				re: /^(\w{2})(\w{2})(\w{2})$/,
				example: ["#00ff00", "336699"],
				process: function(e) {
					return [
						parseInt(e[1], 16),
						parseInt(e[2], 16),
						parseInt(e[3], 16)
					];
				}
			},
			{
				re: /^(\w{1})(\w{1})(\w{1})$/,
				example: ["#fb0", "f0f"],
				process: function(e) {
					return [
						parseInt(e[1] + e[1], 16),
						parseInt(e[2] + e[2], 16),
						parseInt(e[3] + e[3], 16)
					];
				}
			}
		], a = 0; a < i.length; a++) {
			var o = i[a].re, s = i[a].process, c = o.exec(e);
			c && (channels = s(c), this.r = channels[0], this.g = channels[1], this.b = channels[2], this.ok = !0);
		}
		this.r = this.r < 0 || isNaN(this.r) ? 0 : this.r > 255 ? 255 : this.r, this.g = this.g < 0 || isNaN(this.g) ? 0 : this.g > 255 ? 255 : this.g, this.b = this.b < 0 || isNaN(this.b) ? 0 : this.b > 255 ? 255 : this.b, this.toRGB = function() {
			return "rgb(" + this.r + ", " + this.g + ", " + this.b + ")";
		}, this.toHex = function() {
			var e = this.r.toString(16), t = this.g.toString(16), n = this.b.toString(16);
			return e.length == 1 && (e = "0" + e), t.length == 1 && (t = "0" + t), n.length == 1 && (n = "0" + n), "#" + e + t + n;
		}, this.getHelpXML = function() {
			for (var e = [], r = 0; r < i.length; r++) for (var a = i[r].example, o = 0; o < a.length; o++) e[e.length] = a[o];
			for (var s in n) e[e.length] = s;
			var c = document.createElement("ul");
			c.setAttribute("id", "rgbcolor-examples");
			for (var r = 0; r < e.length; r++) try {
				var l = document.createElement("li"), u = new t(e[r]), d = document.createElement("div");
				d.style.cssText = "margin: 3px; border: 1px solid black; background:" + u.toHex() + "; color:" + u.toHex(), d.appendChild(document.createTextNode("test"));
				var f = document.createTextNode(" " + e[r] + " -> " + u.toRGB() + " -> " + u.toHex());
				l.appendChild(d), l.appendChild(f), c.appendChild(l);
			} catch {}
			return c;
		};
	}
	var n = [
		512,
		512,
		456,
		512,
		328,
		456,
		335,
		512,
		405,
		328,
		271,
		456,
		388,
		335,
		292,
		512,
		454,
		405,
		364,
		328,
		298,
		271,
		496,
		456,
		420,
		388,
		360,
		335,
		312,
		292,
		273,
		512,
		482,
		454,
		428,
		405,
		383,
		364,
		345,
		328,
		312,
		298,
		284,
		271,
		259,
		496,
		475,
		456,
		437,
		420,
		404,
		388,
		374,
		360,
		347,
		335,
		323,
		312,
		302,
		292,
		282,
		273,
		265,
		512,
		497,
		482,
		468,
		454,
		441,
		428,
		417,
		405,
		394,
		383,
		373,
		364,
		354,
		345,
		337,
		328,
		320,
		312,
		305,
		298,
		291,
		284,
		278,
		271,
		265,
		259,
		507,
		496,
		485,
		475,
		465,
		456,
		446,
		437,
		428,
		420,
		412,
		404,
		396,
		388,
		381,
		374,
		367,
		360,
		354,
		347,
		341,
		335,
		329,
		323,
		318,
		312,
		307,
		302,
		297,
		292,
		287,
		282,
		278,
		273,
		269,
		265,
		261,
		512,
		505,
		497,
		489,
		482,
		475,
		468,
		461,
		454,
		447,
		441,
		435,
		428,
		422,
		417,
		411,
		405,
		399,
		394,
		389,
		383,
		378,
		373,
		368,
		364,
		359,
		354,
		350,
		345,
		341,
		337,
		332,
		328,
		324,
		320,
		316,
		312,
		309,
		305,
		301,
		298,
		294,
		291,
		287,
		284,
		281,
		278,
		274,
		271,
		268,
		265,
		262,
		259,
		257,
		507,
		501,
		496,
		491,
		485,
		480,
		475,
		470,
		465,
		460,
		456,
		451,
		446,
		442,
		437,
		433,
		428,
		424,
		420,
		416,
		412,
		408,
		404,
		400,
		396,
		392,
		388,
		385,
		381,
		377,
		374,
		370,
		367,
		363,
		360,
		357,
		354,
		350,
		347,
		344,
		341,
		338,
		335,
		332,
		329,
		326,
		323,
		320,
		318,
		315,
		312,
		310,
		307,
		304,
		302,
		299,
		297,
		294,
		292,
		289,
		287,
		285,
		282,
		280,
		278,
		275,
		273,
		271,
		269,
		267,
		265,
		263,
		261,
		259
	], r = [
		9,
		11,
		12,
		13,
		13,
		14,
		14,
		15,
		15,
		15,
		15,
		16,
		16,
		16,
		16,
		17,
		17,
		17,
		17,
		17,
		17,
		17,
		18,
		18,
		18,
		18,
		18,
		18,
		18,
		18,
		18,
		19,
		19,
		19,
		19,
		19,
		19,
		19,
		19,
		19,
		19,
		19,
		19,
		19,
		19,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		20,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		21,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		22,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		23,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24,
		24
	];
	function i(e, t, i, o, s, c) {
		if (!(isNaN(c) || c < 1)) {
			c |= 0;
			var l = document.getElementById(e).getContext("2d"), u;
			try {
				try {
					u = l.getImageData(t, i, o, s);
				} catch {
					try {
						netscape.security.PrivilegeManager.enablePrivilege("UniversalBrowserRead"), u = l.getImageData(t, i, o, s);
					} catch (e) {
						throw alert("Cannot access local image"), Error("unable to access local image data: " + e);
					}
				}
			} catch (e) {
				throw alert("Cannot access image"), Error("unable to access image data: " + e);
			}
			var d = u.data, f, p, m, h, g, _, v, y, b, x, S, C, w, T, E, D, O, k, A, j, M, N, P, F, I = c + c + 1;
			o << 2;
			var L = o - 1, R = s - 1, z = c + 1, B = z * (z + 1) / 2, V = new a(), H = V;
			for (m = 1; m < I; m++) if (H = H.next = new a(), m == z) var U = H;
			H.next = V;
			var W = null, G = null;
			v = _ = 0;
			var K = n[c], q = r[c];
			for (p = 0; p < s; p++) {
				for (D = O = k = A = y = b = x = S = 0, C = z * (j = d[_]), w = z * (M = d[_ + 1]), T = z * (N = d[_ + 2]), E = z * (P = d[_ + 3]), y += B * j, b += B * M, x += B * N, S += B * P, H = V, m = 0; m < z; m++) H.r = j, H.g = M, H.b = N, H.a = P, H = H.next;
				for (m = 1; m < z; m++) h = _ + ((L < m ? L : m) << 2), y += (H.r = j = d[h]) * (F = z - m), b += (H.g = M = d[h + 1]) * F, x += (H.b = N = d[h + 2]) * F, S += (H.a = P = d[h + 3]) * F, D += j, O += M, k += N, A += P, H = H.next;
				for (W = V, G = U, f = 0; f < o; f++) d[_ + 3] = P = S * K >> q, P == 0 ? d[_] = d[_ + 1] = d[_ + 2] = 0 : (P = 255 / P, d[_] = (y * K >> q) * P, d[_ + 1] = (b * K >> q) * P, d[_ + 2] = (x * K >> q) * P), y -= C, b -= w, x -= T, S -= E, C -= W.r, w -= W.g, T -= W.b, E -= W.a, h = v + ((h = f + c + 1) < L ? h : L) << 2, D += W.r = d[h], O += W.g = d[h + 1], k += W.b = d[h + 2], A += W.a = d[h + 3], y += D, b += O, x += k, S += A, W = W.next, C += j = G.r, w += M = G.g, T += N = G.b, E += P = G.a, D -= j, O -= M, k -= N, A -= P, G = G.next, _ += 4;
				v += o;
			}
			for (f = 0; f < o; f++) {
				for (O = k = A = D = b = x = S = y = 0, _ = f << 2, C = z * (j = d[_]), w = z * (M = d[_ + 1]), T = z * (N = d[_ + 2]), E = z * (P = d[_ + 3]), y += B * j, b += B * M, x += B * N, S += B * P, H = V, m = 0; m < z; m++) H.r = j, H.g = M, H.b = N, H.a = P, H = H.next;
				for (g = o, m = 1; m <= c; m++) _ = g + f << 2, y += (H.r = j = d[_]) * (F = z - m), b += (H.g = M = d[_ + 1]) * F, x += (H.b = N = d[_ + 2]) * F, S += (H.a = P = d[_ + 3]) * F, D += j, O += M, k += N, A += P, H = H.next, m < R && (g += o);
				for (_ = f, W = V, G = U, p = 0; p < s; p++) h = _ << 2, d[h + 3] = P = S * K >> q, P > 0 ? (P = 255 / P, d[h] = (y * K >> q) * P, d[h + 1] = (b * K >> q) * P, d[h + 2] = (x * K >> q) * P) : d[h] = d[h + 1] = d[h + 2] = 0, y -= C, b -= w, x -= T, S -= E, C -= W.r, w -= W.g, T -= W.b, E -= W.a, h = f + ((h = p + z) < R ? h : R) * o << 2, y += D += W.r = d[h], b += O += W.g = d[h + 1], x += k += W.b = d[h + 2], S += A += W.a = d[h + 3], W = W.next, C += j = G.r, w += M = G.g, T += N = G.b, E += P = G.a, D -= j, O -= M, k -= N, A -= P, G = G.next, _ += o;
			}
			l.putImageData(u, t, i);
		}
	}
	function a() {
		this.r = 0, this.g = 0, this.b = 0, this.a = 0, this.next = null;
	}
	(function() {
		e = function(t, r, i) {
			if (t == null && r == null && i == null) for (var a = document.getElementsByTagName("svg"), o = 0; o < a.length; o++) {
				var s = a[o], c = document.createElement("canvas");
				c.width = s.clientWidth, c.height = s.clientHeight, s.parentNode.insertBefore(c, s), s.parentNode.removeChild(s);
				var l = document.createElement("div");
				l.appendChild(s), e(c, l.innerHTML);
			}
			else {
				i ||= {}, typeof t == "string" && (t = document.getElementById(t)), t.svg != null && t.svg.stop();
				var u = n();
				(t.childNodes.length != 1 || t.childNodes[0].nodeName != "OBJECT") && (t.svg = u), u.opts = i;
				var d = t.getContext("2d");
				r.documentElement === void 0 ? r.substr(0, 1) == "<" ? u.loadXml(d, r) : u.load(d, r) : u.loadXmlDoc(d, r);
			}
		};
		function n() {
			var e = {};
			return e.FRAMERATE = 30, e.MAX_VIRTUAL_PIXELS = 3e4, e.init = function(t) {
				var n = 0;
				e.UniqueId = function() {
					return n++, "canvg" + n;
				}, e.Definitions = {}, e.Styles = {}, e.Animations = [], e.Images = [], e.ctx = t, e.ViewPort = new (function() {
					this.viewPorts = [], this.Clear = function() {
						this.viewPorts = [];
					}, this.SetCurrent = function(e, t) {
						this.viewPorts.push({
							width: e,
							height: t
						});
					}, this.RemoveCurrent = function() {
						this.viewPorts.pop();
					}, this.Current = function() {
						return this.viewPorts[this.viewPorts.length - 1];
					}, this.width = function() {
						return this.Current().width;
					}, this.height = function() {
						return this.Current().height;
					}, this.ComputeSize = function(e) {
						return e != null && typeof e == "number" ? e : e == "x" ? this.width() : e == "y" ? this.height() : Math.sqrt(this.width() ** 2 + this.height() ** 2) / Math.sqrt(2);
					};
				})();
			}, e.init(), e.ImagesLoaded = function() {
				for (var t = 0; t < e.Images.length; t++) if (!e.Images[t].loaded) return !1;
				return !0;
			}, e.trim = function(e) {
				return e.replace(/^\s+|\s+$/g, "");
			}, e.compressSpaces = function(e) {
				return e.replace(/[\s\r\t\n]+/gm, " ");
			}, e.ajax = function(e) {
				var t = window.XMLHttpRequest ? new XMLHttpRequest() : new ActiveXObject("Microsoft.XMLHTTP");
				return t ? (t.open("GET", e, !1), t.send(null), t.responseText) : null;
			}, e.parseXml = function(e) {
				if (window.DOMParser) return new DOMParser().parseFromString(e, "text/xml");
				e = e.replace(/<!DOCTYPE svg[^>]*>/, "");
				var t = new ActiveXObject("Microsoft.XMLDOM");
				return t.async = "false", t.loadXML(e), t;
			}, e.Property = function(e, t) {
				this.name = e, this.value = t;
			}, e.Property.prototype.getValue = function() {
				return this.value;
			}, e.Property.prototype.hasValue = function() {
				return this.value != null && this.value !== "";
			}, e.Property.prototype.numValue = function() {
				if (!this.hasValue()) return 0;
				var e = parseFloat(this.value);
				return (this.value + "").match(/%$/) && (e /= 100), e;
			}, e.Property.prototype.valueOrDefault = function(e) {
				return this.hasValue() ? this.value : e;
			}, e.Property.prototype.numValueOrDefault = function(e) {
				return this.hasValue() ? this.numValue() : e;
			}, e.Property.prototype.addOpacity = function(n) {
				var r = this.value;
				if (n != null && n != "" && typeof this.value == "string") {
					var i = new t(this.value);
					i.ok && (r = "rgba(" + i.r + ", " + i.g + ", " + i.b + ", " + n + ")");
				}
				return new e.Property(this.name, r);
			}, e.Property.prototype.getDefinition = function() {
				var t = this.value.match(/#([^\)'"]+)/);
				return t &&= t[1], t ||= this.value, e.Definitions[t];
			}, e.Property.prototype.isUrlDefinition = function() {
				return this.value.indexOf("url(") == 0;
			}, e.Property.prototype.getFillStyleDefinition = function(t, n) {
				var r = this.getDefinition();
				if (r != null && r.createGradient) return r.createGradient(e.ctx, t, n);
				if (r != null && r.createPattern) {
					if (r.getHrefAttribute().hasValue()) {
						var i = r.attribute("patternTransform");
						r = r.getHrefAttribute().getDefinition(), i.hasValue() && (r.attribute("patternTransform", !0).value = i.value);
					}
					return r.createPattern(e.ctx, t);
				}
				return null;
			}, e.Property.prototype.getDPI = function(e) {
				return 96;
			}, e.Property.prototype.getEM = function(t) {
				var n = 12, r = new e.Property("fontSize", e.Font.Parse(e.ctx.font).fontSize);
				return r.hasValue() && (n = r.toPixels(t)), n;
			}, e.Property.prototype.getUnits = function() {
				return (this.value + "").replace(/[0-9\.\-]/g, "");
			}, e.Property.prototype.toPixels = function(t, n) {
				if (!this.hasValue()) return 0;
				var r = this.value + "";
				if (r.match(/em$/)) return this.numValue() * this.getEM(t);
				if (r.match(/ex$/)) return this.numValue() * this.getEM(t) / 2;
				if (r.match(/px$/)) return this.numValue();
				if (r.match(/pt$/)) return this.numValue() * this.getDPI(t) * (1 / 72);
				if (r.match(/pc$/)) return this.numValue() * 15;
				if (r.match(/cm$/)) return this.numValue() * this.getDPI(t) / 2.54;
				if (r.match(/mm$/)) return this.numValue() * this.getDPI(t) / 25.4;
				if (r.match(/in$/)) return this.numValue() * this.getDPI(t);
				if (r.match(/%$/)) return this.numValue() * e.ViewPort.ComputeSize(t);
				var i = this.numValue();
				return n && i < 1 ? i * e.ViewPort.ComputeSize(t) : i;
			}, e.Property.prototype.toMilliseconds = function() {
				if (!this.hasValue()) return 0;
				var e = this.value + "";
				return e.match(/s$/) ? this.numValue() * 1e3 : (e.match(/ms$/), this.numValue());
			}, e.Property.prototype.toRadians = function() {
				if (!this.hasValue()) return 0;
				var e = this.value + "";
				return e.match(/deg$/) ? this.numValue() * (Math.PI / 180) : e.match(/grad$/) ? this.numValue() * (Math.PI / 200) : e.match(/rad$/) ? this.numValue() : this.numValue() * (Math.PI / 180);
			}, e.Font = new (function() {
				this.Styles = "normal|italic|oblique|inherit", this.Variants = "normal|small-caps|inherit", this.Weights = "normal|bold|bolder|lighter|100|200|300|400|500|600|700|800|900|inherit", this.CreateFont = function(t, n, r, i, a, o) {
					var s = o == null ? this.CreateFont("", "", "", "", "", e.ctx.font) : this.Parse(o);
					return {
						fontFamily: a || s.fontFamily,
						fontSize: i || s.fontSize,
						fontStyle: t || s.fontStyle,
						fontWeight: r || s.fontWeight,
						fontVariant: n || s.fontVariant,
						toString: function() {
							return [
								this.fontStyle,
								this.fontVariant,
								this.fontWeight,
								this.fontSize,
								this.fontFamily
							].join(" ");
						}
					};
				};
				var t = this;
				this.Parse = function(n) {
					for (var r = {}, i = e.trim(e.compressSpaces(n || "")).split(" "), a = {
						fontSize: !1,
						fontStyle: !1,
						fontWeight: !1,
						fontVariant: !1
					}, o = "", s = 0; s < i.length; s++) !a.fontStyle && t.Styles.indexOf(i[s]) != -1 ? (i[s] != "inherit" && (r.fontStyle = i[s]), a.fontStyle = !0) : !a.fontVariant && t.Variants.indexOf(i[s]) != -1 ? (i[s] != "inherit" && (r.fontVariant = i[s]), a.fontStyle = a.fontVariant = !0) : !a.fontWeight && t.Weights.indexOf(i[s]) != -1 ? (i[s] != "inherit" && (r.fontWeight = i[s]), a.fontStyle = a.fontVariant = a.fontWeight = !0) : a.fontSize ? i[s] != "inherit" && (o += i[s]) : (i[s] != "inherit" && (r.fontSize = i[s].split("/")[0]), a.fontStyle = a.fontVariant = a.fontWeight = a.fontSize = !0);
					return o != "" && (r.fontFamily = o), r;
				};
			})(), e.ToNumberArray = function(t) {
				for (var n = e.trim(e.compressSpaces((t || "").replace(/,/g, " "))).split(" "), r = 0; r < n.length; r++) n[r] = parseFloat(n[r]);
				return n;
			}, e.Point = function(e, t) {
				this.x = e, this.y = t;
			}, e.Point.prototype.angleTo = function(e) {
				return Math.atan2(e.y - this.y, e.x - this.x);
			}, e.Point.prototype.applyTransform = function(e) {
				var t = this.x * e[0] + this.y * e[2] + e[4], n = this.x * e[1] + this.y * e[3] + e[5];
				this.x = t, this.y = n;
			}, e.CreatePoint = function(t) {
				var n = e.ToNumberArray(t);
				return new e.Point(n[0], n[1]);
			}, e.CreatePath = function(t) {
				for (var n = e.ToNumberArray(t), r = [], i = 0; i < n.length; i += 2) r.push(new e.Point(n[i], n[i + 1]));
				return r;
			}, e.BoundingBox = function(e, t, n, r) {
				this.x1 = NaN, this.y1 = NaN, this.x2 = NaN, this.y2 = NaN, this.x = function() {
					return this.x1;
				}, this.y = function() {
					return this.y1;
				}, this.width = function() {
					return this.x2 - this.x1;
				}, this.height = function() {
					return this.y2 - this.y1;
				}, this.addPoint = function(e, t) {
					e != null && ((isNaN(this.x1) || isNaN(this.x2)) && (this.x1 = e, this.x2 = e), e < this.x1 && (this.x1 = e), e > this.x2 && (this.x2 = e)), t != null && ((isNaN(this.y1) || isNaN(this.y2)) && (this.y1 = t, this.y2 = t), t < this.y1 && (this.y1 = t), t > this.y2 && (this.y2 = t));
				}, this.addX = function(e) {
					this.addPoint(e, null);
				}, this.addY = function(e) {
					this.addPoint(null, e);
				}, this.addBoundingBox = function(e) {
					this.addPoint(e.x1, e.y1), this.addPoint(e.x2, e.y2);
				}, this.addQuadraticCurve = function(e, t, n, r, i, a) {
					var o = e + 2 / 3 * (n - e), s = t + 2 / 3 * (r - t), c = o + 1 / 3 * (i - e), l = s + 1 / 3 * (a - t);
					this.addBezierCurve(e, t, o, c, s, l, i, a);
				}, this.addBezierCurve = function(e, t, n, r, i, a, o, s) {
					var c = [e, t], l = [n, r], u = [i, a], d = [o, s];
					this.addPoint(c[0], c[1]), this.addPoint(d[0], d[1]);
					for (var f = 0; f <= 1; f++) {
						var p = function(e) {
							return (1 - e) ** 3 * c[f] + 3 * (1 - e) ** 2 * e * l[f] + 3 * (1 - e) * e ** 2 * u[f] + e ** 3 * d[f];
						}, m = 6 * c[f] - 12 * l[f] + 6 * u[f], h = -3 * c[f] + 9 * l[f] - 9 * u[f] + 3 * d[f], g = 3 * l[f] - 3 * c[f];
						if (h == 0) {
							if (m == 0) continue;
							var _ = -g / m;
							0 < _ && _ < 1 && (f == 0 && this.addX(p(_)), f == 1 && this.addY(p(_)));
						} else {
							var v = m ** 2 - 4 * g * h;
							if (!(v < 0)) {
								var y = (-m + Math.sqrt(v)) / (2 * h);
								0 < y && y < 1 && (f == 0 && this.addX(p(y)), f == 1 && this.addY(p(y)));
								var b = (-m - Math.sqrt(v)) / (2 * h);
								0 < b && b < 1 && (f == 0 && this.addX(p(b)), f == 1 && this.addY(p(b)));
							}
						}
					}
				}, this.isPointInBox = function(e, t) {
					return this.x1 <= e && e <= this.x2 && this.y1 <= t && t <= this.y2;
				}, this.addPoint(e, t), this.addPoint(n, r);
			}, e.Transform = function(t) {
				var n = this;
				this.Type = {}, this.Type.translate = function(t) {
					this.p = e.CreatePoint(t), this.apply = function(e) {
						e.translate(this.p.x || 0, this.p.y || 0);
					}, this.unapply = function(e) {
						e.translate(-1 * this.p.x || 0, -1 * this.p.y || 0);
					}, this.applyToPoint = function(e) {
						e.applyTransform([
							1,
							0,
							0,
							1,
							this.p.x || 0,
							this.p.y || 0
						]);
					};
				}, this.Type.rotate = function(t) {
					var n = e.ToNumberArray(t);
					this.angle = new e.Property("angle", n[0]), this.cx = n[1] || 0, this.cy = n[2] || 0, this.apply = function(e) {
						e.translate(this.cx, this.cy), e.rotate(this.angle.toRadians()), e.translate(-this.cx, -this.cy);
					}, this.unapply = function(e) {
						e.translate(this.cx, this.cy), e.rotate(-1 * this.angle.toRadians()), e.translate(-this.cx, -this.cy);
					}, this.applyToPoint = function(e) {
						var t = this.angle.toRadians();
						e.applyTransform([
							1,
							0,
							0,
							1,
							this.p.x || 0,
							this.p.y || 0
						]), e.applyTransform([
							Math.cos(t),
							Math.sin(t),
							-Math.sin(t),
							Math.cos(t),
							0,
							0
						]), e.applyTransform([
							1,
							0,
							0,
							1,
							-this.p.x || 0,
							-this.p.y || 0
						]);
					};
				}, this.Type.scale = function(t) {
					this.p = e.CreatePoint(t), this.apply = function(e) {
						e.scale(this.p.x || 1, this.p.y || this.p.x || 1);
					}, this.unapply = function(e) {
						e.scale(1 / this.p.x || 1, 1 / this.p.y || this.p.x || 1);
					}, this.applyToPoint = function(e) {
						e.applyTransform([
							this.p.x || 0,
							0,
							0,
							this.p.y || 0,
							0,
							0
						]);
					};
				}, this.Type.matrix = function(t) {
					this.m = e.ToNumberArray(t), this.apply = function(e) {
						e.transform(this.m[0], this.m[1], this.m[2], this.m[3], this.m[4], this.m[5]);
					}, this.applyToPoint = function(e) {
						e.applyTransform(this.m);
					};
				}, this.Type.SkewBase = function(t) {
					this.base = n.Type.matrix, this.base(t), this.angle = new e.Property("angle", t);
				}, this.Type.SkewBase.prototype = new this.Type.matrix(), this.Type.skewX = function(e) {
					this.base = n.Type.SkewBase, this.base(e), this.m = [
						1,
						0,
						Math.tan(this.angle.toRadians()),
						1,
						0,
						0
					];
				}, this.Type.skewX.prototype = new this.Type.SkewBase(), this.Type.skewY = function(e) {
					this.base = n.Type.SkewBase, this.base(e), this.m = [
						1,
						Math.tan(this.angle.toRadians()),
						0,
						1,
						0,
						0
					];
				}, this.Type.skewY.prototype = new this.Type.SkewBase(), this.transforms = [], this.apply = function(e) {
					for (var t = 0; t < this.transforms.length; t++) this.transforms[t].apply(e);
				}, this.unapply = function(e) {
					for (var t = this.transforms.length - 1; t >= 0; t--) this.transforms[t].unapply(e);
				}, this.applyToPoint = function(e) {
					for (var t = 0; t < this.transforms.length; t++) this.transforms[t].applyToPoint(e);
				};
				for (var r = e.trim(e.compressSpaces(t)).replace(/\)(\s?,\s?)/g, ") ").split(/\s(?=[a-z])/), i = 0; i < r.length; i++) {
					var a = e.trim(r[i].split("(")[0]), o = r[i].split("(")[1].replace(")", ""), s = new this.Type[a](o);
					s.type = a, this.transforms.push(s);
				}
			}, e.AspectRatio = function(t, n, r, i, a, o, s, c, l, u) {
				n = e.compressSpaces(n), n = n.replace(/^defer\s/, "");
				var d = n.split(" ")[0] || "xMidYMid", f = n.split(" ")[1] || "meet", p = r / i, m = a / o, h = Math.min(p, m), g = Math.max(p, m);
				f == "meet" && (i *= h, o *= h), f == "slice" && (i *= g, o *= g), l = new e.Property("refX", l), u = new e.Property("refY", u), l.hasValue() && u.hasValue() ? t.translate(-h * l.toPixels("x"), -h * u.toPixels("y")) : (d.match(/^xMid/) && (f == "meet" && h == m || f == "slice" && g == m) && t.translate(r / 2 - i / 2, 0), d.match(/YMid$/) && (f == "meet" && h == p || f == "slice" && g == p) && t.translate(0, a / 2 - o / 2), d.match(/^xMax/) && (f == "meet" && h == m || f == "slice" && g == m) && t.translate(r - i, 0), d.match(/YMax$/) && (f == "meet" && h == p || f == "slice" && g == p) && t.translate(0, a - o)), d == "none" ? t.scale(p, m) : f == "meet" ? t.scale(h, h) : f == "slice" && t.scale(g, g), t.translate(s == null ? 0 : -s, c == null ? 0 : -c);
			}, e.Element = {}, e.EmptyProperty = new e.Property("EMPTY", ""), e.Element.ElementBase = function(t) {
				if (this.attributes = {}, this.styles = {}, this.children = [], this.attribute = function(t, n) {
					var r = this.attributes[t];
					return r ?? (n == 1 && (r = new e.Property(t, ""), this.attributes[t] = r), r || e.EmptyProperty);
				}, this.getHrefAttribute = function() {
					for (var t in this.attributes) if (t.match(/:href$/)) return this.attributes[t];
					return e.EmptyProperty;
				}, this.style = function(t, n) {
					var r = this.styles[t];
					if (r != null) return r;
					var i = this.attribute(t);
					if (i != null && i.hasValue()) return this.styles[t] = i, i;
					var a = this.parent;
					if (a != null) {
						var o = a.style(t);
						if (o != null && o.hasValue()) return o;
					}
					return n == 1 && (r = new e.Property(t, ""), this.styles[t] = r), r || e.EmptyProperty;
				}, this.render = function(e) {
					if (this.style("display").value != "none" && this.attribute("visibility").value != "hidden") {
						if (e.save(), this.attribute("mask").hasValue()) {
							var t = this.attribute("mask").getDefinition();
							t != null && t.apply(e, this);
						} else if (this.style("filter").hasValue()) {
							var n = this.style("filter").getDefinition();
							n != null && n.apply(e, this);
						} else this.setContext(e), this.renderChildren(e), this.clearContext(e);
						e.restore();
					}
				}, this.setContext = function(e) {}, this.clearContext = function(e) {}, this.renderChildren = function(e) {
					for (var t = 0; t < this.children.length; t++) this.children[t].render(e);
				}, this.addChild = function(t, n) {
					var r = t;
					n && (r = e.CreateElement(t)), r.parent = this, this.children.push(r);
				}, t != null && t.nodeType == 1) {
					for (var n = 0; n < t.childNodes.length; n++) {
						var r = t.childNodes[n];
						if (r.nodeType == 1 && this.addChild(r, !0), this.captureTextNodes && r.nodeType == 3) {
							var i = r.nodeValue || r.text || "";
							e.trim(e.compressSpaces(i)) != "" && this.addChild(new e.Element.tspan(r), !1);
						}
					}
					for (var n = 0; n < t.attributes.length; n++) {
						var a = t.attributes[n];
						this.attributes[a.nodeName] = new e.Property(a.nodeName, a.nodeValue);
					}
					var o = e.Styles[t.nodeName];
					if (o != null) for (var s in o) this.styles[s] = o[s];
					if (this.attribute("class").hasValue()) for (var c = e.compressSpaces(this.attribute("class").value).split(" "), l = 0; l < c.length; l++) {
						if (o = e.Styles["." + c[l]], o != null) for (var s in o) this.styles[s] = o[s];
						if (o = e.Styles[t.nodeName + "." + c[l]], o != null) for (var s in o) this.styles[s] = o[s];
					}
					if (this.attribute("id").hasValue()) {
						var o = e.Styles["#" + this.attribute("id").value];
						if (o != null) for (var s in o) this.styles[s] = o[s];
					}
					if (this.attribute("style").hasValue()) {
						for (var o = this.attribute("style").value.split(";"), n = 0; n < o.length; n++) if (e.trim(o[n]) != "") {
							var u = o[n].split(":"), s = e.trim(u[0]), d = e.trim(u[1]);
							this.styles[s] = new e.Property(s, d);
						}
					}
					this.attribute("id").hasValue() && (e.Definitions[this.attribute("id").value] ?? (e.Definitions[this.attribute("id").value] = this));
				}
			}, e.Element.RenderedElementBase = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.setContext = function(t) {
					if (this.style("fill").isUrlDefinition()) {
						var n = this.style("fill").getFillStyleDefinition(this, this.style("fill-opacity"));
						n != null && (t.fillStyle = n);
					} else if (this.style("fill").hasValue()) {
						var r = this.style("fill");
						r.value == "currentColor" && (r.value = this.style("color").value), t.fillStyle = r.value == "none" ? "rgba(0,0,0,0)" : r.value;
					}
					if (this.style("fill-opacity").hasValue()) {
						var r = new e.Property("fill", t.fillStyle);
						r = r.addOpacity(this.style("fill-opacity").value), t.fillStyle = r.value;
					}
					if (this.style("stroke").isUrlDefinition()) {
						var n = this.style("stroke").getFillStyleDefinition(this, this.style("stroke-opacity"));
						n != null && (t.strokeStyle = n);
					} else if (this.style("stroke").hasValue()) {
						var i = this.style("stroke");
						i.value == "currentColor" && (i.value = this.style("color").value), t.strokeStyle = i.value == "none" ? "rgba(0,0,0,0)" : i.value;
					}
					if (this.style("stroke-opacity").hasValue()) {
						var i = new e.Property("stroke", t.strokeStyle);
						i = i.addOpacity(this.style("stroke-opacity").value), t.strokeStyle = i.value;
					}
					if (this.style("stroke-width").hasValue()) {
						var a = this.style("stroke-width").toPixels();
						t.lineWidth = a == 0 ? .001 : a;
					}
					if (this.style("stroke-linecap").hasValue() && (t.lineCap = this.style("stroke-linecap").value), this.style("stroke-linejoin").hasValue() && (t.lineJoin = this.style("stroke-linejoin").value), this.style("stroke-miterlimit").hasValue() && (t.miterLimit = this.style("stroke-miterlimit").value), this.style("stroke-dasharray").hasValue()) {
						var o = e.ToNumberArray(this.style("stroke-dasharray").value);
						t.setLineDash === void 0 ? t.webkitLineDash === void 0 ? t.mozDash !== void 0 && (t.mozDash = o) : t.webkitLineDash = o : t.setLineDash(o);
						var s = this.style("stroke-dashoffset").numValueOrDefault(1);
						t.lineDashOffset === void 0 ? t.webkitLineDashOffset === void 0 ? t.mozDashOffset !== void 0 && (t.mozDashOffset = s) : t.webkitLineDashOffset = s : t.lineDashOffset = s;
					}
					if (t.font !== void 0 && (t.font = e.Font.CreateFont(this.style("font-style").value, this.style("font-variant").value, this.style("font-weight").value, this.style("font-size").hasValue() ? this.style("font-size").toPixels() + "px" : "", this.style("font-family").value).toString()), this.attribute("transform").hasValue() && new e.Transform(this.attribute("transform").value).apply(t), this.style("clip-path").hasValue()) {
						var c = this.style("clip-path").getDefinition();
						c != null && c.apply(t);
					}
					this.style("opacity").hasValue() && (t.globalAlpha = this.style("opacity").numValue());
				};
			}, e.Element.RenderedElementBase.prototype = new e.Element.ElementBase(), e.Element.PathElementBase = function(t) {
				this.base = e.Element.RenderedElementBase, this.base(t), this.path = function(t) {
					return t != null && t.beginPath(), new e.BoundingBox();
				}, this.renderChildren = function(t) {
					this.path(t), e.Mouse.checkPath(this, t), t.fillStyle != "" && (this.attribute("fill-rule").hasValue() ? t.fill(this.attribute("fill-rule").value) : t.fill()), t.strokeStyle != "" && t.stroke();
					var n = this.getMarkers();
					if (n != null) {
						if (this.style("marker-start").isUrlDefinition()) {
							var r = this.style("marker-start").getDefinition();
							r.render(t, n[0][0], n[0][1]);
						}
						if (this.style("marker-mid").isUrlDefinition()) for (var r = this.style("marker-mid").getDefinition(), i = 1; i < n.length - 1; i++) r.render(t, n[i][0], n[i][1]);
						if (this.style("marker-end").isUrlDefinition()) {
							var r = this.style("marker-end").getDefinition();
							r.render(t, n[n.length - 1][0], n[n.length - 1][1]);
						}
					}
				}, this.getBoundingBox = function() {
					return this.path();
				}, this.getMarkers = function() {
					return null;
				};
			}, e.Element.PathElementBase.prototype = new e.Element.RenderedElementBase(), e.Element.svg = function(t) {
				this.base = e.Element.RenderedElementBase, this.base(t), this.baseClearContext = this.clearContext, this.clearContext = function(t) {
					this.baseClearContext(t), e.ViewPort.RemoveCurrent();
				}, this.baseSetContext = this.setContext, this.setContext = function(t) {
					t.strokeStyle = "rgba(0,0,0,0)", t.lineCap = "butt", t.lineJoin = "miter", t.miterLimit = 4, this.baseSetContext(t), this.attribute("x").hasValue() || (this.attribute("x", !0).value = 0), this.attribute("y").hasValue() || (this.attribute("y", !0).value = 0), t.translate(this.attribute("x").toPixels("x"), this.attribute("y").toPixels("y"));
					var n = e.ViewPort.width(), r = e.ViewPort.height();
					if (this.attribute("width").hasValue() || (this.attribute("width", !0).value = "100%"), this.attribute("height").hasValue() || (this.attribute("height", !0).value = "100%"), this.root === void 0) {
						n = this.attribute("width").toPixels("x"), r = this.attribute("height").toPixels("y");
						var i = 0, a = 0;
						this.attribute("refX").hasValue() && this.attribute("refY").hasValue() && (i = -this.attribute("refX").toPixels("x"), a = -this.attribute("refY").toPixels("y")), t.beginPath(), t.moveTo(i, a), t.lineTo(n, a), t.lineTo(n, r), t.lineTo(i, r), t.closePath(), t.clip();
					}
					if (e.ViewPort.SetCurrent(n, r), this.attribute("viewBox").hasValue()) {
						var o = e.ToNumberArray(this.attribute("viewBox").value), s = o[0], c = o[1];
						n = o[2], r = o[3], e.AspectRatio(t, this.attribute("preserveAspectRatio").value, e.ViewPort.width(), n, e.ViewPort.height(), r, s, c, this.attribute("refX").value, this.attribute("refY").value), e.ViewPort.RemoveCurrent(), e.ViewPort.SetCurrent(o[2], o[3]);
					}
				};
			}, e.Element.svg.prototype = new e.Element.RenderedElementBase(), e.Element.rect = function(t) {
				this.base = e.Element.PathElementBase, this.base(t), this.path = function(t) {
					var n = this.attribute("x").toPixels("x"), r = this.attribute("y").toPixels("y"), i = this.attribute("width").toPixels("x"), a = this.attribute("height").toPixels("y"), o = this.attribute("rx").toPixels("x"), s = this.attribute("ry").toPixels("y");
					return this.attribute("rx").hasValue() && !this.attribute("ry").hasValue() && (s = o), this.attribute("ry").hasValue() && !this.attribute("rx").hasValue() && (o = s), o = Math.min(o, i / 2), s = Math.min(s, a / 2), t != null && (t.beginPath(), t.moveTo(n + o, r), t.lineTo(n + i - o, r), t.quadraticCurveTo(n + i, r, n + i, r + s), t.lineTo(n + i, r + a - s), t.quadraticCurveTo(n + i, r + a, n + i - o, r + a), t.lineTo(n + o, r + a), t.quadraticCurveTo(n, r + a, n, r + a - s), t.lineTo(n, r + s), t.quadraticCurveTo(n, r, n + o, r), t.closePath()), new e.BoundingBox(n, r, n + i, r + a);
				};
			}, e.Element.rect.prototype = new e.Element.PathElementBase(), e.Element.circle = function(t) {
				this.base = e.Element.PathElementBase, this.base(t), this.path = function(t) {
					var n = this.attribute("cx").toPixels("x"), r = this.attribute("cy").toPixels("y"), i = this.attribute("r").toPixels();
					return t != null && (t.beginPath(), t.arc(n, r, i, 0, Math.PI * 2, !0), t.closePath()), new e.BoundingBox(n - i, r - i, n + i, r + i);
				};
			}, e.Element.circle.prototype = new e.Element.PathElementBase(), e.Element.ellipse = function(t) {
				this.base = e.Element.PathElementBase, this.base(t), this.path = function(t) {
					var n = 4 * ((Math.sqrt(2) - 1) / 3), r = this.attribute("rx").toPixels("x"), i = this.attribute("ry").toPixels("y"), a = this.attribute("cx").toPixels("x"), o = this.attribute("cy").toPixels("y");
					return t != null && (t.beginPath(), t.moveTo(a, o - i), t.bezierCurveTo(a + n * r, o - i, a + r, o - n * i, a + r, o), t.bezierCurveTo(a + r, o + n * i, a + n * r, o + i, a, o + i), t.bezierCurveTo(a - n * r, o + i, a - r, o + n * i, a - r, o), t.bezierCurveTo(a - r, o - n * i, a - n * r, o - i, a, o - i), t.closePath()), new e.BoundingBox(a - r, o - i, a + r, o + i);
				};
			}, e.Element.ellipse.prototype = new e.Element.PathElementBase(), e.Element.line = function(t) {
				this.base = e.Element.PathElementBase, this.base(t), this.getPoints = function() {
					return [new e.Point(this.attribute("x1").toPixels("x"), this.attribute("y1").toPixels("y")), new e.Point(this.attribute("x2").toPixels("x"), this.attribute("y2").toPixels("y"))];
				}, this.path = function(t) {
					var n = this.getPoints();
					return t != null && (t.beginPath(), t.moveTo(n[0].x, n[0].y), t.lineTo(n[1].x, n[1].y)), new e.BoundingBox(n[0].x, n[0].y, n[1].x, n[1].y);
				}, this.getMarkers = function() {
					var e = this.getPoints(), t = e[0].angleTo(e[1]);
					return [[e[0], t], [e[1], t]];
				};
			}, e.Element.line.prototype = new e.Element.PathElementBase(), e.Element.polyline = function(t) {
				this.base = e.Element.PathElementBase, this.base(t), this.points = e.CreatePath(this.attribute("points").value), this.path = function(t) {
					var n = new e.BoundingBox(this.points[0].x, this.points[0].y);
					t != null && (t.beginPath(), t.moveTo(this.points[0].x, this.points[0].y));
					for (var r = 1; r < this.points.length; r++) n.addPoint(this.points[r].x, this.points[r].y), t != null && t.lineTo(this.points[r].x, this.points[r].y);
					return n;
				}, this.getMarkers = function() {
					for (var e = [], t = 0; t < this.points.length - 1; t++) e.push([this.points[t], this.points[t].angleTo(this.points[t + 1])]);
					return e.push([this.points[this.points.length - 1], e[e.length - 1][1]]), e;
				};
			}, e.Element.polyline.prototype = new e.Element.PathElementBase(), e.Element.polygon = function(t) {
				this.base = e.Element.polyline, this.base(t), this.basePath = this.path, this.path = function(e) {
					var t = this.basePath(e);
					return e != null && (e.lineTo(this.points[0].x, this.points[0].y), e.closePath()), t;
				};
			}, e.Element.polygon.prototype = new e.Element.polyline(), e.Element.path = function(t) {
				this.base = e.Element.PathElementBase, this.base(t);
				var n = this.attribute("d").value;
				n = n.replace(/,/gm, " "), n = n.replace(/([MmZzLlHhVvCcSsQqTtAa])([MmZzLlHhVvCcSsQqTtAa])/gm, "$1 $2"), n = n.replace(/([MmZzLlHhVvCcSsQqTtAa])([MmZzLlHhVvCcSsQqTtAa])/gm, "$1 $2"), n = n.replace(/([MmZzLlHhVvCcSsQqTtAa])([^\s])/gm, "$1 $2"), n = n.replace(/([^\s])([MmZzLlHhVvCcSsQqTtAa])/gm, "$1 $2"), n = n.replace(/([0-9])([+\-])/gm, "$1 $2"), n = n.replace(/(\.[0-9]*)(\.)/gm, "$1 $2"), n = n.replace(/([Aa](\s+[0-9]+){3})\s+([01])\s*([01])/gm, "$1 $3 $4 "), n = e.compressSpaces(n), n = e.trim(n), this.PathParser = new (function(t) {
					this.tokens = t.split(" "), this.reset = function() {
						this.i = -1, this.command = "", this.previousCommand = "", this.start = new e.Point(0, 0), this.control = new e.Point(0, 0), this.current = new e.Point(0, 0), this.points = [], this.angles = [];
					}, this.isEnd = function() {
						return this.i >= this.tokens.length - 1;
					}, this.isCommandOrEnd = function() {
						return this.isEnd() ? !0 : this.tokens[this.i + 1].match(/^[A-Za-z]$/) != null;
					}, this.isRelativeCommand = function() {
						switch (this.command) {
							case "m":
							case "l":
							case "h":
							case "v":
							case "c":
							case "s":
							case "q":
							case "t":
							case "a":
							case "z": return !0;
						}
						return !1;
					}, this.getToken = function() {
						return this.i++, this.tokens[this.i];
					}, this.getScalar = function() {
						return parseFloat(this.getToken());
					}, this.nextCommand = function() {
						this.previousCommand = this.command, this.command = this.getToken();
					}, this.getPoint = function() {
						var t = new e.Point(this.getScalar(), this.getScalar());
						return this.makeAbsolute(t);
					}, this.getAsControlPoint = function() {
						var e = this.getPoint();
						return this.control = e, e;
					}, this.getAsCurrentPoint = function() {
						var e = this.getPoint();
						return this.current = e, e;
					}, this.getReflectedControlPoint = function() {
						return this.previousCommand.toLowerCase() != "c" && this.previousCommand.toLowerCase() != "s" && this.previousCommand.toLowerCase() != "q" && this.previousCommand.toLowerCase() != "t" ? this.current : new e.Point(2 * this.current.x - this.control.x, 2 * this.current.y - this.control.y);
					}, this.makeAbsolute = function(e) {
						return this.isRelativeCommand() && (e.x += this.current.x, e.y += this.current.y), e;
					}, this.addMarker = function(e, t, n) {
						n != null && this.angles.length > 0 && this.angles[this.angles.length - 1] == null && (this.angles[this.angles.length - 1] = this.points[this.points.length - 1].angleTo(n)), this.addMarkerAngle(e, t == null ? null : t.angleTo(e));
					}, this.addMarkerAngle = function(e, t) {
						this.points.push(e), this.angles.push(t);
					}, this.getMarkerPoints = function() {
						return this.points;
					}, this.getMarkerAngles = function() {
						for (var e = 0; e < this.angles.length; e++) if (this.angles[e] == null) {
							for (var t = e + 1; t < this.angles.length; t++) if (this.angles[t] != null) {
								this.angles[e] = this.angles[t];
								break;
							}
						}
						return this.angles;
					};
				})(n), this.path = function(t) {
					var n = this.PathParser;
					n.reset();
					var r = new e.BoundingBox();
					for (t != null && t.beginPath(); !n.isEnd();) switch (n.nextCommand(), n.command) {
						case "M":
						case "m":
							var i = n.getAsCurrentPoint();
							for (n.addMarker(i), r.addPoint(i.x, i.y), t != null && t.moveTo(i.x, i.y), n.start = n.current; !n.isCommandOrEnd();) {
								var i = n.getAsCurrentPoint();
								n.addMarker(i, n.start), r.addPoint(i.x, i.y), t != null && t.lineTo(i.x, i.y);
							}
							break;
						case "L":
						case "l":
							for (; !n.isCommandOrEnd();) {
								var a = n.current, i = n.getAsCurrentPoint();
								n.addMarker(i, a), r.addPoint(i.x, i.y), t != null && t.lineTo(i.x, i.y);
							}
							break;
						case "H":
						case "h":
							for (; !n.isCommandOrEnd();) {
								var o = new e.Point((n.isRelativeCommand() ? n.current.x : 0) + n.getScalar(), n.current.y);
								n.addMarker(o, n.current), n.current = o, r.addPoint(n.current.x, n.current.y), t != null && t.lineTo(n.current.x, n.current.y);
							}
							break;
						case "V":
						case "v":
							for (; !n.isCommandOrEnd();) {
								var o = new e.Point(n.current.x, (n.isRelativeCommand() ? n.current.y : 0) + n.getScalar());
								n.addMarker(o, n.current), n.current = o, r.addPoint(n.current.x, n.current.y), t != null && t.lineTo(n.current.x, n.current.y);
							}
							break;
						case "C":
						case "c":
							for (; !n.isCommandOrEnd();) {
								var s = n.current, c = n.getPoint(), l = n.getAsControlPoint(), u = n.getAsCurrentPoint();
								n.addMarker(u, l, c), r.addBezierCurve(s.x, s.y, c.x, c.y, l.x, l.y, u.x, u.y), t != null && t.bezierCurveTo(c.x, c.y, l.x, l.y, u.x, u.y);
							}
							break;
						case "S":
						case "s":
							for (; !n.isCommandOrEnd();) {
								var s = n.current, c = n.getReflectedControlPoint(), l = n.getAsControlPoint(), u = n.getAsCurrentPoint();
								n.addMarker(u, l, c), r.addBezierCurve(s.x, s.y, c.x, c.y, l.x, l.y, u.x, u.y), t != null && t.bezierCurveTo(c.x, c.y, l.x, l.y, u.x, u.y);
							}
							break;
						case "Q":
						case "q":
							for (; !n.isCommandOrEnd();) {
								var s = n.current, l = n.getAsControlPoint(), u = n.getAsCurrentPoint();
								n.addMarker(u, l, l), r.addQuadraticCurve(s.x, s.y, l.x, l.y, u.x, u.y), t != null && t.quadraticCurveTo(l.x, l.y, u.x, u.y);
							}
							break;
						case "T":
						case "t":
							for (; !n.isCommandOrEnd();) {
								var s = n.current, l = n.getReflectedControlPoint();
								n.control = l;
								var u = n.getAsCurrentPoint();
								n.addMarker(u, l, l), r.addQuadraticCurve(s.x, s.y, l.x, l.y, u.x, u.y), t != null && t.quadraticCurveTo(l.x, l.y, u.x, u.y);
							}
							break;
						case "A":
						case "a":
							for (; !n.isCommandOrEnd();) {
								var s = n.current, d = n.getScalar(), f = n.getScalar(), p = n.getScalar() * (Math.PI / 180), m = n.getScalar(), h = n.getScalar(), u = n.getAsCurrentPoint(), g = new e.Point(Math.cos(p) * (s.x - u.x) / 2 + Math.sin(p) * (s.y - u.y) / 2, -Math.sin(p) * (s.x - u.x) / 2 + Math.cos(p) * (s.y - u.y) / 2), _ = g.x ** 2 / d ** 2 + g.y ** 2 / f ** 2;
								_ > 1 && (d *= Math.sqrt(_), f *= Math.sqrt(_));
								var v = (m == h ? -1 : 1) * Math.sqrt((d ** 2 * f ** 2 - d ** 2 * g.y ** 2 - f ** 2 * g.x ** 2) / (d ** 2 * g.y ** 2 + f ** 2 * g.x ** 2));
								isNaN(v) && (v = 0);
								var y = new e.Point(v * d * g.y / f, v * -f * g.x / d), b = new e.Point((s.x + u.x) / 2 + Math.cos(p) * y.x - Math.sin(p) * y.y, (s.y + u.y) / 2 + Math.sin(p) * y.x + Math.cos(p) * y.y), x = function(e) {
									return Math.sqrt(e[0] ** 2 + e[1] ** 2);
								}, S = function(e, t) {
									return (e[0] * t[0] + e[1] * t[1]) / (x(e) * x(t));
								}, C = function(e, t) {
									return (e[0] * t[1] < e[1] * t[0] ? -1 : 1) * Math.acos(S(e, t));
								}, w = C([1, 0], [(g.x - y.x) / d, (g.y - y.y) / f]), T = [(g.x - y.x) / d, (g.y - y.y) / f], E = [(-g.x - y.x) / d, (-g.y - y.y) / f], D = C(T, E);
								S(T, E) <= -1 && (D = Math.PI), S(T, E) >= 1 && (D = 0);
								var O = 1 - h ? 1 : -1, k = w + D / 2 * O, A = new e.Point(b.x + d * Math.cos(k), b.y + f * Math.sin(k));
								if (n.addMarkerAngle(A, k - O * Math.PI / 2), n.addMarkerAngle(u, k - O * Math.PI), r.addPoint(u.x, u.y), t != null) {
									var S = d > f ? d : f, j = d > f ? 1 : d / f, M = d > f ? f / d : 1;
									t.translate(b.x, b.y), t.rotate(p), t.scale(j, M), t.arc(0, 0, S, w, w + D, 1 - h), t.scale(1 / j, 1 / M), t.rotate(-p), t.translate(-b.x, -b.y);
								}
							}
							break;
						case "Z":
						case "z": t != null && t.closePath(), n.current = n.start;
					}
					return r;
				}, this.getMarkers = function() {
					for (var e = this.PathParser.getMarkerPoints(), t = this.PathParser.getMarkerAngles(), n = [], r = 0; r < e.length; r++) n.push([e[r], t[r]]);
					return n;
				};
			}, e.Element.path.prototype = new e.Element.PathElementBase(), e.Element.pattern = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.createPattern = function(t, n) {
					var r = this.attribute("width").toPixels("x", !0), i = this.attribute("height").toPixels("y", !0), a = new e.Element.svg();
					a.attributes.viewBox = new e.Property("viewBox", this.attribute("viewBox").value), a.attributes.width = new e.Property("width", r + "px"), a.attributes.height = new e.Property("height", i + "px"), a.attributes.transform = new e.Property("transform", this.attribute("patternTransform").value), a.children = this.children;
					var o = document.createElement("canvas");
					o.width = r, o.height = i;
					var s = o.getContext("2d");
					this.attribute("x").hasValue() && this.attribute("y").hasValue() && s.translate(this.attribute("x").toPixels("x", !0), this.attribute("y").toPixels("y", !0));
					for (var c = -1; c <= 1; c++) for (var l = -1; l <= 1; l++) s.save(), s.translate(c * o.width, l * o.height), a.render(s), s.restore();
					return t.createPattern(o, "repeat");
				};
			}, e.Element.pattern.prototype = new e.Element.ElementBase(), e.Element.marker = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.baseRender = this.render, this.render = function(t, n, r) {
					t.translate(n.x, n.y), this.attribute("orient").valueOrDefault("auto") == "auto" && t.rotate(r), this.attribute("markerUnits").valueOrDefault("strokeWidth") == "strokeWidth" && t.scale(t.lineWidth, t.lineWidth), t.save();
					var i = new e.Element.svg();
					i.attributes.viewBox = new e.Property("viewBox", this.attribute("viewBox").value), i.attributes.refX = new e.Property("refX", this.attribute("refX").value), i.attributes.refY = new e.Property("refY", this.attribute("refY").value), i.attributes.width = new e.Property("width", this.attribute("markerWidth").value), i.attributes.height = new e.Property("height", this.attribute("markerHeight").value), i.attributes.fill = new e.Property("fill", this.attribute("fill").valueOrDefault("black")), i.attributes.stroke = new e.Property("stroke", this.attribute("stroke").valueOrDefault("none")), i.children = this.children, i.render(t), t.restore(), this.attribute("markerUnits").valueOrDefault("strokeWidth") == "strokeWidth" && t.scale(1 / t.lineWidth, 1 / t.lineWidth), this.attribute("orient").valueOrDefault("auto") == "auto" && t.rotate(-r), t.translate(-n.x, -n.y);
				};
			}, e.Element.marker.prototype = new e.Element.ElementBase(), e.Element.defs = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.render = function(e) {};
			}, e.Element.defs.prototype = new e.Element.ElementBase(), e.Element.GradientBase = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.gradientUnits = this.attribute("gradientUnits").valueOrDefault("objectBoundingBox"), this.stops = [];
				for (var n = 0; n < this.children.length; n++) {
					var r = this.children[n];
					r.type == "stop" && this.stops.push(r);
				}
				this.getGradient = function() {}, this.createGradient = function(t, n, r) {
					var i = this;
					this.getHrefAttribute().hasValue() && (i = this.getHrefAttribute().getDefinition());
					var a = function(t) {
						return r.hasValue() ? new e.Property("color", t).addOpacity(r.value).value : t;
					}, o = this.getGradient(t, n);
					if (o == null) return a(i.stops[i.stops.length - 1].color);
					for (var s = 0; s < i.stops.length; s++) o.addColorStop(i.stops[s].offset, a(i.stops[s].color));
					if (this.attribute("gradientTransform").hasValue()) {
						var c = e.ViewPort.viewPorts[0], l = new e.Element.rect();
						l.attributes.x = new e.Property("x", -e.MAX_VIRTUAL_PIXELS / 3), l.attributes.y = new e.Property("y", -e.MAX_VIRTUAL_PIXELS / 3), l.attributes.width = new e.Property("width", e.MAX_VIRTUAL_PIXELS), l.attributes.height = new e.Property("height", e.MAX_VIRTUAL_PIXELS);
						var u = new e.Element.g();
						u.attributes.transform = new e.Property("transform", this.attribute("gradientTransform").value), u.children = [l];
						var d = new e.Element.svg();
						d.attributes.x = new e.Property("x", 0), d.attributes.y = new e.Property("y", 0), d.attributes.width = new e.Property("width", c.width), d.attributes.height = new e.Property("height", c.height), d.children = [u];
						var f = document.createElement("canvas");
						f.width = c.width, f.height = c.height;
						var p = f.getContext("2d");
						return p.fillStyle = o, d.render(p), p.createPattern(f, "no-repeat");
					}
					return o;
				};
			}, e.Element.GradientBase.prototype = new e.Element.ElementBase(), e.Element.linearGradient = function(t) {
				this.base = e.Element.GradientBase, this.base(t), this.getGradient = function(e, t) {
					var n = t.getBoundingBox();
					this.attribute("x1").hasValue() || this.attribute("y1").hasValue() || this.attribute("x2").hasValue() || this.attribute("y2").hasValue() || (this.attribute("x1", !0).value = 0, this.attribute("y1", !0).value = 0, this.attribute("x2", !0).value = 1, this.attribute("y2", !0).value = 0);
					var r = this.gradientUnits == "objectBoundingBox" ? n.x() + n.width() * this.attribute("x1").numValue() : this.attribute("x1").toPixels("x"), i = this.gradientUnits == "objectBoundingBox" ? n.y() + n.height() * this.attribute("y1").numValue() : this.attribute("y1").toPixels("y"), a = this.gradientUnits == "objectBoundingBox" ? n.x() + n.width() * this.attribute("x2").numValue() : this.attribute("x2").toPixels("x"), o = this.gradientUnits == "objectBoundingBox" ? n.y() + n.height() * this.attribute("y2").numValue() : this.attribute("y2").toPixels("y");
					return r == a && i == o ? null : e.createLinearGradient(r, i, a, o);
				};
			}, e.Element.linearGradient.prototype = new e.Element.GradientBase(), e.Element.radialGradient = function(t) {
				this.base = e.Element.GradientBase, this.base(t), this.getGradient = function(e, t) {
					var n = t.getBoundingBox();
					this.attribute("cx").hasValue() || (this.attribute("cx", !0).value = "50%"), this.attribute("cy").hasValue() || (this.attribute("cy", !0).value = "50%"), this.attribute("r").hasValue() || (this.attribute("r", !0).value = "50%");
					var r = this.gradientUnits == "objectBoundingBox" ? n.x() + n.width() * this.attribute("cx").numValue() : this.attribute("cx").toPixels("x"), i = this.gradientUnits == "objectBoundingBox" ? n.y() + n.height() * this.attribute("cy").numValue() : this.attribute("cy").toPixels("y"), a = r, o = i;
					this.attribute("fx").hasValue() && (a = this.gradientUnits == "objectBoundingBox" ? n.x() + n.width() * this.attribute("fx").numValue() : this.attribute("fx").toPixels("x")), this.attribute("fy").hasValue() && (o = this.gradientUnits == "objectBoundingBox" ? n.y() + n.height() * this.attribute("fy").numValue() : this.attribute("fy").toPixels("y"));
					var s = this.gradientUnits == "objectBoundingBox" ? (n.width() + n.height()) / 2 * this.attribute("r").numValue() : this.attribute("r").toPixels();
					return e.createRadialGradient(a, o, 0, r, i, s);
				};
			}, e.Element.radialGradient.prototype = new e.Element.GradientBase(), e.Element.stop = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.offset = this.attribute("offset").numValue(), this.offset < 0 && (this.offset = 0), this.offset > 1 && (this.offset = 1);
				var n = this.style("stop-color");
				this.style("stop-opacity").hasValue() && (n = n.addOpacity(this.style("stop-opacity").value)), this.color = n.value;
			}, e.Element.stop.prototype = new e.Element.ElementBase(), e.Element.AnimateBase = function(t) {
				this.base = e.Element.ElementBase, this.base(t), e.Animations.push(this), this.duration = 0, this.begin = this.attribute("begin").toMilliseconds(), this.maxDuration = this.begin + this.attribute("dur").toMilliseconds(), this.getProperty = function() {
					var e = this.attribute("attributeType").value, t = this.attribute("attributeName").value;
					return e == "CSS" ? this.parent.style(t, !0) : this.parent.attribute(t, !0);
				}, this.initialValue = null, this.initialUnits = "", this.removed = !1, this.calcValue = function() {
					return "";
				}, this.update = function(e) {
					if (this.initialValue ?? (this.initialValue = this.getProperty().value, this.initialUnits = this.getProperty().getUnits()), this.duration > this.maxDuration) {
						if (this.attribute("repeatCount").value == "indefinite" || this.attribute("repeatDur").value == "indefinite") this.duration = 0;
						else if (this.attribute("fill").valueOrDefault("remove") == "remove" && !this.removed) return this.removed = !0, this.getProperty().value = this.initialValue, !0;
						else return !1;
					}
					this.duration += e;
					var t = !1;
					if (this.begin < this.duration) {
						var n = this.calcValue();
						this.attribute("type").hasValue() && (n = this.attribute("type").value + "(" + n + ")"), this.getProperty().value = n, t = !0;
					}
					return t;
				}, this.from = this.attribute("from"), this.to = this.attribute("to"), this.values = this.attribute("values"), this.values.hasValue() && (this.values.value = this.values.value.split(";")), this.progress = function() {
					var t = { progress: (this.duration - this.begin) / (this.maxDuration - this.begin) };
					if (this.values.hasValue()) {
						var n = t.progress * (this.values.value.length - 1), r = Math.floor(n), i = Math.ceil(n);
						t.from = new e.Property("from", parseFloat(this.values.value[r])), t.to = new e.Property("to", parseFloat(this.values.value[i])), t.progress = (n - r) / (i - r);
					} else t.from = this.from, t.to = this.to;
					return t;
				};
			}, e.Element.AnimateBase.prototype = new e.Element.ElementBase(), e.Element.animate = function(t) {
				this.base = e.Element.AnimateBase, this.base(t), this.calcValue = function() {
					var e = this.progress();
					return e.from.numValue() + (e.to.numValue() - e.from.numValue()) * e.progress + this.initialUnits;
				};
			}, e.Element.animate.prototype = new e.Element.AnimateBase(), e.Element.animateColor = function(n) {
				this.base = e.Element.AnimateBase, this.base(n), this.calcValue = function() {
					var e = this.progress(), n = new t(e.from.value), r = new t(e.to.value);
					if (n.ok && r.ok) {
						var i = n.r + (r.r - n.r) * e.progress, a = n.g + (r.g - n.g) * e.progress, o = n.b + (r.b - n.b) * e.progress;
						return "rgb(" + parseInt(i, 10) + "," + parseInt(a, 10) + "," + parseInt(o, 10) + ")";
					}
					return this.attribute("from").value;
				};
			}, e.Element.animateColor.prototype = new e.Element.AnimateBase(), e.Element.animateTransform = function(t) {
				this.base = e.Element.AnimateBase, this.base(t), this.calcValue = function() {
					for (var t = this.progress(), n = e.ToNumberArray(t.from.value), r = e.ToNumberArray(t.to.value), i = "", a = 0; a < n.length; a++) i += n[a] + (r[a] - n[a]) * t.progress + " ";
					return i;
				};
			}, e.Element.animateTransform.prototype = new e.Element.animate(), e.Element.font = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.horizAdvX = this.attribute("horiz-adv-x").numValue(), this.isRTL = !1, this.isArabic = !1, this.fontFace = null, this.missingGlyph = null, this.glyphs = [];
				for (var n = 0; n < this.children.length; n++) {
					var r = this.children[n];
					r.type == "font-face" ? (this.fontFace = r, r.style("font-family").hasValue() && (e.Definitions[r.style("font-family").value] = this)) : r.type == "missing-glyph" ? this.missingGlyph = r : r.type == "glyph" && (r.arabicForm == "" ? this.glyphs[r.unicode] = r : (this.isRTL = !0, this.isArabic = !0, this.glyphs[r.unicode] === void 0 && (this.glyphs[r.unicode] = []), this.glyphs[r.unicode][r.arabicForm] = r));
				}
			}, e.Element.font.prototype = new e.Element.ElementBase(), e.Element.fontface = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.ascent = this.attribute("ascent").value, this.descent = this.attribute("descent").value, this.unitsPerEm = this.attribute("units-per-em").numValue();
			}, e.Element.fontface.prototype = new e.Element.ElementBase(), e.Element.missingglyph = function(t) {
				this.base = e.Element.path, this.base(t), this.horizAdvX = 0;
			}, e.Element.missingglyph.prototype = new e.Element.path(), e.Element.glyph = function(t) {
				this.base = e.Element.path, this.base(t), this.horizAdvX = this.attribute("horiz-adv-x").numValue(), this.unicode = this.attribute("unicode").value, this.arabicForm = this.attribute("arabic-form").value;
			}, e.Element.glyph.prototype = new e.Element.path(), e.Element.text = function(t) {
				this.captureTextNodes = !0, this.base = e.Element.RenderedElementBase, this.base(t), this.baseSetContext = this.setContext, this.setContext = function(e) {
					this.baseSetContext(e), this.style("dominant-baseline").hasValue() && (e.textBaseline = this.style("dominant-baseline").value), this.style("alignment-baseline").hasValue() && (e.textBaseline = this.style("alignment-baseline").value);
				}, this.getBoundingBox = function() {
					return new e.BoundingBox(this.attribute("x").toPixels("x"), this.attribute("y").toPixels("y"), 0, 0);
				}, this.renderChildren = function(e) {
					this.x = this.attribute("x").toPixels("x"), this.y = this.attribute("y").toPixels("y"), this.x += this.getAnchorDelta(e, this, 0);
					for (var t = 0; t < this.children.length; t++) this.renderChild(e, this, t);
				}, this.getAnchorDelta = function(e, t, n) {
					var r = this.style("text-anchor").valueOrDefault("start");
					if (r != "start") {
						for (var i = 0, a = n; a < t.children.length; a++) {
							var o = t.children[a];
							if (a > n && o.attribute("x").hasValue()) break;
							i += o.measureTextRecursive(e);
						}
						return -1 * (r == "end" ? i : i / 2);
					}
					return 0;
				}, this.renderChild = function(e, t, n) {
					var r = t.children[n];
					r.attribute("x").hasValue() ? r.x = r.attribute("x").toPixels("x") + this.getAnchorDelta(e, t, n) : (this.attribute("dx").hasValue() && (this.x += this.attribute("dx").toPixels("x")), r.attribute("dx").hasValue() && (this.x += r.attribute("dx").toPixels("x")), r.x = this.x), this.x = r.x + r.measureText(e), r.attribute("y").hasValue() ? r.y = r.attribute("y").toPixels("y") : (this.attribute("dy").hasValue() && (this.y += this.attribute("dy").toPixels("y")), r.attribute("dy").hasValue() && (this.y += r.attribute("dy").toPixels("y")), r.y = this.y), this.y = r.y, r.render(e);
					for (var n = 0; n < r.children.length; n++) this.renderChild(e, r, n);
				};
			}, e.Element.text.prototype = new e.Element.RenderedElementBase(), e.Element.TextElementBase = function(t) {
				this.base = e.Element.RenderedElementBase, this.base(t), this.getGlyph = function(e, t, n) {
					var r = t[n], i = null;
					if (e.isArabic) {
						var a = "isolated";
						(n == 0 || t[n - 1] == " ") && n < t.length - 2 && t[n + 1] != " " && (a = "terminal"), n > 0 && t[n - 1] != " " && n < t.length - 2 && t[n + 1] != " " && (a = "medial"), n > 0 && t[n - 1] != " " && (n == t.length - 1 || t[n + 1] == " ") && (a = "initial"), e.glyphs[r] !== void 0 && (i = e.glyphs[r][a], i == null && e.glyphs[r].type == "glyph" && (i = e.glyphs[r]));
					} else i = e.glyphs[r];
					return i ??= e.missingGlyph, i;
				}, this.renderChildren = function(t) {
					var n = this.parent.style("font-family").getDefinition();
					if (n != null) {
						var r = this.parent.style("font-size").numValueOrDefault(e.Font.Parse(e.ctx.font).fontSize), i = this.parent.style("font-style").valueOrDefault(e.Font.Parse(e.ctx.font).fontStyle), a = this.getText();
						n.isRTL && (a = a.split("").reverse().join(""));
						for (var o = e.ToNumberArray(this.parent.attribute("dx").value), s = 0; s < a.length; s++) {
							var c = this.getGlyph(n, a, s), l = r / n.fontFace.unitsPerEm;
							t.translate(this.x, this.y), t.scale(l, -l);
							var u = t.lineWidth;
							t.lineWidth = t.lineWidth * n.fontFace.unitsPerEm / r, i == "italic" && t.transform(1, 0, .4, 1, 0, 0), c.render(t), i == "italic" && t.transform(1, 0, -.4, 1, 0, 0), t.lineWidth = u, t.scale(1 / l, -1 / l), t.translate(-this.x, -this.y), this.x += r * (c.horizAdvX || n.horizAdvX) / n.fontFace.unitsPerEm, o[s] !== void 0 && !isNaN(o[s]) && (this.x += o[s]);
						}
					} else t.fillStyle != "" && t.fillText(e.compressSpaces(this.getText()), this.x, this.y), t.strokeStyle != "" && t.strokeText(e.compressSpaces(this.getText()), this.x, this.y);
				}, this.getText = function() {}, this.measureTextRecursive = function(e) {
					for (var t = this.measureText(e), n = 0; n < this.children.length; n++) t += this.children[n].measureTextRecursive(e);
					return t;
				}, this.measureText = function(t) {
					var n = this.parent.style("font-family").getDefinition();
					if (n != null) {
						var r = this.parent.style("font-size").numValueOrDefault(e.Font.Parse(e.ctx.font).fontSize), i = 0, a = this.getText();
						n.isRTL && (a = a.split("").reverse().join(""));
						for (var o = e.ToNumberArray(this.parent.attribute("dx").value), s = 0; s < a.length; s++) {
							var c = this.getGlyph(n, a, s);
							i += (c.horizAdvX || n.horizAdvX) * r / n.fontFace.unitsPerEm, o[s] !== void 0 && !isNaN(o[s]) && (i += o[s]);
						}
						return i;
					}
					var l = e.compressSpaces(this.getText());
					if (!t.measureText) return l.length * 10;
					t.save(), this.setContext(t);
					var u = t.measureText(l).width;
					return t.restore(), u;
				};
			}, e.Element.TextElementBase.prototype = new e.Element.RenderedElementBase(), e.Element.tspan = function(t) {
				this.captureTextNodes = !0, this.base = e.Element.TextElementBase, this.base(t), this.text = t.nodeValue || t.text || "", this.getText = function() {
					return this.text;
				};
			}, e.Element.tspan.prototype = new e.Element.TextElementBase(), e.Element.tref = function(t) {
				this.base = e.Element.TextElementBase, this.base(t), this.getText = function() {
					var e = this.getHrefAttribute().getDefinition();
					if (e != null) return e.children[0].getText();
				};
			}, e.Element.tref.prototype = new e.Element.TextElementBase(), e.Element.a = function(t) {
				this.base = e.Element.TextElementBase, this.base(t), this.hasText = !0;
				for (var n = 0; n < t.childNodes.length; n++) t.childNodes[n].nodeType != 3 && (this.hasText = !1);
				this.text = this.hasText ? t.childNodes[0].nodeValue : "", this.getText = function() {
					return this.text;
				}, this.baseRenderChildren = this.renderChildren, this.renderChildren = function(t) {
					if (this.hasText) {
						this.baseRenderChildren(t);
						var n = new e.Property("fontSize", e.Font.Parse(e.ctx.font).fontSize);
						e.Mouse.checkBoundingBox(this, new e.BoundingBox(this.x, this.y - n.toPixels("y"), this.x + this.measureText(t), this.y));
					} else {
						var r = new e.Element.g();
						r.children = this.children, r.parent = this, r.render(t);
					}
				}, this.onclick = function() {
					window.open(this.getHrefAttribute().value);
				}, this.onmousemove = function() {
					e.ctx.canvas.style.cursor = "pointer";
				};
			}, e.Element.a.prototype = new e.Element.TextElementBase(), e.Element.image = function(t) {
				this.base = e.Element.RenderedElementBase, this.base(t);
				var n = this.getHrefAttribute().value, r = n.match(/\.svg$/);
				if (e.Images.push(this), this.loaded = !1, r) this.img = e.ajax(n), this.loaded = !0;
				else {
					this.img = document.createElement("img");
					var i = this;
					this.img.onload = function() {
						i.loaded = !0;
					}, this.img.onerror = function() {
						typeof console < "u" && (console.log("ERROR: image \"" + n + "\" not found"), i.loaded = !0);
					}, this.img.src = n;
				}
				this.renderChildren = function(t) {
					var n = this.attribute("x").toPixels("x"), i = this.attribute("y").toPixels("y"), a = this.attribute("width").toPixels("x"), o = this.attribute("height").toPixels("y");
					a != 0 && o != 0 && (t.save(), r ? t.drawSvg(this.img, n, i, a, o) : (t.translate(n, i), e.AspectRatio(t, this.attribute("preserveAspectRatio").value, a, this.img.width, o, this.img.height, 0, 0), t.drawImage(this.img, 0, 0)), t.restore());
				}, this.getBoundingBox = function() {
					var t = this.attribute("x").toPixels("x"), n = this.attribute("y").toPixels("y"), r = this.attribute("width").toPixels("x"), i = this.attribute("height").toPixels("y");
					return new e.BoundingBox(t, n, t + r, n + i);
				};
			}, e.Element.image.prototype = new e.Element.RenderedElementBase(), e.Element.g = function(t) {
				this.base = e.Element.RenderedElementBase, this.base(t), this.getBoundingBox = function() {
					for (var t = new e.BoundingBox(), n = 0; n < this.children.length; n++) t.addBoundingBox(this.children[n].getBoundingBox());
					return t;
				};
			}, e.Element.g.prototype = new e.Element.RenderedElementBase(), e.Element.symbol = function(t) {
				this.base = e.Element.RenderedElementBase, this.base(t), this.baseSetContext = this.setContext, this.setContext = function(t) {
					if (this.baseSetContext(t), this.attribute("viewBox").hasValue()) {
						var n = e.ToNumberArray(this.attribute("viewBox").value), r = n[0], i = n[1];
						width = n[2], height = n[3], e.AspectRatio(t, this.attribute("preserveAspectRatio").value, this.attribute("width").toPixels("x"), width, this.attribute("height").toPixels("y"), height, r, i), e.ViewPort.SetCurrent(n[2], n[3]);
					}
				};
			}, e.Element.symbol.prototype = new e.Element.RenderedElementBase(), e.Element.style = function(t) {
				this.base = e.Element.ElementBase, this.base(t);
				for (var n = "", r = 0; r < t.childNodes.length; r++) n += t.childNodes[r].nodeValue;
				n = n.replace(/(\/\*([^*]|[\r\n]|(\*+([^*\/]|[\r\n])))*\*+\/)|(^[\s]*\/\/.*)/gm, ""), n = e.compressSpaces(n);
				for (var i = n.split("}"), r = 0; r < i.length; r++) if (e.trim(i[r]) != "") for (var a = i[r].split("{"), o = a[0].split(","), s = a[1].split(";"), c = 0; c < o.length; c++) {
					var l = e.trim(o[c]);
					if (l != "") {
						for (var u = {}, d = 0; d < s.length; d++) {
							var f = s[d].indexOf(":"), p = s[d].substr(0, f), m = s[d].substr(f + 1, s[d].length - f);
							p != null && m != null && (u[e.trim(p)] = new e.Property(e.trim(p), e.trim(m)));
						}
						if (e.Styles[l] = u, l == "@font-face") {
							for (var h = u["font-family"].value.replace(/"/g, ""), g = u.src.value.split(","), _ = 0; _ < g.length; _++) if (g[_].indexOf("format(\"svg\")") > 0) for (var v = g[_].indexOf("url"), y = g[_].indexOf(")", v), b = g[_].substr(v + 5, y - v - 6), x = e.parseXml(e.ajax(b)).getElementsByTagName("font"), S = 0; S < x.length; S++) {
								var C = e.CreateElement(x[S]);
								e.Definitions[h] = C;
							}
						}
					}
				}
			}, e.Element.style.prototype = new e.Element.ElementBase(), e.Element.use = function(t) {
				this.base = e.Element.RenderedElementBase, this.base(t), this.baseSetContext = this.setContext, this.setContext = function(e) {
					this.baseSetContext(e), this.attribute("x").hasValue() && e.translate(this.attribute("x").toPixels("x"), 0), this.attribute("y").hasValue() && e.translate(0, this.attribute("y").toPixels("y"));
				}, this.getDefinition = function() {
					var e = this.getHrefAttribute().getDefinition();
					return this.attribute("width").hasValue() && (e.attribute("width", !0).value = this.attribute("width").value), this.attribute("height").hasValue() && (e.attribute("height", !0).value = this.attribute("height").value), e;
				}, this.path = function(e) {
					var t = this.getDefinition();
					t != null && t.path(e);
				}, this.getBoundingBox = function() {
					var e = this.getDefinition();
					if (e != null) return e.getBoundingBox();
				}, this.renderChildren = function(e) {
					var t = this.getDefinition();
					if (t != null) {
						var n = t.parent;
						t.parent = null, t.render(e), t.parent = n;
					}
				};
			}, e.Element.use.prototype = new e.Element.RenderedElementBase(), e.Element.mask = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.apply = function(t, n) {
					var r = this.attribute("x").toPixels("x"), i = this.attribute("y").toPixels("y"), a = this.attribute("width").toPixels("x"), o = this.attribute("height").toPixels("y");
					if (a == 0 && o == 0) {
						for (var s = new e.BoundingBox(), c = 0; c < this.children.length; c++) s.addBoundingBox(this.children[c].getBoundingBox());
						var r = Math.floor(s.x1), i = Math.floor(s.y1), a = Math.floor(s.width()), o = Math.floor(s.height());
					}
					var l = n.attribute("mask").value;
					n.attribute("mask").value = "";
					var u = document.createElement("canvas");
					u.width = r + a, u.height = i + o;
					var d = u.getContext("2d");
					this.renderChildren(d);
					var f = document.createElement("canvas");
					f.width = r + a, f.height = i + o;
					var p = f.getContext("2d");
					n.render(p), p.globalCompositeOperation = "destination-in", p.fillStyle = d.createPattern(u, "no-repeat"), p.fillRect(0, 0, r + a, i + o), t.fillStyle = p.createPattern(f, "no-repeat"), t.fillRect(0, 0, r + a, i + o), n.attribute("mask").value = l;
				}, this.render = function(e) {};
			}, e.Element.mask.prototype = new e.Element.ElementBase(), e.Element.clipPath = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.apply = function(t) {
					for (var n = 0; n < this.children.length; n++) {
						var r = this.children[n];
						if (r.path !== void 0) {
							var i = null;
							r.attribute("transform").hasValue() && (i = new e.Transform(r.attribute("transform").value), i.apply(t)), r.path(t), t.clip(), i && i.unapply(t);
						}
					}
				}, this.render = function(e) {};
			}, e.Element.clipPath.prototype = new e.Element.ElementBase(), e.Element.filter = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.apply = function(e, t) {
					var n = t.getBoundingBox(), r = Math.floor(n.x1), i = Math.floor(n.y1), a = Math.floor(n.width()), o = Math.floor(n.height()), s = t.style("filter").value;
					t.style("filter").value = "";
					for (var c = 0, l = 0, u = 0; u < this.children.length; u++) {
						var d = this.children[u].extraFilterDistance || 0;
						c = Math.max(c, d), l = Math.max(l, d);
					}
					var f = document.createElement("canvas");
					f.width = a + 2 * c, f.height = o + 2 * l;
					var p = f.getContext("2d");
					p.translate(-r + c, -i + l), t.render(p);
					for (var u = 0; u < this.children.length; u++) this.children[u].apply(p, 0, 0, a + 2 * c, o + 2 * l);
					e.drawImage(f, 0, 0, a + 2 * c, o + 2 * l, r - c, i - l, a + 2 * c, o + 2 * l), t.style("filter", !0).value = s;
				}, this.render = function(e) {};
			}, e.Element.filter.prototype = new e.Element.ElementBase(), e.Element.feMorphology = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.apply = function(e, t, n, r, i) {};
			}, e.Element.feMorphology.prototype = new e.Element.ElementBase(), e.Element.feColorMatrix = function(t) {
				this.base = e.Element.ElementBase, this.base(t);
				function n(e, t, n, r, i, a) {
					return e[n * r * 4 + t * 4 + a];
				}
				function r(e, t, n, r, i, a, o) {
					e[n * r * 4 + t * 4 + a] = o;
				}
				this.apply = function(e, t, i, a, o) {
					for (var s = e.getImageData(0, 0, a, o), i = 0; i < o; i++) for (var t = 0; t < a; t++) {
						var c = n(s.data, t, i, a, o, 0), l = n(s.data, t, i, a, o, 1), u = n(s.data, t, i, a, o, 2), d = (c + l + u) / 3;
						r(s.data, t, i, a, o, 0, d), r(s.data, t, i, a, o, 1, d), r(s.data, t, i, a, o, 2, d);
					}
					e.clearRect(0, 0, a, o), e.putImageData(s, 0, 0);
				};
			}, e.Element.feColorMatrix.prototype = new e.Element.ElementBase(), e.Element.feGaussianBlur = function(t) {
				this.base = e.Element.ElementBase, this.base(t), this.blurRadius = Math.floor(this.attribute("stdDeviation").numValue()), this.extraFilterDistance = this.blurRadius, this.apply = function(t, n, r, a, o) {
					i === void 0 ? typeof console < "u" && console.log("ERROR: StackBlur.js must be included for blur to work") : (t.canvas.id = e.UniqueId(), t.canvas.style.display = "none", document.body.appendChild(t.canvas), i(t.canvas.id, n, r, a, o, this.blurRadius), document.body.removeChild(t.canvas));
				};
			}, e.Element.feGaussianBlur.prototype = new e.Element.ElementBase(), e.Element.title = function(e) {}, e.Element.title.prototype = new e.Element.ElementBase(), e.Element.desc = function(e) {}, e.Element.desc.prototype = new e.Element.ElementBase(), e.Element.MISSING = function(e) {
				typeof console < "u" && console.log("ERROR: Element '" + e.nodeName + "' not yet implemented.");
			}, e.Element.MISSING.prototype = new e.Element.ElementBase(), e.CreateElement = function(t) {
				var n = t.nodeName.replace(/^[^:]+:/, "");
				n = n.replace(/\-/g, "");
				var r = null;
				return r = e.Element[n] === void 0 ? new e.Element.MISSING(t) : new e.Element[n](t), r.type = t.nodeName, r;
			}, e.load = function(t, n) {
				e.loadXml(t, e.ajax(n));
			}, e.loadXml = function(t, n) {
				e.loadXmlDoc(t, e.parseXml(n));
			}, e.loadXmlDoc = function(t, n) {
				e.init(t);
				var r = function(e) {
					for (var n = t.canvas; n;) e.x -= n.offsetLeft, e.y -= n.offsetTop, n = n.offsetParent;
					return window.scrollX && (e.x += window.scrollX), window.scrollY && (e.y += window.scrollY), e;
				};
				e.opts.ignoreMouse != 1 && (t.canvas.onclick = function(t) {
					var n = r(new e.Point(t == null ? event.clientX : t.clientX, t == null ? event.clientY : t.clientY));
					e.Mouse.onclick(n.x, n.y);
				}, t.canvas.onmousemove = function(t) {
					var n = r(new e.Point(t == null ? event.clientX : t.clientX, t == null ? event.clientY : t.clientY));
					e.Mouse.onmousemove(n.x, n.y);
				});
				var i = e.CreateElement(n.documentElement);
				i.root = !0;
				var a = !0, o = function() {
					e.ViewPort.Clear(), t.canvas.parentNode && e.ViewPort.SetCurrent(t.canvas.parentNode.clientWidth, t.canvas.parentNode.clientHeight), e.opts.ignoreDimensions != 1 && (i.style("width").hasValue() && (t.canvas.width = i.style("width").toPixels("x"), t.canvas.style.width = t.canvas.width + "px"), i.style("height").hasValue() && (t.canvas.height = i.style("height").toPixels("y"), t.canvas.style.height = t.canvas.height + "px"));
					var r = t.canvas.clientWidth || t.canvas.width, o = t.canvas.clientHeight || t.canvas.height;
					if (e.opts.ignoreDimensions == 1 && i.style("width").hasValue() && i.style("height").hasValue() && (r = i.style("width").toPixels("x"), o = i.style("height").toPixels("y")), e.ViewPort.SetCurrent(r, o), e.opts.offsetX != null && (i.attribute("x", !0).value = e.opts.offsetX), e.opts.offsetY != null && (i.attribute("y", !0).value = e.opts.offsetY), e.opts.scaleWidth != null && e.opts.scaleHeight != null) {
						var s = 1, c = 1, l = e.ToNumberArray(i.attribute("viewBox").value);
						i.attribute("width").hasValue() ? s = i.attribute("width").toPixels("x") / e.opts.scaleWidth : isNaN(l[2]) || (s = l[2] / e.opts.scaleWidth), i.attribute("height").hasValue() ? c = i.attribute("height").toPixels("y") / e.opts.scaleHeight : isNaN(l[3]) || (c = l[3] / e.opts.scaleHeight), i.attribute("width", !0).value = e.opts.scaleWidth, i.attribute("height", !0).value = e.opts.scaleHeight, i.attribute("viewBox", !0).value = "0 0 " + r * s + " " + o * c, i.attribute("preserveAspectRatio", !0).value = "none";
					}
					e.opts.ignoreClear != 1 && t.clearRect(0, 0, r, o), i.render(t), a && (a = !1, typeof e.opts.renderCallback == "function" && e.opts.renderCallback(n));
				}, s = !0;
				e.ImagesLoaded() && (s = !1, o()), e.intervalID = setInterval(function() {
					var t = !1;
					if (s && e.ImagesLoaded() && (s = !1, t = !0), e.opts.ignoreMouse != 1 && (t |= e.Mouse.hasEvents()), e.opts.ignoreAnimation != 1) for (var n = 0; n < e.Animations.length; n++) t |= e.Animations[n].update(1e3 / e.FRAMERATE);
					typeof e.opts.forceRedraw == "function" && e.opts.forceRedraw() == 1 && (t = !0), t && (o(), e.Mouse.runEvents());
				}, 1e3 / e.FRAMERATE);
			}, e.stop = function() {
				e.intervalID && clearInterval(e.intervalID);
			}, e.Mouse = new (function() {
				this.events = [], this.hasEvents = function() {
					return this.events.length != 0;
				}, this.onclick = function(e, t) {
					this.events.push({
						type: "onclick",
						x: e,
						y: t,
						run: function(e) {
							e.onclick && e.onclick();
						}
					});
				}, this.onmousemove = function(e, t) {
					this.events.push({
						type: "onmousemove",
						x: e,
						y: t,
						run: function(e) {
							e.onmousemove && e.onmousemove();
						}
					});
				}, this.eventElements = [], this.checkPath = function(e, t) {
					for (var n = 0; n < this.events.length; n++) {
						var r = this.events[n];
						t.isPointInPath && t.isPointInPath(r.x, r.y) && (this.eventElements[n] = e);
					}
				}, this.checkBoundingBox = function(e, t) {
					for (var n = 0; n < this.events.length; n++) {
						var r = this.events[n];
						t.isPointInBox(r.x, r.y) && (this.eventElements[n] = e);
					}
				}, this.runEvents = function() {
					e.ctx.canvas.style.cursor = "";
					for (var t = 0; t < this.events.length; t++) for (var n = this.events[t], r = this.eventElements[t]; r;) n.run(r), r = r.parent;
					this.events = [], this.eventElements = [];
				};
			})(), e;
		}
	})(), typeof CanvasRenderingContext2D < "u" && (CanvasRenderingContext2D.prototype.drawSvg = function(t, n, r, i, a) {
		e(this.canvas, t, {
			ignoreMouse: !0,
			ignoreAnimation: !0,
			ignoreDimensions: !0,
			ignoreClear: !0,
			offsetX: n,
			offsetY: r,
			scaleWidth: i,
			scaleHeight: a
		});
	});
})();
var t = e;
export { t as default };

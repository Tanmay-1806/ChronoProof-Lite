// \0rolldown/runtime.js
var e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), t = /* @__PURE__ */ e(((e) => {
	var t = Symbol.for("react.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.provider"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.iterator;
	function p(e) {
		return typeof e != "object" || !e ? null : (e = f && e[f] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var m = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, h = Object.assign, g = {};
	function _(e, t, n) {
		this.props = e, this.context = t, this.refs = g, this.updater = n || m;
	}
	_.prototype.isReactComponent = {}, _.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, _.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	};
	function v() {}
	v.prototype = _.prototype;
	function y(e, t, n) {
		this.props = e, this.context = t, this.refs = g, this.updater = n || m;
	}
	var b = y.prototype = new v();
	b.constructor = y, h(b, _.prototype), b.isPureReactComponent = !0;
	var x = Array.isArray, S = Object.prototype.hasOwnProperty, C = { current: null }, w = {
		key: !0,
		ref: !0,
		__self: !0,
		__source: !0
	};
	function T(e, n, r) {
		var i, a = {}, o = null, s = null;
		if (n != null) for (i in n.ref !== void 0 && (s = n.ref), n.key !== void 0 && (o = "" + n.key), n) S.call(n, i) && !w.hasOwnProperty(i) && (a[i] = n[i]);
		var c = arguments.length - 2;
		if (c === 1) a.children = r;
		else if (1 < c) {
			for (var l = Array(c), u = 0; u < c; u++) l[u] = arguments[u + 2];
			a.children = l;
		}
		if (e && e.defaultProps) for (i in c = e.defaultProps, c) a[i] === void 0 && (a[i] = c[i]);
		return {
			$$typeof: t,
			type: e,
			key: o,
			ref: s,
			props: a,
			_owner: C.current
		};
	}
	function E(e, n) {
		return {
			$$typeof: t,
			type: e.type,
			key: n,
			ref: e.ref,
			props: e.props,
			_owner: e._owner
		};
	}
	function D(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function O(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var k = /\/+/g;
	function A(e, t) {
		return typeof e == "object" && e && e.key != null ? O("" + e.key) : t.toString(36);
	}
	function j(e, r, i, a, o) {
		var s = typeof e;
		(s === "undefined" || s === "boolean") && (e = null);
		var c = !1;
		if (e === null) c = !0;
		else switch (s) {
			case "string":
			case "number":
				c = !0;
				break;
			case "object": switch (e.$$typeof) {
				case t:
				case n: c = !0;
			}
		}
		if (c) return c = e, o = o(c), e = a === "" ? "." + A(c, 0) : a, x(o) ? (i = "", e != null && (i = e.replace(k, "$&/") + "/"), j(o, r, i, "", function(e) {
			return e;
		})) : o != null && (D(o) && (o = E(o, i + (!o.key || c && c.key === o.key ? "" : ("" + o.key).replace(k, "$&/") + "/") + e)), r.push(o)), 1;
		if (c = 0, a = a === "" ? "." : a + ":", x(e)) for (var l = 0; l < e.length; l++) {
			s = e[l];
			var u = a + A(s, l);
			c += j(s, r, i, u, o);
		}
		else if (u = p(e), typeof u == "function") for (e = u.call(e), l = 0; !(s = e.next()).done;) s = s.value, u = a + A(s, l++), c += j(s, r, i, u, o);
		else if (s === "object") throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		return c;
	}
	function M(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return j(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function N(e) {
		if (e._status === -1) {
			var t = e._result;
			t = t(), t.then(function(t) {
				(e._status === 0 || e._status === -1) && (e._status = 1, e._result = t);
			}, function(t) {
				(e._status === 0 || e._status === -1) && (e._status = 2, e._result = t);
			}), e._status === -1 && (e._status = 0, e._result = t);
		}
		if (e._status === 1) return e._result.default;
		throw e._result;
	}
	var P = { current: null }, F = { transition: null }, ee = {
		ReactCurrentDispatcher: P,
		ReactCurrentBatchConfig: F,
		ReactCurrentOwner: C
	};
	function te() {
		throw Error("act(...) is not supported in production builds of React.");
	}
	e.Children = {
		map: M,
		forEach: function(e, t, n) {
			M(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return M(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return M(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!D(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	}, e.Component = _, e.Fragment = r, e.Profiler = a, e.PureComponent = y, e.StrictMode = i, e.Suspense = l, e.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = ee, e.act = te, e.cloneElement = function(e, n, r) {
		if (e == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + e + ".");
		var i = h({}, e.props), a = e.key, o = e.ref, s = e._owner;
		if (n != null) {
			if (n.ref !== void 0 && (o = n.ref, s = C.current), n.key !== void 0 && (a = "" + n.key), e.type && e.type.defaultProps) var c = e.type.defaultProps;
			for (l in n) S.call(n, l) && !w.hasOwnProperty(l) && (i[l] = n[l] === void 0 && c !== void 0 ? c[l] : n[l]);
		}
		var l = arguments.length - 2;
		if (l === 1) i.children = r;
		else if (1 < l) {
			c = Array(l);
			for (var u = 0; u < l; u++) c[u] = arguments[u + 2];
			i.children = c;
		}
		return {
			$$typeof: t,
			type: e.type,
			key: a,
			ref: o,
			props: i,
			_owner: s
		};
	}, e.createContext = function(e) {
		return e = {
			$$typeof: s,
			_currentValue: e,
			_currentValue2: e,
			_threadCount: 0,
			Provider: null,
			Consumer: null,
			_defaultValue: null,
			_globalName: null
		}, e.Provider = {
			$$typeof: o,
			_context: e
		}, e.Consumer = e;
	}, e.createElement = T, e.createFactory = function(e) {
		var t = T.bind(null, e);
		return t.type = e, t;
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = D, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: N
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = function(e) {
		var t = F.transition;
		F.transition = {};
		try {
			e();
		} finally {
			F.transition = t;
		}
	}, e.unstable_act = te, e.useCallback = function(e, t) {
		return P.current.useCallback(e, t);
	}, e.useContext = function(e) {
		return P.current.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e) {
		return P.current.useDeferredValue(e);
	}, e.useEffect = function(e, t) {
		return P.current.useEffect(e, t);
	}, e.useId = function() {
		return P.current.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return P.current.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return P.current.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return P.current.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return P.current.useMemo(e, t);
	}, e.useReducer = function(e, t, n) {
		return P.current.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return P.current.useRef(e);
	}, e.useState = function(e) {
		return P.current.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return P.current.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return P.current.useTransition();
	}, e.version = "18.3.1";
})), n = /* @__PURE__ */ e(((e, n) => {
	n.exports = t();
})), r = /* @__PURE__ */ e(((e) => {
	function t(e, t) {
		var n = e.length;
		for (e.push(t); 0 < n;) {
			var r = n - 1 >>> 1, a = e[r];
			if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
			else break;
		}
	}
	function n(e) {
		return e.length === 0 ? null : e[0];
	}
	function r(e) {
		if (e.length === 0) return null;
		var t = e[0], n = e.pop();
		if (n !== t) {
			e[0] = n;
			for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
				var s = 2 * (r + 1) - 1, c = e[s], l = s + 1, u = e[l];
				if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
				else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
				else break;
			}
		}
		return t;
	}
	function i(e, t) {
		var n = e.sortIndex - t.sortIndex;
		return n === 0 ? e.id - t.id : n;
	}
	if (typeof performance == "object" && typeof performance.now == "function") {
		var a = performance;
		e.unstable_now = function() {
			return a.now();
		};
	} else {
		var o = Date, s = o.now();
		e.unstable_now = function() {
			return o.now() - s;
		};
	}
	var c = [], l = [], u = 1, d = null, f = 3, p = !1, m = !1, h = !1, g = typeof setTimeout == "function" ? setTimeout : null, _ = typeof clearTimeout == "function" ? clearTimeout : null, v = typeof setImmediate < "u" ? setImmediate : null;
	typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
	function y(e) {
		for (var i = n(l); i !== null;) {
			if (i.callback === null) r(l);
			else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
			else break;
			i = n(l);
		}
	}
	function b(e) {
		if (h = !1, y(e), !m) {
			if (n(c) !== null) m = !0, M(x);
			else {
				var t = n(l);
				t !== null && N(b, t.startTime - e);
			}
		}
	}
	function x(t, i) {
		m = !1, h && (h = !1, _(w), w = -1), p = !0;
		var a = f;
		try {
			for (y(i), d = n(c); d !== null && (!(d.expirationTime > i) || t && !D());) {
				var o = d.callback;
				if (typeof o == "function") {
					d.callback = null, f = d.priorityLevel;
					var s = o(d.expirationTime <= i);
					i = e.unstable_now(), typeof s == "function" ? d.callback = s : d === n(c) && r(c), y(i);
				} else r(c);
				d = n(c);
			}
			if (d !== null) var u = !0;
			else {
				var g = n(l);
				g !== null && N(b, g.startTime - i), u = !1;
			}
			return u;
		} finally {
			d = null, f = a, p = !1;
		}
	}
	var S = !1, C = null, w = -1, T = 5, E = -1;
	function D() {
		return !(e.unstable_now() - E < T);
	}
	function O() {
		if (C !== null) {
			var t = e.unstable_now();
			E = t;
			var n = !0;
			try {
				n = C(!0, t);
			} finally {
				n ? k() : (S = !1, C = null);
			}
		} else S = !1;
	}
	var k;
	if (typeof v == "function") k = function() {
		v(O);
	};
	else if (typeof MessageChannel < "u") {
		var A = new MessageChannel(), j = A.port2;
		A.port1.onmessage = O, k = function() {
			j.postMessage(null);
		};
	} else k = function() {
		g(O, 0);
	};
	function M(e) {
		C = e, S || (S = !0, k());
	}
	function N(t, n) {
		w = g(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_continueExecution = function() {
		m || p || (m = !0, M(x));
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e || (T = 0 < e ? Math.floor(1e3 / e) : 5);
	}, e.unstable_getCurrentPriorityLevel = function() {
		return f;
	}, e.unstable_getFirstCallbackNode = function() {
		return n(c);
	}, e.unstable_next = function(e) {
		switch (f) {
			case 1:
			case 2:
			case 3:
				var t = 3;
				break;
			default: t = f;
		}
		var n = f;
		f = t;
		try {
			return e();
		} finally {
			f = n;
		}
	}, e.unstable_pauseExecution = function() {}, e.unstable_requestPaint = function() {}, e.unstable_runWithPriority = function(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: e = 3;
		}
		var n = f;
		f = e;
		try {
			return t();
		} finally {
			f = n;
		}
	}, e.unstable_scheduleCallback = function(r, i, a) {
		var o = e.unstable_now();
		switch (typeof a == "object" && a ? (a = a.delay, a = typeof a == "number" && 0 < a ? o + a : o) : a = o, r) {
			case 1:
				var s = -1;
				break;
			case 2:
				s = 250;
				break;
			case 5:
				s = 0x3fffffff;
				break;
			case 4:
				s = 1e4;
				break;
			default: s = 5e3;
		}
		return s = a + s, r = {
			id: u++,
			callback: i,
			priorityLevel: r,
			startTime: a,
			expirationTime: s,
			sortIndex: -1
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (_(w), w = -1) : h = !0, N(b, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, M(x))), r;
	}, e.unstable_shouldYield = D, e.unstable_wrapCallback = function(e) {
		var t = f;
		return function() {
			var n = f;
			f = t;
			try {
				return e.apply(this, arguments);
			} finally {
				f = n;
			}
		};
	};
})), i = /* @__PURE__ */ e(((e, t) => {
	t.exports = r();
})), a = /* @__PURE__ */ e(((e) => {
	var t = n(), r = i();
	function a(e) {
		for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	var o = /* @__PURE__ */ new Set(), s = {};
	function c(e, t) {
		l(e, t), l(e + "Capture", t);
	}
	function l(e, t) {
		for (s[e] = t, e = 0; e < t.length; e++) o.add(t[e]);
	}
	var u = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, d = Object.prototype.hasOwnProperty, f = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, p = {}, m = {};
	function h(e) {
		return d.call(m, e) ? !0 : d.call(p, e) ? !1 : f.test(e) ? m[e] = !0 : (p[e] = !0, !1);
	}
	function g(e, t, n, r) {
		if (n !== null && n.type === 0) return !1;
		switch (typeof t) {
			case "function":
			case "symbol": return !0;
			case "boolean": return r ? !1 : n === null ? (e = e.toLowerCase().slice(0, 5), e !== "data-" && e !== "aria-") : !n.acceptsBooleans;
			default: return !1;
		}
	}
	function _(e, t, n, r) {
		if (t == null || g(e, t, n, r)) return !0;
		if (r) return !1;
		if (n !== null) switch (n.type) {
			case 3: return !t;
			case 4: return !1 === t;
			case 5: return isNaN(t);
			case 6: return isNaN(t) || 1 > t;
		}
		return !1;
	}
	function v(e, t, n, r, i, a, o) {
		this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = i, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = a, this.removeEmptyString = o;
	}
	var y = {};
	"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
		y[e] = new v(e, 0, !1, e, null, !1, !1);
	}), [
		["acceptCharset", "accept-charset"],
		["className", "class"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"]
	].forEach(function(e) {
		var t = e[0];
		y[t] = new v(t, 1, !1, e[1], null, !1, !1);
	}), [
		"contentEditable",
		"draggable",
		"spellCheck",
		"value"
	].forEach(function(e) {
		y[e] = new v(e, 2, !1, e.toLowerCase(), null, !1, !1);
	}), [
		"autoReverse",
		"externalResourcesRequired",
		"focusable",
		"preserveAlpha"
	].forEach(function(e) {
		y[e] = new v(e, 2, !1, e, null, !1, !1);
	}), "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
		y[e] = new v(e, 3, !1, e.toLowerCase(), null, !1, !1);
	}), [
		"checked",
		"multiple",
		"muted",
		"selected"
	].forEach(function(e) {
		y[e] = new v(e, 3, !0, e, null, !1, !1);
	}), ["capture", "download"].forEach(function(e) {
		y[e] = new v(e, 4, !1, e, null, !1, !1);
	}), [
		"cols",
		"rows",
		"size",
		"span"
	].forEach(function(e) {
		y[e] = new v(e, 6, !1, e, null, !1, !1);
	}), ["rowSpan", "start"].forEach(function(e) {
		y[e] = new v(e, 5, !1, e.toLowerCase(), null, !1, !1);
	});
	var b = /[\-:]([a-z])/g;
	function x(e) {
		return e[1].toUpperCase();
	}
	"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
		var t = e.replace(b, x);
		y[t] = new v(t, 1, !1, e, null, !1, !1);
	}), "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
		var t = e.replace(b, x);
		y[t] = new v(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
	}), [
		"xml:base",
		"xml:lang",
		"xml:space"
	].forEach(function(e) {
		var t = e.replace(b, x);
		y[t] = new v(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
	}), ["tabIndex", "crossOrigin"].forEach(function(e) {
		y[e] = new v(e, 1, !1, e.toLowerCase(), null, !1, !1);
	}), y.xlinkHref = new v("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1), [
		"src",
		"href",
		"action",
		"formAction"
	].forEach(function(e) {
		y[e] = new v(e, 1, !1, e.toLowerCase(), null, !0, !0);
	});
	function S(e, t, n, r) {
		var i = y.hasOwnProperty(t) ? y[t] : null;
		(i === null ? r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N" : i.type !== 0) && (_(t, n, i, r) && (n = null), r || i === null ? h(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : i.mustUseProperty ? e[i.propertyName] = n === null ? i.type !== 3 && "" : n : (t = i.attributeName, r = i.attributeNamespace, n === null ? e.removeAttribute(t) : (i = i.type, n = i === 3 || i === 4 && !0 === n ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
	}
	var C = t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, w = Symbol.for("react.element"), T = Symbol.for("react.portal"), E = Symbol.for("react.fragment"), D = Symbol.for("react.strict_mode"), O = Symbol.for("react.profiler"), k = Symbol.for("react.provider"), A = Symbol.for("react.context"), j = Symbol.for("react.forward_ref"), M = Symbol.for("react.suspense"), N = Symbol.for("react.suspense_list"), P = Symbol.for("react.memo"), F = Symbol.for("react.lazy"), ee = Symbol.for("react.offscreen"), te = Symbol.iterator;
	function ne(e) {
		return typeof e != "object" || !e ? null : (e = te && e[te] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var I = Object.assign, re;
	function ie(e) {
		if (re === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			re = t && t[1] || "";
		}
		return "\n" + re + e;
	}
	var ae = !1;
	function oe(e, t) {
		if (!e || ae) return "";
		ae = !0;
		var n = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			if (t) {
				if (t = function() {
					throw Error();
				}, Object.defineProperty(t.prototype, "props", { set: function() {
					throw Error();
				} }), typeof Reflect == "object" && Reflect.construct) {
					try {
						Reflect.construct(t, []);
					} catch (e) {
						var r = e;
					}
					Reflect.construct(e, [], t);
				} else {
					try {
						t.call();
					} catch (e) {
						r = e;
					}
					e.call(t.prototype);
				}
			} else {
				try {
					throw Error();
				} catch (e) {
					r = e;
				}
				e();
			}
		} catch (t) {
			if (t && r && typeof t.stack == "string") {
				for (var i = t.stack.split("\n"), a = r.stack.split("\n"), o = i.length - 1, s = a.length - 1; 1 <= o && 0 <= s && i[o] !== a[s];) s--;
				for (; 1 <= o && 0 <= s; o--, s--) if (i[o] !== a[s]) {
					if (o !== 1 || s !== 1) do
						if (o--, s--, 0 > s || i[o] !== a[s]) {
							var c = "\n" + i[o].replace(" at new ", " at ");
							return e.displayName && c.includes("<anonymous>") && (c = c.replace("<anonymous>", e.displayName)), c;
						}
					while (1 <= o && 0 <= s);
					break;
				}
			}
		} finally {
			ae = !1, Error.prepareStackTrace = n;
		}
		return (e = e ? e.displayName || e.name : "") ? ie(e) : "";
	}
	function se(e) {
		switch (e.tag) {
			case 5: return ie(e.type);
			case 16: return ie("Lazy");
			case 13: return ie("Suspense");
			case 19: return ie("SuspenseList");
			case 0:
			case 2:
			case 15: return e = oe(e.type, !1), e;
			case 11: return e = oe(e.type.render, !1), e;
			case 1: return e = oe(e.type, !0), e;
			default: return "";
		}
	}
	function L(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case E: return "Fragment";
			case T: return "Portal";
			case O: return "Profiler";
			case D: return "StrictMode";
			case M: return "Suspense";
			case N: return "SuspenseList";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case A: return (e.displayName || "Context") + ".Consumer";
			case k: return (e._context.displayName || "Context") + ".Provider";
			case j:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "", e === "" ? "ForwardRef" : "ForwardRef(" + e + ")"), e;
			case P: return t = e.displayName || null, t === null ? L(e.type) || "Memo" : t;
			case F:
				t = e._payload, e = e._init;
				try {
					return L(e(t));
				} catch {}
		}
		return null;
	}
	function ce(e) {
		var t = e.type;
		switch (e.tag) {
			case 24: return "Cache";
			case 9: return (t.displayName || "Context") + ".Consumer";
			case 10: return (t._context.displayName || "Context") + ".Provider";
			case 18: return "DehydratedFragment";
			case 11: return e = t.render, e = e.displayName || e.name || "", t.displayName || (e === "" ? "ForwardRef" : "ForwardRef(" + e + ")");
			case 7: return "Fragment";
			case 5: return t;
			case 4: return "Portal";
			case 3: return "Root";
			case 6: return "Text";
			case 16: return L(t);
			case 8: return t === D ? "StrictMode" : "Mode";
			case 22: return "Offscreen";
			case 12: return "Profiler";
			case 21: return "Scope";
			case 13: return "Suspense";
			case 19: return "SuspenseList";
			case 25: return "TracingMarker";
			case 1:
			case 0:
			case 17:
			case 2:
			case 14:
			case 15:
				if (typeof t == "function") return t.displayName || t.name || null;
				if (typeof t == "string") return t;
		}
		return null;
	}
	function le(e) {
		switch (typeof e) {
			case "boolean":
			case "number":
			case "string":
			case "undefined":
			case "object": return e;
			default: return "";
		}
	}
	function ue(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function de(e) {
		var t = ue(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
		if (!e.hasOwnProperty(t) && n !== void 0 && typeof n.get == "function" && typeof n.set == "function") {
			var i = n.get, a = n.set;
			return Object.defineProperty(e, t, {
				configurable: !0,
				get: function() {
					return i.call(this);
				},
				set: function(e) {
					r = "" + e, a.call(this, e);
				}
			}), Object.defineProperty(e, t, { enumerable: n.enumerable }), {
				getValue: function() {
					return r;
				},
				setValue: function(e) {
					r = "" + e;
				},
				stopTracking: function() {
					e._valueTracker = null, delete e[t];
				}
			};
		}
	}
	function fe(e) {
		e._valueTracker ||= de(e);
	}
	function pe(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = ue(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	function me(e) {
		if (e ||= typeof document < "u" ? document : void 0, e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function he(e, t) {
		return I({}, t, {
			defaultChecked: void 0,
			defaultValue: void 0,
			value: void 0,
			checked: t.checked ?? e._wrapperState.initialChecked
		});
	}
	function ge(e, t) {
		var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked == null ? t.defaultChecked : t.checked;
		n = le(t.value == null ? n : t.value), e._wrapperState = {
			initialChecked: r,
			initialValue: n,
			controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null
		};
	}
	function _e(e, t) {
		t = t.checked, t != null && S(e, "checked", t, !1);
	}
	function ve(e, t) {
		_e(e, t);
		var n = le(t.value), r = t.type;
		if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
		else if (r === "submit" || r === "reset") {
			e.removeAttribute("value");
			return;
		}
		t.hasOwnProperty("value") ? be(e, t.type, n) : t.hasOwnProperty("defaultValue") && be(e, t.type, le(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
	}
	function ye(e, t, n) {
		if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
			var r = t.type;
			if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
			t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
		}
		n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
	}
	function be(e, t, n) {
		(t !== "number" || me(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
	}
	var xe = Array.isArray;
	function Se(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + le(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function Ce(e, t) {
		if (t.dangerouslySetInnerHTML != null) throw Error(a(91));
		return I({}, t, {
			value: void 0,
			defaultValue: void 0,
			children: "" + e._wrapperState.initialValue
		});
	}
	function we(e, t) {
		var n = t.value;
		if (n == null) {
			if (n = t.children, t = t.defaultValue, n != null) {
				if (t != null) throw Error(a(92));
				if (xe(n)) {
					if (1 < n.length) throw Error(a(93));
					n = n[0];
				}
				t = n;
			}
			t ??= "", n = t;
		}
		e._wrapperState = { initialValue: le(n) };
	}
	function Te(e, t) {
		var n = le(t.value), r = le(t.defaultValue);
		n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
	}
	function Ee(e) {
		var t = e.textContent;
		t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
	}
	function De(e) {
		switch (e) {
			case "svg": return "http://www.w3.org/2000/svg";
			case "math": return "http://www.w3.org/1998/Math/MathML";
			default: return "http://www.w3.org/1999/xhtml";
		}
	}
	function Oe(e, t) {
		return e == null || e === "http://www.w3.org/1999/xhtml" ? De(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
	}
	var ke, Ae = function(e) {
		return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, i) {
			MSApp.execUnsafeLocalFunction(function() {
				return e(t, n, r, i);
			});
		} : e;
	}(function(e, t) {
		if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
		else {
			for (ke ||= document.createElement("div"), ke.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = ke.firstChild; e.firstChild;) e.removeChild(e.firstChild);
			for (; t.firstChild;) e.appendChild(t.firstChild);
		}
	});
	function je(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var Me = {
		animationIterationCount: !0,
		aspectRatio: !0,
		borderImageOutset: !0,
		borderImageSlice: !0,
		borderImageWidth: !0,
		boxFlex: !0,
		boxFlexGroup: !0,
		boxOrdinalGroup: !0,
		columnCount: !0,
		columns: !0,
		flex: !0,
		flexGrow: !0,
		flexPositive: !0,
		flexShrink: !0,
		flexNegative: !0,
		flexOrder: !0,
		gridArea: !0,
		gridRow: !0,
		gridRowEnd: !0,
		gridRowSpan: !0,
		gridRowStart: !0,
		gridColumn: !0,
		gridColumnEnd: !0,
		gridColumnSpan: !0,
		gridColumnStart: !0,
		fontWeight: !0,
		lineClamp: !0,
		lineHeight: !0,
		opacity: !0,
		order: !0,
		orphans: !0,
		tabSize: !0,
		widows: !0,
		zIndex: !0,
		zoom: !0,
		fillOpacity: !0,
		floodOpacity: !0,
		stopOpacity: !0,
		strokeDasharray: !0,
		strokeDashoffset: !0,
		strokeMiterlimit: !0,
		strokeOpacity: !0,
		strokeWidth: !0
	}, Ne = [
		"Webkit",
		"ms",
		"Moz",
		"O"
	];
	Object.keys(Me).forEach(function(e) {
		Ne.forEach(function(t) {
			t = t + e.charAt(0).toUpperCase() + e.substring(1), Me[t] = Me[e];
		});
	});
	function R(e, t, n) {
		return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || Me.hasOwnProperty(e) && Me[e] ? ("" + t).trim() : t + "px";
	}
	function z(e, t) {
		for (var n in e = e.style, t) if (t.hasOwnProperty(n)) {
			var r = n.indexOf("--") === 0, i = R(n, t[n], r);
			n === "float" && (n = "cssFloat"), r ? e.setProperty(n, i) : e[n] = i;
		}
	}
	var Pe = I({ menuitem: !0 }, {
		area: !0,
		base: !0,
		br: !0,
		col: !0,
		embed: !0,
		hr: !0,
		img: !0,
		input: !0,
		keygen: !0,
		link: !0,
		meta: !0,
		param: !0,
		source: !0,
		track: !0,
		wbr: !0
	});
	function Fe(e, t) {
		if (t) {
			if (Pe[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(a(137, e));
			if (t.dangerouslySetInnerHTML != null) {
				if (t.children != null) throw Error(a(60));
				if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(a(61));
			}
			if (t.style != null && typeof t.style != "object") throw Error(a(62));
		}
	}
	function Ie(e, t) {
		if (e.indexOf("-") === -1) return typeof t.is == "string";
		switch (e) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var Le = null;
	function Re(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var ze = null, Be = null, Ve = null;
	function He(e) {
		if (e = Ii(e)) {
			if (typeof ze != "function") throw Error(a(280));
			var t = e.stateNode;
			t && (t = Ri(t), ze(e.stateNode, e.type, t));
		}
	}
	function Ue(e) {
		Be ? Ve ? Ve.push(e) : Ve = [e] : Be = e;
	}
	function We() {
		if (Be) {
			var e = Be, t = Ve;
			if (Ve = Be = null, He(e), t) for (e = 0; e < t.length; e++) He(t[e]);
		}
	}
	function Ge(e, t) {
		return e(t);
	}
	function Ke() {}
	var qe = !1;
	function Je(e, t, n) {
		if (qe) return e(t, n);
		qe = !0;
		try {
			return Ge(e, t, n);
		} finally {
			qe = !1, (Be !== null || Ve !== null) && (Ke(), We());
		}
	}
	function Ye(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = Ri(n);
		if (r === null) return null;
		switch (n = r[t], t) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(r = !r.disabled) || (e = e.type, r = e !== "button" && e !== "input" && e !== "select" && e !== "textarea"), e = !r;
				break;
			default: e = !1;
		}
		if (e) return null;
		if (n && typeof n != "function") throw Error(a(231, t, typeof n));
		return n;
	}
	var Xe = !1;
	if (u) try {
		var Ze = {};
		Object.defineProperty(Ze, "passive", { get: function() {
			Xe = !0;
		} }), window.addEventListener("test", Ze, Ze), window.removeEventListener("test", Ze, Ze);
	} catch {
		Xe = !1;
	}
	function Qe(e, t, n, r, i, a, o, s, c) {
		var l = Array.prototype.slice.call(arguments, 3);
		try {
			t.apply(n, l);
		} catch (e) {
			this.onError(e);
		}
	}
	var $e = !1, et = null, tt = !1, nt = null, rt = { onError: function(e) {
		$e = !0, et = e;
	} };
	function it(e, t, n, r, i, a, o, s, c) {
		$e = !1, et = null, Qe.apply(rt, arguments);
	}
	function at(e, t, n, r, i, o, s, c, l) {
		if (it.apply(this, arguments), $e) {
			if ($e) {
				var u = et;
				$e = !1, et = null;
			} else throw Error(a(198));
			tt || (tt = !0, nt = u);
		}
	}
	function ot(e) {
		var t = e, n = e;
		if (e.alternate) for (; t.return;) t = t.return;
		else {
			e = t;
			do
				t = e, t.flags & 4098 && (n = t.return), e = t.return;
			while (e);
		}
		return t.tag === 3 ? n : null;
	}
	function st(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function ct(e) {
		if (ot(e) !== e) throw Error(a(188));
	}
	function lt(e) {
		var t = e.alternate;
		if (!t) {
			if (t = ot(e), t === null) throw Error(a(188));
			return t === e ? e : null;
		}
		for (var n = e, r = t;;) {
			var i = n.return;
			if (i === null) break;
			var o = i.alternate;
			if (o === null) {
				if (r = i.return, r !== null) {
					n = r;
					continue;
				}
				break;
			}
			if (i.child === o.child) {
				for (o = i.child; o;) {
					if (o === n) return ct(i), e;
					if (o === r) return ct(i), t;
					o = o.sibling;
				}
				throw Error(a(188));
			}
			if (n.return !== r.return) n = i, r = o;
			else {
				for (var s = !1, c = i.child; c;) {
					if (c === n) {
						s = !0, n = i, r = o;
						break;
					}
					if (c === r) {
						s = !0, r = i, n = o;
						break;
					}
					c = c.sibling;
				}
				if (!s) {
					for (c = o.child; c;) {
						if (c === n) {
							s = !0, n = o, r = i;
							break;
						}
						if (c === r) {
							s = !0, r = o, n = i;
							break;
						}
						c = c.sibling;
					}
					if (!s) throw Error(a(189));
				}
			}
			if (n.alternate !== r) throw Error(a(190));
		}
		if (n.tag !== 3) throw Error(a(188));
		return n.stateNode.current === n ? e : t;
	}
	function ut(e) {
		return e = lt(e), e === null ? null : dt(e);
	}
	function dt(e) {
		if (e.tag === 5 || e.tag === 6) return e;
		for (e = e.child; e !== null;) {
			var t = dt(e);
			if (t !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	var ft = r.unstable_scheduleCallback, pt = r.unstable_cancelCallback, mt = r.unstable_shouldYield, ht = r.unstable_requestPaint, gt = r.unstable_now, _t = r.unstable_getCurrentPriorityLevel, vt = r.unstable_ImmediatePriority, yt = r.unstable_UserBlockingPriority, bt = r.unstable_NormalPriority, xt = r.unstable_LowPriority, St = r.unstable_IdlePriority, Ct = null, wt = null;
	function Tt(e) {
		if (wt && typeof wt.onCommitFiberRoot == "function") try {
			wt.onCommitFiberRoot(Ct, e, void 0, (e.current.flags & 128) == 128);
		} catch {}
	}
	var B = Math.clz32 ? Math.clz32 : Ot, Et = Math.log, Dt = Math.LN2;
	function Ot(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (Et(e) / Dt | 0) | 0;
	}
	var kt = 64, At = 4194304;
	function jt(e) {
		switch (e & -e) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return e & 4194240;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
			case 67108864: return e & 0x7c00000;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0x40000000;
			default: return e;
		}
	}
	function Mt(e, t) {
		var n = e.pendingLanes;
		if (n === 0) return 0;
		var r = 0, i = e.suspendedLanes, a = e.pingedLanes, o = n & 0xfffffff;
		if (o !== 0) {
			var s = o & ~i;
			s === 0 ? (a &= o, a !== 0 && (r = jt(a))) : r = jt(s);
		} else o = n & ~i, o === 0 ? a !== 0 && (r = jt(a)) : r = jt(o);
		if (r === 0) return 0;
		if (t !== 0 && t !== r && (t & i) === 0 && (i = r & -r, a = t & -t, i >= a || i === 16 && a & 4194240)) return t;
		if (r & 4 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t;) n = 31 - B(t), i = 1 << n, r |= e[n], t &= ~i;
		return r;
	}
	function Nt(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 4: return t + 250;
			case 8:
			case 16:
			case 32:
			case 64:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return t + 5e3;
			default: return -1;
		}
	}
	function Pt(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes; 0 < a;) {
			var o = 31 - B(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = Nt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
	}
	function Ft(e) {
		return e = e.pendingLanes & -0x40000001, e === 0 ? e & 0x40000000 ? 0x40000000 : 0 : e;
	}
	function It() {
		var e = kt;
		return kt <<= 1, !(kt & 4194240) && (kt = 64), e;
	}
	function Lt(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function Rt(e, t, n) {
		e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - B(t), e[t] = n;
	}
	function zt(e, t) {
		var n = e.pendingLanes & ~t;
		e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
		var r = e.eventTimes;
		for (e = e.expirationTimes; 0 < n;) {
			var i = 31 - B(n), a = 1 << i;
			t[i] = 0, r[i] = -1, e[i] = -1, n &= ~a;
		}
	}
	function Bt(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - B(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	var V = 0;
	function Vt(e) {
		return e &= -e, 1 < e ? 4 < e ? e & 0xfffffff ? 16 : 536870912 : 4 : 1;
	}
	var Ht, Ut, Wt, Gt, H, Kt = !1, qt = [], Jt = null, Yt = null, Xt = null, Zt = /* @__PURE__ */ new Map(), Qt = /* @__PURE__ */ new Map(), $t = [], en = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
	function tn(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				Jt = null;
				break;
			case "dragenter":
			case "dragleave":
				Yt = null;
				break;
			case "mouseover":
			case "mouseout":
				Xt = null;
				break;
			case "pointerover":
			case "pointerout":
				Zt.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": Qt.delete(t.pointerId);
		}
	}
	function nn(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = Ii(t), t !== null && Ut(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
	}
	function U(e, t, n, r, i) {
		switch (t) {
			case "focusin": return Jt = nn(Jt, e, t, n, r, i), !0;
			case "dragenter": return Yt = nn(Yt, e, t, n, r, i), !0;
			case "mouseover": return Xt = nn(Xt, e, t, n, r, i), !0;
			case "pointerover":
				var a = i.pointerId;
				return Zt.set(a, nn(Zt.get(a) || null, e, t, n, r, i)), !0;
			case "gotpointercapture": return a = i.pointerId, Qt.set(a, nn(Qt.get(a) || null, e, t, n, r, i)), !0;
		}
		return !1;
	}
	function rn(e) {
		var t = Fi(e.target);
		if (t !== null) {
			var n = ot(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = st(n), t !== null) {
						e.blockedOn = t, H(e.priority, function() {
							Wt(n);
						});
						return;
					}
				} else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
					e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
					return;
				}
			}
		}
		e.blockedOn = null;
	}
	function an(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = gn(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				Le = r, n.target.dispatchEvent(r), Le = null;
			} else return t = Ii(n), t !== null && Ut(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function on(e, t, n) {
		an(e) && n.delete(t);
	}
	function sn() {
		Kt = !1, Jt !== null && an(Jt) && (Jt = null), Yt !== null && an(Yt) && (Yt = null), Xt !== null && an(Xt) && (Xt = null), Zt.forEach(on), Qt.forEach(on);
	}
	function cn(e, t) {
		e.blockedOn === t && (e.blockedOn = null, Kt || (Kt = !0, r.unstable_scheduleCallback(r.unstable_NormalPriority, sn)));
	}
	function ln(e) {
		function t(t) {
			return cn(t, e);
		}
		if (0 < qt.length) {
			cn(qt[0], e);
			for (var n = 1; n < qt.length; n++) {
				var r = qt[n];
				r.blockedOn === e && (r.blockedOn = null);
			}
		}
		for (Jt !== null && cn(Jt, e), Yt !== null && cn(Yt, e), Xt !== null && cn(Xt, e), Zt.forEach(t), Qt.forEach(t), n = 0; n < $t.length; n++) r = $t[n], r.blockedOn === e && (r.blockedOn = null);
		for (; 0 < $t.length && (n = $t[0], n.blockedOn === null);) rn(n), n.blockedOn === null && $t.shift();
	}
	var un = C.ReactCurrentBatchConfig, dn = !0;
	function fn(e, t, n, r) {
		var i = V, a = un.transition;
		un.transition = null;
		try {
			V = 1, mn(e, t, n, r);
		} finally {
			V = i, un.transition = a;
		}
	}
	function pn(e, t, n, r) {
		var i = V, a = un.transition;
		un.transition = null;
		try {
			V = 4, mn(e, t, n, r);
		} finally {
			V = i, un.transition = a;
		}
	}
	function mn(e, t, n, r) {
		if (dn) {
			var i = gn(e, t, n, r);
			if (i === null) si(e, t, r, hn, n), tn(e, r);
			else if (U(i, e, t, n, r)) r.stopPropagation();
			else if (tn(e, r), t & 4 && -1 < en.indexOf(e)) {
				for (; i !== null;) {
					var a = Ii(i);
					if (a !== null && Ht(a), a = gn(e, t, n, r), a === null && si(e, t, r, hn, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else si(e, t, r, null, n);
		}
	}
	var hn = null;
	function gn(e, t, n, r) {
		if (hn = null, e = Re(r), e = Fi(e), e !== null) {
			if (t = ot(e), t === null) e = null;
			else if (n = t.tag, n === 13) {
				if (e = st(t), e !== null) return e;
				e = null;
			} else if (n === 3) {
				if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
				e = null;
			} else t !== e && (e = null);
		}
		return hn = e, null;
	}
	function _n(e) {
		switch (e) {
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "resize":
			case "seeked":
			case "submit":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 1;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "scroll":
			case "toggle":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 4;
			case "message": switch (_t()) {
				case vt: return 1;
				case yt: return 4;
				case bt:
				case xt: return 16;
				case St: return 536870912;
				default: return 16;
			}
			default: return 16;
		}
	}
	var vn = null, yn = null, bn = null;
	function xn() {
		if (bn) return bn;
		var e, t = yn, n = t.length, r, i = "value" in vn ? vn.value : vn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return bn = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function Sn(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function Cn() {
		return !0;
	}
	function wn() {
		return !1;
	}
	function Tn(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Cn : wn, this.isPropagationStopped = wn, this;
		}
		return I(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = Cn);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = Cn);
			},
			persist: function() {},
			isPersistent: Cn
		}), t;
	}
	var En = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Dn = Tn(En), On = I({}, En, {
		view: 0,
		detail: 0
	}), kn = Tn(On), An, W, jn, Mn = I({}, On, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: Un,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== jn && (jn && e.type === "mousemove" ? (An = e.screenX - jn.screenX, W = e.screenY - jn.screenY) : W = An = 0, jn = e), An);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : W;
		}
	}), Nn = Tn(Mn), Pn = Tn(I({}, Mn, { dataTransfer: 0 })), Fn = Tn(I({}, On, { relatedTarget: 0 })), In = Tn(I({}, En, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Ln = Tn(I({}, En, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), Rn = Tn(I({}, En, { data: 0 })), zn = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, Bn = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, Vn = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function Hn(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = Vn[e]) ? !!t[e] : !1;
	}
	function Un() {
		return Hn;
	}
	var Wn = Tn(I({}, On, {
		key: function(e) {
			if (e.key) {
				var t = zn[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = Sn(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Bn[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: Un,
		charCode: function(e) {
			return e.type === "keypress" ? Sn(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? Sn(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), Gn = Tn(I({}, Mn, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), Kn = Tn(I({}, On, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: Un
	})), qn = Tn(I({}, En, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Jn = Tn(I({}, Mn, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), Yn = [
		9,
		13,
		27,
		32
	], Xn = u && "CompositionEvent" in window, Zn = null;
	u && "documentMode" in document && (Zn = document.documentMode);
	var Qn = u && "TextEvent" in window && !Zn, $n = u && (!Xn || Zn && 8 < Zn && 11 >= Zn), er = " ", tr = !1;
	function nr(e, t) {
		switch (e) {
			case "keyup": return Yn.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function rr(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var ir = !1;
	function ar(e, t) {
		switch (e) {
			case "compositionend": return rr(t);
			case "keypress": return t.which === 32 ? (tr = !0, er) : null;
			case "textInput": return e = t.data, e === er && tr ? null : e;
			default: return null;
		}
	}
	function or(e, t) {
		if (ir) return e === "compositionend" || !Xn && nr(e, t) ? (e = xn(), bn = yn = vn = null, ir = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return $n && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var sr = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function cr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!sr[e.type] : t === "textarea";
	}
	function lr(e, t, n, r) {
		Ue(r), t = li(t, "onChange"), 0 < t.length && (n = new Dn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var ur = null, dr = null;
	function fr(e) {
		ni(e, 0);
	}
	function pr(e) {
		if (pe(Li(e))) return e;
	}
	function mr(e, t) {
		if (e === "change") return t;
	}
	var hr = !1;
	if (u) {
		var gr;
		if (u) {
			var _r = "oninput" in document;
			if (!_r) {
				var vr = document.createElement("div");
				vr.setAttribute("oninput", "return;"), _r = typeof vr.oninput == "function";
			}
			gr = _r;
		} else gr = !1;
		hr = gr && (!document.documentMode || 9 < document.documentMode);
	}
	function yr() {
		ur && (ur.detachEvent("onpropertychange", br), dr = ur = null);
	}
	function br(e) {
		if (e.propertyName === "value" && pr(dr)) {
			var t = [];
			lr(t, dr, e, Re(e)), Je(fr, t);
		}
	}
	function xr(e, t, n) {
		e === "focusin" ? (yr(), ur = t, dr = n, ur.attachEvent("onpropertychange", br)) : e === "focusout" && yr();
	}
	function Sr(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return pr(dr);
	}
	function Cr(e, t) {
		if (e === "click") return pr(t);
	}
	function wr(e, t) {
		if (e === "input" || e === "change") return pr(t);
	}
	function Tr(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var Er = typeof Object.is == "function" ? Object.is : Tr;
	function Dr(e, t) {
		if (Er(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!d.call(t, i) || !Er(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Or(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function kr(e, t) {
		var n = Or(e);
		e = 0;
		for (var r; n;) {
			if (n.nodeType === 3) {
				if (r = e + n.textContent.length, e <= t && r >= t) return {
					node: n,
					offset: t - e
				};
				e = r;
			}
			e: {
				for (; n;) {
					if (n.nextSibling) {
						n = n.nextSibling;
						break e;
					}
					n = n.parentNode;
				}
				n = void 0;
			}
			n = Or(n);
		}
	}
	function Ar(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Ar(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function jr() {
		for (var e = window, t = me(); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = me(e.document);
		}
		return t;
	}
	function Mr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	function Nr(e) {
		var t = jr(), n = e.focusedElem, r = e.selectionRange;
		if (t !== n && n && n.ownerDocument && Ar(n.ownerDocument.documentElement, n)) {
			if (r !== null && Mr(n)) {
				if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
				else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
					e = e.getSelection();
					var i = n.textContent.length, a = Math.min(r.start, i);
					r = r.end === void 0 ? a : Math.min(r.end, i), !e.extend && a > r && (i = r, r = a, a = i), i = kr(n, a);
					var o = kr(n, r);
					i && o && (e.rangeCount !== 1 || e.anchorNode !== i.node || e.anchorOffset !== i.offset || e.focusNode !== o.node || e.focusOffset !== o.offset) && (t = t.createRange(), t.setStart(i.node, i.offset), e.removeAllRanges(), a > r ? (e.addRange(t), e.extend(o.node, o.offset)) : (t.setEnd(o.node, o.offset), e.addRange(t)));
				}
			}
			for (t = [], e = n; e = e.parentNode;) e.nodeType === 1 && t.push({
				element: e,
				left: e.scrollLeft,
				top: e.scrollTop
			});
			for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++) e = t[n], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
		}
	}
	var Pr = u && "documentMode" in document && 11 >= document.documentMode, G = null, Fr = null, Ir = null, Lr = !1;
	function Rr(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		Lr || G == null || G !== me(r) || (r = G, "selectionStart" in r && Mr(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), Ir && Dr(Ir, r) || (Ir = r, r = li(Fr, "onSelect"), 0 < r.length && (t = new Dn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = G)));
	}
	function zr(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var Br = {
		animationend: zr("Animation", "AnimationEnd"),
		animationiteration: zr("Animation", "AnimationIteration"),
		animationstart: zr("Animation", "AnimationStart"),
		transitionend: zr("Transition", "TransitionEnd")
	}, Vr = {}, Hr = {};
	u && (Hr = document.createElement("div").style, "AnimationEvent" in window || (delete Br.animationend.animation, delete Br.animationiteration.animation, delete Br.animationstart.animation), "TransitionEvent" in window || delete Br.transitionend.transition);
	function Ur(e) {
		if (Vr[e]) return Vr[e];
		if (!Br[e]) return e;
		var t = Br[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in Hr) return Vr[e] = t[n];
		return e;
	}
	var Wr = Ur("animationend"), Gr = Ur("animationiteration"), Kr = Ur("animationstart"), qr = Ur("transitionend"), Jr = /* @__PURE__ */ new Map(), Yr = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	function Xr(e, t) {
		Jr.set(e, t), c(t, [e]);
	}
	for (var Zr = 0; Zr < Yr.length; Zr++) {
		var Qr = Yr[Zr];
		Xr(Qr.toLowerCase(), "on" + (Qr[0].toUpperCase() + Qr.slice(1)));
	}
	Xr(Wr, "onAnimationEnd"), Xr(Gr, "onAnimationIteration"), Xr(Kr, "onAnimationStart"), Xr("dblclick", "onDoubleClick"), Xr("focusin", "onFocus"), Xr("focusout", "onBlur"), Xr(qr, "onTransitionEnd"), l("onMouseEnter", ["mouseout", "mouseover"]), l("onMouseLeave", ["mouseout", "mouseover"]), l("onPointerEnter", ["pointerout", "pointerover"]), l("onPointerLeave", ["pointerout", "pointerover"]), c("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), c("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), c("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), c("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), c("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), c("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var $r = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), ei = new Set("cancel close invalid load scroll toggle".split(" ").concat($r));
	function ti(e, t, n) {
		var r = e.type || "unknown-event";
		e.currentTarget = n, at(r, t, void 0, e), e.currentTarget = null;
	}
	function ni(e, t) {
		t = !!(t & 4);
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = r.event;
			r = r.listeners;
			e: {
				var a = void 0;
				if (t) for (var o = r.length - 1; 0 <= o; o--) {
					var s = r[o], c = s.instance, l = s.currentTarget;
					if (s = s.listener, c !== a && i.isPropagationStopped()) break e;
					ti(i, s, l), a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					ti(i, s, l), a = c;
				}
			}
		}
		if (tt) throw e = nt, tt = !1, nt = null, e;
	}
	function K(e, t) {
		var n = t[Mi];
		n === void 0 && (n = t[Mi] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (oi(t, e, 2, !1), n.add(r));
	}
	function ri(e, t, n) {
		var r = 0;
		t && (r |= 4), oi(n, e, r, t);
	}
	var ii = "_reactListening" + Math.random().toString(36).slice(2);
	function ai(e) {
		if (!e[ii]) {
			e[ii] = !0, o.forEach(function(t) {
				t !== "selectionchange" && (ei.has(t) || ri(t, !1, e), ri(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[ii] || (t[ii] = !0, ri("selectionchange", !1, t));
		}
	}
	function oi(e, t, n, r) {
		switch (_n(t)) {
			case 1:
				var i = fn;
				break;
			case 4:
				i = pn;
				break;
			default: i = mn;
		}
		n = i.bind(null, t, n, e), i = void 0, !Xe || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function si(e, t, n, r, i) {
		var a = r;
		if (!(t & 1) && !(t & 2) && r !== null) e: for (;;) {
			if (r === null) return;
			var o = r.tag;
			if (o === 3 || o === 4) {
				var s = r.stateNode.containerInfo;
				if (s === i || s.nodeType === 8 && s.parentNode === i) break;
				if (o === 4) for (o = r.return; o !== null;) {
					var c = o.tag;
					if ((c === 3 || c === 4) && (c = o.stateNode.containerInfo, c === i || c.nodeType === 8 && c.parentNode === i)) return;
					o = o.return;
				}
				for (; s !== null;) {
					if (o = Fi(s), o === null) return;
					if (c = o.tag, c === 5 || c === 6) {
						r = a = o;
						continue e;
					}
					s = s.parentNode;
				}
			}
			r = r.return;
		}
		Je(function() {
			var r = a, i = Re(n), o = [];
			e: {
				var s = Jr.get(e);
				if (s !== void 0) {
					var c = Dn, l = e;
					switch (e) {
						case "keypress": if (Sn(n) === 0) break e;
						case "keydown":
						case "keyup":
							c = Wn;
							break;
						case "focusin":
							l = "focus", c = Fn;
							break;
						case "focusout":
							l = "blur", c = Fn;
							break;
						case "beforeblur":
						case "afterblur":
							c = Fn;
							break;
						case "click": if (n.button === 2) break e;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							c = Nn;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							c = Pn;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							c = Kn;
							break;
						case Wr:
						case Gr:
						case Kr:
							c = In;
							break;
						case qr:
							c = qn;
							break;
						case "scroll":
							c = kn;
							break;
						case "wheel":
							c = Jn;
							break;
						case "copy":
						case "cut":
						case "paste":
							c = Ln;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup": c = Gn;
					}
					var u = !!(t & 4), d = !u && e === "scroll", f = u ? s === null ? null : s + "Capture" : s;
					u = [];
					for (var p = r, m; p !== null;) {
						m = p;
						var h = m.stateNode;
						if (m.tag === 5 && h !== null && (m = h, f !== null && (h = Ye(p, f), h != null && u.push(ci(p, h, m)))), d) break;
						p = p.return;
					}
					0 < u.length && (s = new c(s, l, null, n, i), o.push({
						event: s,
						listeners: u
					}));
				}
			}
			if (!(t & 7)) {
				e: {
					if (s = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", s && n !== Le && (l = n.relatedTarget || n.fromElement) && (Fi(l) || l[ji])) break e;
					if ((c || s) && (s = i.window === i ? i : (s = i.ownerDocument) ? s.defaultView || s.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Fi(l) : null, l !== null && (d = ot(l), l !== d || l.tag !== 5 && l.tag !== 6) && (l = null)) : (c = null, l = r), c !== l)) {
						if (u = Nn, h = "onMouseLeave", f = "onMouseEnter", p = "mouse", (e === "pointerout" || e === "pointerover") && (u = Gn, h = "onPointerLeave", f = "onPointerEnter", p = "pointer"), d = c == null ? s : Li(c), m = l == null ? s : Li(l), s = new u(h, p + "leave", c, n, i), s.target = d, s.relatedTarget = m, h = null, Fi(i) === r && (u = new u(f, p + "enter", l, n, i), u.target = m, u.relatedTarget = d, h = u), d = h, c && l) t: {
							for (u = c, f = l, p = 0, m = u; m; m = ui(m)) p++;
							for (m = 0, h = f; h; h = ui(h)) m++;
							for (; 0 < p - m;) u = ui(u), p--;
							for (; 0 < m - p;) f = ui(f), m--;
							for (; p--;) {
								if (u === f || f !== null && u === f.alternate) break t;
								u = ui(u), f = ui(f);
							}
							u = null;
						}
						else u = null;
						c !== null && di(o, s, c, u, !1), l !== null && d !== null && di(o, d, l, u, !0);
					}
				}
				e: {
					if (s = r ? Li(r) : window, c = s.nodeName && s.nodeName.toLowerCase(), c === "select" || c === "input" && s.type === "file") var g = mr;
					else if (cr(s)) {
						if (hr) g = wr;
						else {
							g = Sr;
							var _ = xr;
						}
					} else (c = s.nodeName) && c.toLowerCase() === "input" && (s.type === "checkbox" || s.type === "radio") && (g = Cr);
					if (g &&= g(e, r)) {
						lr(o, g, n, i);
						break e;
					}
					_ && _(e, s, r), e === "focusout" && (_ = s._wrapperState) && _.controlled && s.type === "number" && be(s, "number", s.value);
				}
				switch (_ = r ? Li(r) : window, e) {
					case "focusin":
						(cr(_) || _.contentEditable === "true") && (G = _, Fr = r, Ir = null);
						break;
					case "focusout":
						Ir = Fr = G = null;
						break;
					case "mousedown":
						Lr = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						Lr = !1, Rr(o, n, i);
						break;
					case "selectionchange": if (Pr) break;
					case "keydown":
					case "keyup": Rr(o, n, i);
				}
				var v;
				if (Xn) e: {
					switch (e) {
						case "compositionstart":
							var y = "onCompositionStart";
							break e;
						case "compositionend":
							y = "onCompositionEnd";
							break e;
						case "compositionupdate":
							y = "onCompositionUpdate";
							break e;
					}
					y = void 0;
				}
				else ir ? nr(e, n) && (y = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (y = "onCompositionStart");
				y && ($n && n.locale !== "ko" && (ir || y !== "onCompositionStart" ? y === "onCompositionEnd" && ir && (v = xn()) : (vn = i, yn = "value" in vn ? vn.value : vn.textContent, ir = !0)), _ = li(r, y), 0 < _.length && (y = new Rn(y, e, null, n, i), o.push({
					event: y,
					listeners: _
				}), v ? y.data = v : (v = rr(n), v !== null && (y.data = v)))), (v = Qn ? ar(e, n) : or(e, n)) && (r = li(r, "onBeforeInput"), 0 < r.length && (i = new Rn("onBeforeInput", "beforeinput", null, n, i), o.push({
					event: i,
					listeners: r
				}), i.data = v));
			}
			ni(o, t);
		});
	}
	function ci(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function li(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			i.tag === 5 && a !== null && (i = a, a = Ye(e, n), a != null && r.unshift(ci(e, a, i)), a = Ye(e, t), a != null && r.push(ci(e, a, i))), e = e.return;
		}
		return r;
	}
	function ui(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5);
		return e || null;
	}
	function di(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (c !== null && c === r) break;
			s.tag === 5 && l !== null && (s = l, i ? (c = Ye(n, a), c != null && o.unshift(ci(n, c, s))) : i || (c = Ye(n, a), c != null && o.push(ci(n, c, s)))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var fi = /\r\n?/g, pi = /\u0000|\uFFFD/g;
	function mi(e) {
		return (typeof e == "string" ? e : "" + e).replace(fi, "\n").replace(pi, "");
	}
	function hi(e, t, n) {
		if (t = mi(t), mi(e) !== t && n) throw Error(a(425));
	}
	function gi() {}
	var _i = null, vi = null;
	function yi(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var bi = typeof setTimeout == "function" ? setTimeout : void 0, xi = typeof clearTimeout == "function" ? clearTimeout : void 0, Si = typeof Promise == "function" ? Promise : void 0, Ci = typeof queueMicrotask == "function" ? queueMicrotask : Si === void 0 ? bi : function(e) {
		return Si.resolve(null).then(e).catch(wi);
	};
	function wi(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function Ti(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if (n = i.data, n === "/$") {
					if (r === 0) {
						e.removeChild(i), ln(t);
						return;
					}
					r--;
				} else n !== "$" && n !== "$?" && n !== "$!" || r++;
			}
			n = i;
		} while (n);
		ln(t);
	}
	function Ei(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if (t = e.data, t === "$" || t === "$!" || t === "$?") break;
				if (t === "/$") return null;
			}
		}
		return e;
	}
	function Di(e) {
		e = e.previousSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "$" || n === "$!" || n === "$?") {
					if (t === 0) return e;
					t--;
				} else n === "/$" && t++;
			}
			e = e.previousSibling;
		}
		return null;
	}
	var Oi = Math.random().toString(36).slice(2), ki = "__reactFiber$" + Oi, Ai = "__reactProps$" + Oi, ji = "__reactContainer$" + Oi, Mi = "__reactEvents$" + Oi, Ni = "__reactListeners$" + Oi, Pi = "__reactHandles$" + Oi;
	function Fi(e) {
		var t = e[ki];
		if (t) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[ji] || n[ki]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = Di(e); e !== null;) {
					if (n = e[ki]) return n;
					e = Di(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function Ii(e) {
		return e = e[ki] || e[ji], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
	}
	function Li(e) {
		if (e.tag === 5 || e.tag === 6) return e.stateNode;
		throw Error(a(33));
	}
	function Ri(e) {
		return e[Ai] || null;
	}
	var zi = [], Bi = -1;
	function Vi(e) {
		return { current: e };
	}
	function q(e) {
		0 > Bi || (e.current = zi[Bi], zi[Bi] = null, Bi--);
	}
	function J(e, t) {
		Bi++, zi[Bi] = e.current, e.current = t;
	}
	var Hi = {}, Ui = Vi(Hi), Wi = Vi(!1), Gi = Hi;
	function Ki(e, t) {
		var n = e.type.contextTypes;
		if (!n) return Hi;
		var r = e.stateNode;
		if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
		var i = {}, a;
		for (a in n) i[a] = t[a];
		return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = i), i;
	}
	function qi(e) {
		return e = e.childContextTypes, e != null;
	}
	function Ji() {
		q(Wi), q(Ui);
	}
	function Yi(e, t, n) {
		if (Ui.current !== Hi) throw Error(a(168));
		J(Ui, t), J(Wi, n);
	}
	function Xi(e, t, n) {
		var r = e.stateNode;
		if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
		for (var i in r = r.getChildContext(), r) if (!(i in t)) throw Error(a(108, ce(e) || "Unknown", i));
		return I({}, n, r);
	}
	function Zi(e) {
		return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || Hi, Gi = Ui.current, J(Ui, e), J(Wi, Wi.current), !0;
	}
	function Qi(e, t, n) {
		var r = e.stateNode;
		if (!r) throw Error(a(169));
		n ? (e = Xi(e, t, Gi), r.__reactInternalMemoizedMergedChildContext = e, q(Wi), q(Ui), J(Ui, e)) : q(Wi), J(Wi, n);
	}
	var $i = null, ea = !1, ta = !1;
	function na(e) {
		$i === null ? $i = [e] : $i.push(e);
	}
	function ra(e) {
		ea = !0, na(e);
	}
	function ia() {
		if (!ta && $i !== null) {
			ta = !0;
			var e = 0, t = V;
			try {
				var n = $i;
				for (V = 1; e < n.length; e++) {
					var r = n[e];
					do
						r = r(!0);
					while (r !== null);
				}
				$i = null, ea = !1;
			} catch (t) {
				throw $i !== null && ($i = $i.slice(e + 1)), ft(vt, ia), t;
			} finally {
				V = t, ta = !1;
			}
		}
		return null;
	}
	var aa = [], oa = 0, sa = null, ca = 0, la = [], ua = 0, da = null, fa = 1, pa = "";
	function ma(e, t) {
		aa[oa++] = ca, aa[oa++] = sa, sa = e, ca = t;
	}
	function ha(e, t, n) {
		la[ua++] = fa, la[ua++] = pa, la[ua++] = da, da = e;
		var r = fa;
		e = pa;
		var i = 32 - B(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - B(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, fa = 1 << 32 - B(t) + i | n << i | r, pa = a + e;
		} else fa = 1 << a | n << i | r, pa = e;
	}
	function ga(e) {
		e.return !== null && (ma(e, 1), ha(e, 1, 0));
	}
	function Y(e) {
		for (; e === sa;) sa = aa[--oa], aa[oa] = null, ca = aa[--oa], aa[oa] = null;
		for (; e === da;) da = la[--ua], la[ua] = null, pa = la[--ua], la[ua] = null, fa = la[--ua], la[ua] = null;
	}
	var _a = null, va = null, X = !1, ya = null;
	function ba(e, t) {
		var n = Gl(5, null, null, 0);
		n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
	}
	function xa(e, t) {
		switch (e.tag) {
			case 5:
				var n = e.type;
				return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null && (e.stateNode = t, _a = e, va = Ei(t.firstChild), !0);
			case 6: return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null && (e.stateNode = t, _a = e, va = null, !0);
			case 13: return t = t.nodeType === 8 ? t : null, t !== null && (n = da === null ? null : {
				id: fa,
				overflow: pa
			}, e.memoizedState = {
				dehydrated: t,
				treeContext: n,
				retryLane: 0x40000000
			}, n = Gl(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, _a = e, va = null, !0);
			default: return !1;
		}
	}
	function Sa(e) {
		return !!(e.mode & 1) && !(e.flags & 128);
	}
	function Ca(e) {
		if (X) {
			var t = va;
			if (t) {
				var n = t;
				if (!xa(e, t)) {
					if (Sa(e)) throw Error(a(418));
					t = Ei(n.nextSibling);
					var r = _a;
					t && xa(e, t) ? ba(r, n) : (e.flags = e.flags & -4097 | 2, X = !1, _a = e);
				}
			} else {
				if (Sa(e)) throw Error(a(418));
				e.flags = e.flags & -4097 | 2, X = !1, _a = e;
			}
		}
	}
	function wa(e) {
		for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13;) e = e.return;
		_a = e;
	}
	function Ta(e) {
		if (e !== _a) return !1;
		if (!X) return wa(e), X = !0, !1;
		var t;
		if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !yi(e.type, e.memoizedProps)), t &&= va) {
			if (Sa(e)) throw Ea(), Error(a(418));
			for (; t;) ba(e, t), t = Ei(t.nextSibling);
		}
		if (wa(e), e.tag === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(a(317));
			e: {
				for (e = e.nextSibling, t = 0; e;) {
					if (e.nodeType === 8) {
						var n = e.data;
						if (n === "/$") {
							if (t === 0) {
								va = Ei(e.nextSibling);
								break e;
							}
							t--;
						} else n !== "$" && n !== "$!" && n !== "$?" || t++;
					}
					e = e.nextSibling;
				}
				va = null;
			}
		} else va = _a ? Ei(e.stateNode.nextSibling) : null;
		return !0;
	}
	function Ea() {
		for (var e = va; e;) e = Ei(e.nextSibling);
	}
	function Da() {
		va = _a = null, X = !1;
	}
	function Oa(e) {
		ya === null ? ya = [e] : ya.push(e);
	}
	var ka = C.ReactCurrentBatchConfig;
	function Aa(e, t, n) {
		if (e = n.ref, e !== null && typeof e != "function" && typeof e != "object") {
			if (n._owner) {
				if (n = n._owner, n) {
					if (n.tag !== 1) throw Error(a(309));
					var r = n.stateNode;
				}
				if (!r) throw Error(a(147, e));
				var i = r, o = "" + e;
				return t !== null && t.ref !== null && typeof t.ref == "function" && t.ref._stringRef === o ? t.ref : (t = function(e) {
					var t = i.refs;
					e === null ? delete t[o] : t[o] = e;
				}, t._stringRef = o, t);
			}
			if (typeof e != "string") throw Error(a(284));
			if (!n._owner) throw Error(a(290, e));
		}
		return e;
	}
	function ja(e, t) {
		throw e = Object.prototype.toString.call(t), Error(a(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
	}
	function Ma(e) {
		return (0, e._init)(e._payload);
	}
	function Na(e) {
		function t(t, n) {
			if (e) {
				var r = t.deletions;
				r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n);
			}
		}
		function n(n, r) {
			if (!e) return null;
			for (; r !== null;) t(n, r), r = r.sibling;
			return null;
		}
		function r(e, t) {
			for (e = /* @__PURE__ */ new Map(); t !== null;) t.key === null ? e.set(t.index, t) : e.set(t.key, t), t = t.sibling;
			return e;
		}
		function i(e, t) {
			return e = Jl(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 2, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 2), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = Ql(n, e.mode, r), t.return = e, t) : (t = i(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var a = n.type;
			return a === E ? d(e, t, n.props.children, r, n.key) : t !== null && (t.elementType === a || typeof a == "object" && a && a.$$typeof === F && Ma(a) === t.type) ? (r = i(t, n.props), r.ref = Aa(e, t, n), r.return = e, r) : (r = Yl(n.type, n.key, n.props, null, e.mode, r), r.ref = Aa(e, t, n), r.return = e, r);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = $l(n, e.mode, r), t.return = e, t) : (t = i(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, a) {
			return t === null || t.tag !== 7 ? (t = Xl(n, e.mode, r, a), t.return = e, t) : (t = i(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number") return t = Ql("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case w: return n = Yl(t.type, t.key, t.props, null, e.mode, n), n.ref = Aa(e, null, t), n.return = e, n;
					case T: return t = $l(t, e.mode, n), t.return = e, t;
					case F: return f(e, (0, t._init)(t._payload), n);
				}
				if (xe(t) || ne(t)) return t = Xl(t, e.mode, n, null), t.return = e, t;
				ja(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case w: return n.key === i ? l(e, t, n, r) : null;
					case T: return n.key === i ? u(e, t, n, r) : null;
					case F: return i = n._init, p(e, t, i(n._payload), r);
				}
				if (xe(n) || ne(n)) return i === null ? d(e, t, n, r, null) : null;
				ja(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case w: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case T: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case F:
						var a = r._init;
						return m(e, t, n, a(r._payload), i);
				}
				if (xe(r) || ne(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				ja(t, r);
			}
			return null;
		}
		function h(i, a, s, c) {
			for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
				d.index > h ? (g = d, d = null) : g = d.sibling;
				var _ = p(i, d, s[h], c);
				if (_ === null) {
					d === null && (d = g);
					break;
				}
				e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
			}
			if (h === s.length) return n(i, d), X && ma(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return X && ma(i, h), l;
			}
			for (d = r(i, d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && g.alternate !== null && d.delete(g.key === null ? h : g.key), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), X && ma(i, h), l;
		}
		function g(i, s, c, l) {
			var u = ne(c);
			if (typeof u != "function") throw Error(a(150));
			if (c = u.call(c), c == null) throw Error(a(151));
			for (var d = u = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
				h.index > g ? (_ = h, h = null) : _ = h.sibling;
				var y = p(i, h, v.value, l);
				if (y === null) {
					h === null && (h = _);
					break;
				}
				e && h && y.alternate === null && t(i, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _;
			}
			if (v.done) return n(i, h), X && ma(i, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(i, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return X && ma(i, g), u;
			}
			for (h = r(i, h); !v.done; g++, v = c.next()) v = m(h, i, g, v.value, l), v !== null && (e && v.alternate !== null && h.delete(v.key === null ? g : v.key), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(i, e);
			}), X && ma(i, g), u;
		}
		function _(e, r, a, o) {
			if (typeof a == "object" && a && a.type === E && a.key === null && (a = a.props.children), typeof a == "object" && a) {
				switch (a.$$typeof) {
					case w:
						e: {
							for (var c = a.key, l = r; l !== null;) {
								if (l.key === c) {
									if (c = a.type, c === E) {
										if (l.tag === 7) {
											n(e, l.sibling), r = i(l, a.props.children), r.return = e, e = r;
											break e;
										}
									} else if (l.elementType === c || typeof c == "object" && c && c.$$typeof === F && Ma(c) === l.type) {
										n(e, l.sibling), r = i(l, a.props), r.ref = Aa(e, l, a), r.return = e, e = r;
										break e;
									}
									n(e, l);
									break;
								}
								t(e, l), l = l.sibling;
							}
							a.type === E ? (r = Xl(a.props.children, e.mode, o, a.key), r.return = e, e = r) : (o = Yl(a.type, a.key, a.props, null, e.mode, o), o.ref = Aa(e, r, a), o.return = e, e = o);
						}
						return s(e);
					case T:
						e: {
							for (l = a.key; r !== null;) {
								if (r.key === l) {
									if (r.tag === 4 && r.stateNode.containerInfo === a.containerInfo && r.stateNode.implementation === a.implementation) {
										n(e, r.sibling), r = i(r, a.children || []), r.return = e, e = r;
										break e;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							r = $l(a, e.mode, o), r.return = e, e = r;
						}
						return s(e);
					case F: return l = a._init, _(e, r, l(a._payload), o);
				}
				if (xe(a)) return h(e, r, a, o);
				if (ne(a)) return g(e, r, a, o);
				ja(e, a);
			}
			return typeof a == "string" && a !== "" || typeof a == "number" ? (a = "" + a, r !== null && r.tag === 6 ? (n(e, r.sibling), r = i(r, a), r.return = e, e = r) : (n(e, r), r = Ql(a, e.mode, o), r.return = e, e = r), s(e)) : n(e, r);
		}
		return _;
	}
	var Pa = Na(!0), Fa = Na(!1), Ia = Vi(null), La = null, Ra = null, za = null;
	function Ba() {
		za = Ra = La = null;
	}
	function Va(e) {
		var t = Ia.current;
		q(Ia), e._currentValue = t;
	}
	function Ha(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function Ua(e, t) {
		La = e, za = Ra = null, e = e.dependencies, e !== null && e.firstContext !== null && ((e.lanes & t) !== 0 && (js = !0), e.firstContext = null);
	}
	function Wa(e) {
		var t = e._currentValue;
		if (za !== e) {
			if (e = {
				context: e,
				memoizedValue: t,
				next: null
			}, Ra === null) {
				if (La === null) throw Error(a(308));
				Ra = e, La.dependencies = {
					lanes: 0,
					firstContext: e
				};
			} else Ra = Ra.next = e;
		}
		return t;
	}
	var Ga = null;
	function Ka(e) {
		Ga === null ? Ga = [e] : Ga.push(e);
	}
	function qa(e, t, n, r) {
		var i = t.interleaved;
		return i === null ? (n.next = n, Ka(t)) : (n.next = i.next, i.next = n), t.interleaved = n, Ja(e, r);
	}
	function Ja(e, t) {
		e.lanes |= t;
		var n = e.alternate;
		for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null;) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
		return n.tag === 3 ? n.stateNode : null;
	}
	var Ya = !1;
	function Xa(e) {
		e.updateQueue = {
			baseState: e.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				interleaved: null,
				lanes: 0
			},
			effects: null
		};
	}
	function Za(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			effects: e.effects
		});
	}
	function Qa(e, t) {
		return {
			eventTime: e,
			lane: t,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function $a(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, $ & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, Ja(e, n);
		}
		return i = r.interleaved, i === null ? (t.next = t, Ka(r)) : (t.next = i.next, i.next = t), r.interleaved = t, Ja(e, n);
	}
	function eo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194240)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Bt(e, n);
		}
	}
	function to(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if (n = n.firstBaseUpdate, n !== null) {
				do {
					var o = {
						eventTime: n.eventTime,
						lane: n.lane,
						tag: n.tag,
						payload: n.payload,
						callback: n.callback,
						next: null
					};
					a === null ? i = a = o : a = a.next = o, n = n.next;
				} while (n !== null);
				a === null ? i = a = t : a = a.next = t;
			} else i = a = t;
			n = {
				baseState: r.baseState,
				firstBaseUpdate: i,
				lastBaseUpdate: a,
				shared: r.shared,
				effects: r.effects
			}, e.updateQueue = n;
		} else e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	function no(e, t, n, r) {
		var i = e.updateQueue;
		Ya = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, s = u.lastBaseUpdate, s !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane, p = s.eventTime;
				if ((r & f) === f) {
					u !== null && (u = u.next = {
						eventTime: p,
						lane: 0,
						tag: s.tag,
						payload: s.payload,
						callback: s.callback,
						next: null
					});
					e: {
						var m = e, h = s;
						switch (f = t, p = n, h.tag) {
							case 1:
								if (m = h.payload, typeof m == "function") {
									d = m.call(p, d, f);
									break e;
								}
								d = m;
								break e;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, f = typeof m == "function" ? m.call(p, d, f) : m, f == null) break e;
								d = I({}, d, f);
								break e;
							case 2: Ya = !0;
						}
					}
					s.callback !== null && s.lane !== 0 && (e.flags |= 64, f = i.effects, f === null ? i.effects = [s] : f.push(s));
				} else p = {
					eventTime: p,
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if (s = s.next, s === null) {
					if (s = i.shared.pending, s === null) break;
					f = s, s = f.next, f.next = null, i.lastBaseUpdate = f, i.shared.pending = null;
				}
			} while (1);
			if (u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, t = i.shared.interleaved, t !== null) {
				i = t;
				do
					o |= i.lane, i = i.next;
				while (i !== t);
			} else a === null && (i.shared.lanes = 0);
			qc |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function ro(e, t, n) {
		if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
			var r = e[t], i = r.callback;
			if (i !== null) {
				if (r.callback = null, r = n, typeof i != "function") throw Error(a(191, i));
				i.call(r);
			}
		}
	}
	var io = {}, ao = Vi(io), oo = Vi(io), so = Vi(io);
	function co(e) {
		if (e === io) throw Error(a(174));
		return e;
	}
	function lo(e, t) {
		switch (J(so, t), J(oo, e), J(ao, io), e = t.nodeType, e) {
			case 9:
			case 11:
				t = (t = t.documentElement) ? t.namespaceURI : Oe(null, "");
				break;
			default: e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = Oe(t, e);
		}
		q(ao), J(ao, t);
	}
	function uo() {
		q(ao), q(oo), q(so);
	}
	function fo(e) {
		co(so.current);
		var t = co(ao.current), n = Oe(t, e.type);
		t !== n && (J(oo, e), J(ao, n));
	}
	function po(e) {
		oo.current === e && (q(ao), q(oo));
	}
	var mo = Vi(0);
	function ho(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && (n = n.dehydrated, n === null || n.data === "$?" || n.data === "$!")) return t;
			} else if (t.tag === 19 && t.memoizedProps.revealOrder !== void 0) {
				if (t.flags & 128) return t;
			} else if (t.child !== null) {
				t.child.return = t, t = t.child;
				continue;
			}
			if (t === e) break;
			for (; t.sibling === null;) {
				if (t.return === null || t.return === e) return null;
				t = t.return;
			}
			t.sibling.return = t.return, t = t.sibling;
		}
		return null;
	}
	var go = [];
	function _o() {
		for (var e = 0; e < go.length; e++) go[e]._workInProgressVersionPrimary = null;
		go.length = 0;
	}
	var vo = C.ReactCurrentDispatcher, yo = C.ReactCurrentBatchConfig, bo = 0, Z = null, xo = null, So = null, Co = !1, wo = !1, To = 0, Eo = 0;
	function Do() {
		throw Error(a(321));
	}
	function Oo(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!Er(e[n], t[n])) return !1;
		return !0;
	}
	function ko(e, t, n, r, i, o) {
		if (bo = o, Z = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, vo.current = e === null || e.memoizedState === null ? fs : ps, e = n(r, i), wo) {
			o = 0;
			do {
				if (wo = !1, To = 0, 25 <= o) throw Error(a(301));
				o += 1, So = xo = null, t.updateQueue = null, vo.current = ms, e = n(r, i);
			} while (wo);
		}
		if (vo.current = ds, t = xo !== null && xo.next !== null, bo = 0, So = xo = Z = null, Co = !1, t) throw Error(a(300));
		return e;
	}
	function Ao() {
		var e = To !== 0;
		return To = 0, e;
	}
	function jo() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return So === null ? Z.memoizedState = So = e : So = So.next = e, So;
	}
	function Mo() {
		if (xo === null) {
			var e = Z.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = xo.next;
		var t = So === null ? Z.memoizedState : So.next;
		if (t !== null) So = t, xo = e;
		else {
			if (e === null) throw Error(a(310));
			xo = e, e = {
				memoizedState: xo.memoizedState,
				baseState: xo.baseState,
				baseQueue: xo.baseQueue,
				queue: xo.queue,
				next: null
			}, So === null ? Z.memoizedState = So = e : So = So.next = e;
		}
		return So;
	}
	function No(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function Po(e) {
		var t = Mo(), n = t.queue;
		if (n === null) throw Error(a(311));
		n.lastRenderedReducer = e;
		var r = xo, i = r.baseQueue, o = n.pending;
		if (o !== null) {
			if (i !== null) {
				var s = i.next;
				i.next = o.next, o.next = s;
			}
			r.baseQueue = i = o, n.pending = null;
		}
		if (i !== null) {
			o = i.next, r = r.baseState;
			var c = s = null, l = null, u = o;
			do {
				var d = u.lane;
				if ((bo & d) === d) l !== null && (l = l.next = {
					lane: 0,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}), r = u.hasEagerState ? u.eagerState : e(r, u.action);
				else {
					var f = {
						lane: d,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					};
					l === null ? (c = l = f, s = r) : l = l.next = f, Z.lanes |= d, qc |= d;
				}
				u = u.next;
			} while (u !== null && u !== o);
			l === null ? s = r : l.next = c, Er(r, t.memoizedState) || (js = !0), t.memoizedState = r, t.baseState = s, t.baseQueue = l, n.lastRenderedState = r;
		}
		if (e = n.interleaved, e !== null) {
			i = e;
			do
				o = i.lane, Z.lanes |= o, qc |= o, i = i.next;
			while (i !== e);
		} else i === null && (n.lanes = 0);
		return [t.memoizedState, n.dispatch];
	}
	function Fo(e) {
		var t = Mo(), n = t.queue;
		if (n === null) throw Error(a(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, i = n.pending, o = t.memoizedState;
		if (i !== null) {
			n.pending = null;
			var s = i = i.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== i);
			Er(o, t.memoizedState) || (js = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function Io() {}
	function Lo(e, t) {
		var n = Z, r = Mo(), i = t(), o = !Er(r.memoizedState, i);
		if (o && (r.memoizedState = i, js = !0), r = r.queue, Yo(Bo.bind(null, n, r, e), [e]), r.getSnapshot !== t || o || So !== null && So.memoizedState.tag & 1) {
			if (n.flags |= 2048, Wo(9, zo.bind(null, n, r, i, t), void 0, null), Bc === null) throw Error(a(349));
			bo & 30 || Ro(n, t, i);
		}
		return i;
	}
	function Ro(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = Z.updateQueue, t === null ? (t = {
			lastEffect: null,
			stores: null
		}, Z.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function zo(e, t, n, r) {
		t.value = n, t.getSnapshot = r, Vo(t) && Ho(e);
	}
	function Bo(e, t, n) {
		return n(function() {
			Vo(t) && Ho(e);
		});
	}
	function Vo(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !Er(e, n);
		} catch {
			return !0;
		}
	}
	function Ho(e) {
		var t = Ja(e, 1);
		t !== null && pl(t, e, 1, -1);
	}
	function Uo(e) {
		var t = jo();
		return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = {
			pending: null,
			interleaved: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: No,
			lastRenderedState: e
		}, t.queue = e, e = e.dispatch = ss.bind(null, Z, e), [t.memoizedState, e];
	}
	function Wo(e, t, n, r) {
		return e = {
			tag: e,
			create: t,
			destroy: n,
			deps: r,
			next: null
		}, t = Z.updateQueue, t === null ? (t = {
			lastEffect: null,
			stores: null
		}, Z.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
	}
	function Go() {
		return Mo().memoizedState;
	}
	function Ko(e, t, n, r) {
		var i = jo();
		Z.flags |= e, i.memoizedState = Wo(1 | t, n, void 0, r === void 0 ? null : r);
	}
	function qo(e, t, n, r) {
		var i = Mo();
		r = r === void 0 ? null : r;
		var a = void 0;
		if (xo !== null) {
			var o = xo.memoizedState;
			if (a = o.destroy, r !== null && Oo(r, o.deps)) {
				i.memoizedState = Wo(t, n, a, r);
				return;
			}
		}
		Z.flags |= e, i.memoizedState = Wo(1 | t, n, a, r);
	}
	function Jo(e, t) {
		return Ko(8390656, 8, e, t);
	}
	function Yo(e, t) {
		return qo(2048, 8, e, t);
	}
	function Xo(e, t) {
		return qo(4, 2, e, t);
	}
	function Zo(e, t) {
		return qo(4, 4, e, t);
	}
	function Qo(e, t) {
		if (typeof t == "function") return e = e(), t(e), function() {
			t(null);
		};
		if (t != null) return e = e(), t.current = e, function() {
			t.current = null;
		};
	}
	function $o(e, t, n) {
		return n = n == null ? null : n.concat([e]), qo(4, 4, Qo.bind(null, t, e), n);
	}
	function es() {}
	function ts(e, t) {
		var n = Mo();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return r !== null && t !== null && Oo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function ns(e, t) {
		var n = Mo();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return r !== null && t !== null && Oo(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
	}
	function rs(e, t, n) {
		return bo & 21 ? (Er(n, t) || (n = It(), Z.lanes |= n, qc |= n, e.baseState = !0), t) : (e.baseState && (e.baseState = !1, js = !0), e.memoizedState = n);
	}
	function is(e, t) {
		var n = V;
		V = n !== 0 && 4 > n ? n : 4, e(!0);
		var r = yo.transition;
		yo.transition = {};
		try {
			e(!1), t();
		} finally {
			V = n, yo.transition = r;
		}
	}
	function as() {
		return Mo().memoizedState;
	}
	function os(e, t, n) {
		var r = fl(e);
		if (n = {
			lane: r,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, cs(e)) ls(t, n);
		else if (n = qa(e, t, n, r), n !== null) {
			var i = dl();
			pl(n, e, r, i), us(n, t, r);
		}
	}
	function ss(e, t, n) {
		var r = fl(e), i = {
			lane: r,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (cs(e)) ls(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, Er(s, o)) {
					var c = t.interleaved;
					c === null ? (i.next = i, Ka(t)) : (i.next = c.next, c.next = i), t.interleaved = i;
					return;
				}
			} catch {}
			n = qa(e, t, i, r), n !== null && (i = dl(), pl(n, e, r, i), us(n, t, r));
		}
	}
	function cs(e) {
		var t = e.alternate;
		return e === Z || t !== null && t === Z;
	}
	function ls(e, t) {
		wo = Co = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function us(e, t, n) {
		if (n & 4194240) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Bt(e, n);
		}
	}
	var ds = {
		readContext: Wa,
		useCallback: Do,
		useContext: Do,
		useEffect: Do,
		useImperativeHandle: Do,
		useInsertionEffect: Do,
		useLayoutEffect: Do,
		useMemo: Do,
		useReducer: Do,
		useRef: Do,
		useState: Do,
		useDebugValue: Do,
		useDeferredValue: Do,
		useTransition: Do,
		useMutableSource: Do,
		useSyncExternalStore: Do,
		useId: Do,
		unstable_isNewReconciler: !1
	}, fs = {
		readContext: Wa,
		useCallback: function(e, t) {
			return jo().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: Wa,
		useEffect: Jo,
		useImperativeHandle: function(e, t, n) {
			return n = n == null ? null : n.concat([e]), Ko(4194308, 4, Qo.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Ko(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			return Ko(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = jo();
			return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
		},
		useReducer: function(e, t, n) {
			var r = jo();
			return t = n === void 0 ? t : n(t), r.memoizedState = r.baseState = t, e = {
				pending: null,
				interleaved: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: t
			}, r.queue = e, e = e.dispatch = os.bind(null, Z, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = jo();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: Uo,
		useDebugValue: es,
		useDeferredValue: function(e) {
			return jo().memoizedState = e;
		},
		useTransition: function() {
			var e = Uo(!1), t = e[0];
			return e = is.bind(null, e[1]), jo().memoizedState = e, [t, e];
		},
		useMutableSource: function() {},
		useSyncExternalStore: function(e, t, n) {
			var r = Z, i = jo();
			if (X) {
				if (n === void 0) throw Error(a(407));
				n = n();
			} else {
				if (n = t(), Bc === null) throw Error(a(349));
				bo & 30 || Ro(r, t, n);
			}
			i.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return i.queue = o, Jo(Bo.bind(null, r, o, e), [e]), r.flags |= 2048, Wo(9, zo.bind(null, r, o, n, t), void 0, null), n;
		},
		useId: function() {
			var e = jo(), t = Bc.identifierPrefix;
			if (X) {
				var n = pa, r = fa;
				n = (r & ~(1 << 32 - B(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = To++, 0 < n && (t += "H" + n.toString(32)), t += ":";
			} else n = Eo++, t = ":" + t + "r" + n.toString(32) + ":";
			return e.memoizedState = t;
		},
		unstable_isNewReconciler: !1
	}, ps = {
		readContext: Wa,
		useCallback: ts,
		useContext: Wa,
		useEffect: Yo,
		useImperativeHandle: $o,
		useInsertionEffect: Xo,
		useLayoutEffect: Zo,
		useMemo: ns,
		useReducer: Po,
		useRef: Go,
		useState: function() {
			return Po(No);
		},
		useDebugValue: es,
		useDeferredValue: function(e) {
			return rs(Mo(), xo.memoizedState, e);
		},
		useTransition: function() {
			return [Po(No)[0], Mo().memoizedState];
		},
		useMutableSource: Io,
		useSyncExternalStore: Lo,
		useId: as,
		unstable_isNewReconciler: !1
	}, ms = {
		readContext: Wa,
		useCallback: ts,
		useContext: Wa,
		useEffect: Yo,
		useImperativeHandle: $o,
		useInsertionEffect: Xo,
		useLayoutEffect: Zo,
		useMemo: ns,
		useReducer: Fo,
		useRef: Go,
		useState: function() {
			return Fo(No);
		},
		useDebugValue: es,
		useDeferredValue: function(e) {
			var t = Mo();
			return xo === null ? t.memoizedState = e : rs(t, xo.memoizedState, e);
		},
		useTransition: function() {
			return [Fo(No)[0], Mo().memoizedState];
		},
		useMutableSource: Io,
		useSyncExternalStore: Lo,
		useId: as,
		unstable_isNewReconciler: !1
	};
	function hs(e, t) {
		if (e && e.defaultProps) {
			for (var n in t = I({}, t), e = e.defaultProps, e) t[n] === void 0 && (t[n] = e[n]);
			return t;
		}
		return t;
	}
	function gs(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : I({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var _s = {
		isMounted: function(e) {
			return (e = e._reactInternals) ? ot(e) === e : !1;
		},
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = dl(), i = fl(e), a = Qa(r, i);
			a.payload = t, n != null && (a.callback = n), t = $a(e, a, i), t !== null && (pl(t, e, i, r), eo(t, e, i));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = dl(), i = fl(e), a = Qa(r, i);
			a.tag = 1, a.payload = t, n != null && (a.callback = n), t = $a(e, a, i), t !== null && (pl(t, e, i, r), eo(t, e, i));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = dl(), r = fl(e), i = Qa(n, r);
			i.tag = 2, t != null && (i.callback = t), t = $a(e, i, r), t !== null && (pl(t, e, r, n), eo(t, e, r));
		}
	};
	function vs(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Dr(n, r) || !Dr(i, a) : !0;
	}
	function ys(e, t, n) {
		var r = !1, i = Hi, a = t.contextType;
		return typeof a == "object" && a ? a = Wa(a) : (i = qi(t) ? Gi : Ui.current, r = t.contextTypes, a = (r = r != null) ? Ki(e, i) : Hi), t = new t(n, a), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = _s, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = i, e.__reactInternalMemoizedMaskedChildContext = a), t;
	}
	function bs(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && _s.enqueueReplaceState(t, t.state, null);
	}
	function xs(e, t, n, r) {
		var i = e.stateNode;
		i.props = n, i.state = e.memoizedState, i.refs = {}, Xa(e);
		var a = t.contextType;
		typeof a == "object" && a ? i.context = Wa(a) : (a = qi(t) ? Gi : Ui.current, i.context = Ki(e, a)), i.state = e.memoizedState, a = t.getDerivedStateFromProps, typeof a == "function" && (gs(e, t, a, n), i.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof i.getSnapshotBeforeUpdate == "function" || typeof i.UNSAFE_componentWillMount != "function" && typeof i.componentWillMount != "function" || (t = i.state, typeof i.componentWillMount == "function" && i.componentWillMount(), typeof i.UNSAFE_componentWillMount == "function" && i.UNSAFE_componentWillMount(), t !== i.state && _s.enqueueReplaceState(i, i.state, null), no(e, n, i, r), i.state = e.memoizedState), typeof i.componentDidMount == "function" && (e.flags |= 4194308);
	}
	function Ss(e, t) {
		try {
			var n = "", r = t;
			do
				n += se(r), r = r.return;
			while (r);
			var i = n;
		} catch (e) {
			i = "\nError generating stack: " + e.message + "\n" + e.stack;
		}
		return {
			value: e,
			source: t,
			stack: i,
			digest: null
		};
	}
	function Cs(e, t, n) {
		return {
			value: e,
			source: null,
			stack: n ?? null,
			digest: t ?? null
		};
	}
	var ws = typeof WeakMap == "function" ? WeakMap : Map;
	function Ts(e, t, n) {
		n = Qa(-1, n), n.tag = 3, n.payload = { element: null };
		var r = t.value;
		return n.callback = function() {
			tl || (tl = !0, nl = r);
		}, n;
	}
	function Es(e, t, n) {
		n = Qa(-1, n), n.tag = 3;
		var r = e.type.getDerivedStateFromError;
		if (typeof r == "function") {
			var i = t.value;
			n.payload = function() {
				return r(i);
			}, n.callback = function() {};
		}
		var a = e.stateNode;
		return a !== null && typeof a.componentDidCatch == "function" && (n.callback = function() {
			typeof r != "function" && (rl === null ? rl = /* @__PURE__ */ new Set([this]) : rl.add(this));
			var e = t.stack;
			this.componentDidCatch(t.value, { componentStack: e === null ? "" : e });
		}), n;
	}
	function Ds(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new ws();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (i.add(n), e = Rl.bind(null, e, t, n), t.then(e, e));
	}
	function Os(e) {
		do {
			var t;
			if ((t = e.tag === 13) && (t = e.memoizedState, t = t === null || t.dehydrated !== null), t) return e;
			e = e.return;
		} while (e !== null);
		return null;
	}
	function ks(e, t, n, r, i) {
		return e.mode & 1 ? (e.flags |= 65536, e.lanes = i, e) : (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = Qa(-1, 1), t.tag = 2, $a(n, t, 1))), n.lanes |= 1), e);
	}
	var As = C.ReactCurrentOwner, js = !1;
	function Ms(e, t, n, r) {
		t.child = e === null ? Fa(t, null, n, r) : Pa(t, e.child, n, r);
	}
	function Ns(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		return Ua(t, i), r = ko(e, t, n, r, a, i), n = Ao(), e !== null && !js ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i, $s(e, t, i)) : (X && n && ga(t), t.flags |= 1, Ms(e, t, r, i), t.child);
	}
	function Ps(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Kl(a) && a.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = a, Fs(e, t, a, r, i)) : (e = Yl(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, (e.lanes & i) === 0) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Dr : n, n(o, r) && e.ref === t.ref) return $s(e, t, i);
		}
		return t.flags |= 1, e = Jl(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Fs(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Dr(a, r) && e.ref === t.ref) {
				if (js = !1, t.pendingProps = r = a, (e.lanes & i) !== 0) e.flags & 131072 && (js = !0);
				else return t.lanes = e.lanes, $s(e, t, i);
			}
		}
		return Rs(e, t, n, r, i);
	}
	function Is(e, t, n) {
		var r = t.pendingProps, i = r.children, a = e === null ? null : e.memoizedState;
		if (r.mode === "hidden") {
			if (!(t.mode & 1)) t.memoizedState = {
				baseLanes: 0,
				cachePool: null,
				transitions: null
			}, J(Wc, Uc), Uc |= n;
			else {
				if (!(n & 0x40000000)) return e = a === null ? n : a.baseLanes | n, t.lanes = t.childLanes = 0x40000000, t.memoizedState = {
					baseLanes: e,
					cachePool: null,
					transitions: null
				}, t.updateQueue = null, J(Wc, Uc), Uc |= e, null;
				t.memoizedState = {
					baseLanes: 0,
					cachePool: null,
					transitions: null
				}, r = a === null ? n : a.baseLanes, J(Wc, Uc), Uc |= r;
			}
		} else a === null ? r = n : (r = a.baseLanes | n, t.memoizedState = null), J(Wc, Uc), Uc |= r;
		return Ms(e, t, i, n), t.child;
	}
	function Ls(e, t) {
		var n = t.ref;
		(e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
	}
	function Rs(e, t, n, r, i) {
		var a = qi(n) ? Gi : Ui.current;
		return a = Ki(t, a), Ua(t, i), n = ko(e, t, n, r, a, i), r = Ao(), e !== null && !js ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i, $s(e, t, i)) : (X && r && ga(t), t.flags |= 1, Ms(e, t, n, i), t.child);
	}
	function zs(e, t, n, r, i) {
		if (qi(n)) {
			var a = !0;
			Zi(t);
		} else a = !1;
		if (Ua(t, i), t.stateNode === null) Qs(e, t), ys(t, n, r), xs(t, n, r, i), r = !0;
		else if (e === null) {
			var o = t.stateNode, s = t.memoizedProps;
			o.props = s;
			var c = o.context, l = n.contextType;
			typeof l == "object" && l ? l = Wa(l) : (l = qi(n) ? Gi : Ui.current, l = Ki(t, l));
			var u = n.getDerivedStateFromProps, d = typeof u == "function" || typeof o.getSnapshotBeforeUpdate == "function";
			d || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (s !== r || c !== l) && bs(t, o, r, l), Ya = !1;
			var f = t.memoizedState;
			o.state = f, no(t, r, o, i), c = t.memoizedState, s !== r || f !== c || Wi.current || Ya ? (typeof u == "function" && (gs(t, n, u, r), c = t.memoizedState), (s = Ya || vs(t, n, s, r, f, c, l)) ? (d || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()), typeof o.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = c), o.props = r, o.state = c, o.context = l, r = s) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			o = t.stateNode, Za(e, t), s = t.memoizedProps, l = t.type === t.elementType ? s : hs(t.type, s), o.props = l, d = t.pendingProps, f = o.context, c = n.contextType, typeof c == "object" && c ? c = Wa(c) : (c = qi(n) ? Gi : Ui.current, c = Ki(t, c));
			var p = n.getDerivedStateFromProps;
			(u = typeof p == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (s !== d || f !== c) && bs(t, o, r, c), Ya = !1, f = t.memoizedState, o.state = f, no(t, r, o, i);
			var m = t.memoizedState;
			s !== d || f !== m || Wi.current || Ya ? (typeof p == "function" && (gs(t, n, p, r), m = t.memoizedState), (l = Ya || vs(t, n, l, r, f, m, c) || !1) ? (u || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(r, m, c), typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(r, m, c)), typeof o.componentDidUpdate == "function" && (t.flags |= 4), typeof o.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || s === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || s === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = m), o.props = r, o.state = m, o.context = c, r = l) : (typeof o.componentDidUpdate != "function" || s === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || s === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return Bs(e, t, n, r, a, i);
	}
	function Bs(e, t, n, r, i, a) {
		Ls(e, t);
		var o = !!(t.flags & 128);
		if (!r && !o) return i && Qi(t, n, !1), $s(e, t, a);
		r = t.stateNode, As.current = t;
		var s = o && typeof n.getDerivedStateFromError != "function" ? null : r.render();
		return t.flags |= 1, e !== null && o ? (t.child = Pa(t, e.child, null, a), t.child = Pa(t, null, s, a)) : Ms(e, t, s, a), t.memoizedState = r.state, i && Qi(t, n, !0), t.child;
	}
	function Vs(e) {
		var t = e.stateNode;
		t.pendingContext ? Yi(e, t.pendingContext, t.pendingContext !== t.context) : t.context && Yi(e, t.context, !1), lo(e, t.containerInfo);
	}
	function Hs(e, t, n, r, i) {
		return Da(), Oa(i), t.flags |= 256, Ms(e, t, n, r), t.child;
	}
	var Us = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0
	};
	function Ws(e) {
		return {
			baseLanes: e,
			cachePool: null,
			transitions: null
		};
	}
	function Gs(e, t, n) {
		var r = t.pendingProps, i = mo.current, a = !1, o = !!(t.flags & 128), s;
		if ((s = o) || (s = e !== null && e.memoizedState === null ? !1 : !!(i & 2)), s ? (a = !0, t.flags &= -129) : (e === null || e.memoizedState !== null) && (i |= 1), J(mo, i & 1), e === null) return Ca(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? (t.lanes = t.mode & 1 ? e.data === "$!" ? 8 : 0x40000000 : 1, null) : (o = r.children, e = r.fallback, a ? (r = t.mode, a = t.child, o = {
			mode: "hidden",
			children: o
		}, !(r & 1) && a !== null ? (a.childLanes = 0, a.pendingProps = o) : a = Zl(o, r, 0, null), e = Xl(e, r, n, null), a.return = t, e.return = t, a.sibling = e, t.child = a, t.child.memoizedState = Ws(n), t.memoizedState = Us, e) : Ks(t, o));
		if (i = e.memoizedState, i !== null && (s = i.dehydrated, s !== null)) return Js(e, t, o, r, s, i, n);
		if (a) {
			a = r.fallback, o = t.mode, i = e.child, s = i.sibling;
			var c = {
				mode: "hidden",
				children: r.children
			};
			return !(o & 1) && t.child !== i ? (r = t.child, r.childLanes = 0, r.pendingProps = c, t.deletions = null) : (r = Jl(i, c), r.subtreeFlags = i.subtreeFlags & 0xe00000), s === null ? (a = Xl(a, o, n, null), a.flags |= 2) : a = Jl(s, a), a.return = t, r.return = t, r.sibling = a, t.child = r, r = a, a = t.child, o = e.child.memoizedState, o = o === null ? Ws(n) : {
				baseLanes: o.baseLanes | n,
				cachePool: null,
				transitions: o.transitions
			}, a.memoizedState = o, a.childLanes = e.childLanes & ~n, t.memoizedState = Us, r;
		}
		return a = e.child, e = a.sibling, r = Jl(a, {
			mode: "visible",
			children: r.children
		}), !(t.mode & 1) && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
	}
	function Ks(e, t) {
		return t = Zl({
			mode: "visible",
			children: t
		}, e.mode, 0, null), t.return = e, e.child = t;
	}
	function qs(e, t, n, r) {
		return r !== null && Oa(r), Pa(t, e.child, null, n), e = Ks(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function Js(e, t, n, r, i, o, s) {
		if (n) return t.flags & 256 ? (t.flags &= -257, r = Cs(Error(a(422))), qs(e, t, s, r)) : t.memoizedState === null ? (o = r.fallback, i = t.mode, r = Zl({
			mode: "visible",
			children: r.children
		}, i, 0, null), o = Xl(o, i, s, null), o.flags |= 2, r.return = t, o.return = t, r.sibling = o, t.child = r, t.mode & 1 && Pa(t, e.child, null, s), t.child.memoizedState = Ws(s), t.memoizedState = Us, o) : (t.child = e.child, t.flags |= 128, null);
		if (!(t.mode & 1)) return qs(e, t, s, null);
		if (i.data === "$!") {
			if (r = i.nextSibling && i.nextSibling.dataset, r) var c = r.dgst;
			return r = c, o = Error(a(419)), r = Cs(o, r, void 0), qs(e, t, s, r);
		}
		if (c = (s & e.childLanes) !== 0, js || c) {
			if (r = Bc, r !== null) {
				switch (s & -s) {
					case 4:
						i = 2;
						break;
					case 16:
						i = 8;
						break;
					case 64:
					case 128:
					case 256:
					case 512:
					case 1024:
					case 2048:
					case 4096:
					case 8192:
					case 16384:
					case 32768:
					case 65536:
					case 131072:
					case 262144:
					case 524288:
					case 1048576:
					case 2097152:
					case 4194304:
					case 8388608:
					case 16777216:
					case 33554432:
					case 67108864:
						i = 32;
						break;
					case 536870912:
						i = 268435456;
						break;
					default: i = 0;
				}
				i = (i & (r.suspendedLanes | s)) === 0 ? i : 0, i !== 0 && i !== o.retryLane && (o.retryLane = i, Ja(e, i), pl(r, e, i, -1));
			}
			return Dl(), r = Cs(Error(a(421))), qs(e, t, s, r);
		}
		return i.data === "$?" ? (t.flags |= 128, t.child = e.child, t = Bl.bind(null, e), i._reactRetry = t, null) : (e = o.treeContext, va = Ei(i.nextSibling), _a = t, X = !0, ya = null, e !== null && (la[ua++] = fa, la[ua++] = pa, la[ua++] = da, fa = e.id, pa = e.overflow, da = t), t = Ks(t, r.children), t.flags |= 4096, t);
	}
	function Ys(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), Ha(e.return, t, n);
	}
	function Xs(e, t, n, r, i) {
		var a = e.memoizedState;
		a === null ? e.memoizedState = {
			isBackwards: t,
			rendering: null,
			renderingStartTime: 0,
			last: r,
			tail: n,
			tailMode: i
		} : (a.isBackwards = t, a.rendering = null, a.renderingStartTime = 0, a.last = r, a.tail = n, a.tailMode = i);
	}
	function Zs(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		if (Ms(e, t, r.children, n), r = mo.current, r & 2) r = r & 1 | 2, t.flags |= 128;
		else {
			if (e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
				if (e.tag === 13) e.memoizedState !== null && Ys(e, n, t);
				else if (e.tag === 19) Ys(e, n, t);
				else if (e.child !== null) {
					e.child.return = e, e = e.child;
					continue;
				}
				if (e === t) break;
				for (; e.sibling === null;) {
					if (e.return === null || e.return === t) break e;
					e = e.return;
				}
				e.sibling.return = e.return, e = e.sibling;
			}
			r &= 1;
		}
		if (J(mo, r), !(t.mode & 1)) t.memoizedState = null;
		else switch (i) {
			case "forwards":
				for (n = t.child, i = null; n !== null;) e = n.alternate, e !== null && ho(e) === null && (i = n), n = n.sibling;
				n = i, n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), Xs(t, !1, i, n, a);
				break;
			case "backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && ho(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				Xs(t, !0, n, null, a);
				break;
			case "together":
				Xs(t, !1, null, null, void 0);
				break;
			default: t.memoizedState = null;
		}
		return t.child;
	}
	function Qs(e, t) {
		!(t.mode & 1) && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
	}
	function $s(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), qc |= t.lanes, (n & t.childLanes) === 0) return null;
		if (e !== null && t.child !== e.child) throw Error(a(153));
		if (t.child !== null) {
			for (e = t.child, n = Jl(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Jl(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function ec(e, t, n) {
		switch (t.tag) {
			case 3:
				Vs(t), Da();
				break;
			case 5:
				fo(t);
				break;
			case 1:
				qi(t.type) && Zi(t);
				break;
			case 4:
				lo(t, t.stateNode.containerInfo);
				break;
			case 10:
				var r = t.type._context, i = t.memoizedProps.value;
				J(Ia, r._currentValue), r._currentValue = i;
				break;
			case 13:
				if (r = t.memoizedState, r !== null) return r.dehydrated === null ? (n & t.child.childLanes) === 0 ? (J(mo, mo.current & 1), e = $s(e, t, n), e === null ? null : e.sibling) : Gs(e, t, n) : (J(mo, mo.current & 1), t.flags |= 128, null);
				J(mo, mo.current & 1);
				break;
			case 19:
				if (r = (n & t.childLanes) !== 0, e.flags & 128) {
					if (r) return Zs(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), J(mo, mo.current), r) break;
				return null;
			case 22:
			case 23: return t.lanes = 0, Is(e, t, n);
		}
		return $s(e, t, n);
	}
	var tc = function(e, t) {
		for (var n = t.child; n !== null;) {
			if (n.tag === 5 || n.tag === 6) e.appendChild(n.stateNode);
			else if (n.tag !== 4 && n.child !== null) {
				n.child.return = n, n = n.child;
				continue;
			}
			if (n === t) break;
			for (; n.sibling === null;) {
				if (n.return === null || n.return === t) return;
				n = n.return;
			}
			n.sibling.return = n.return, n = n.sibling;
		}
	}, nc = function(e, t, n, r) {
		var i = e.memoizedProps;
		if (i !== r) {
			e = t.stateNode, co(ao.current);
			var a = null;
			switch (n) {
				case "input":
					i = he(e, i), r = he(e, r), a = [];
					break;
				case "select":
					i = I({}, i, { value: void 0 }), r = I({}, r, { value: void 0 }), a = [];
					break;
				case "textarea":
					i = Ce(e, i), r = Ce(e, r), a = [];
					break;
				default: typeof i.onClick != "function" && typeof r.onClick == "function" && (e.onclick = gi);
			}
			Fe(n, r);
			var o;
			for (u in n = null, i) if (!r.hasOwnProperty(u) && i.hasOwnProperty(u) && i[u] != null) {
				if (u === "style") {
					var c = i[u];
					for (o in c) c.hasOwnProperty(o) && (n ||= {}, n[o] = "");
				} else u !== "dangerouslySetInnerHTML" && u !== "children" && u !== "suppressContentEditableWarning" && u !== "suppressHydrationWarning" && u !== "autoFocus" && (s.hasOwnProperty(u) ? a ||= [] : (a ||= []).push(u, null));
			}
			for (u in r) {
				var l = r[u];
				if (c = i?.[u], r.hasOwnProperty(u) && l !== c && (l != null || c != null)) {
					if (u === "style") {
						if (c) {
							for (o in c) !c.hasOwnProperty(o) || l && l.hasOwnProperty(o) || (n ||= {}, n[o] = "");
							for (o in l) l.hasOwnProperty(o) && c[o] !== l[o] && (n ||= {}, n[o] = l[o]);
						} else n || (a ||= [], a.push(u, n)), n = l;
					} else u === "dangerouslySetInnerHTML" ? (l = l ? l.__html : void 0, c = c ? c.__html : void 0, l != null && c !== l && (a ||= []).push(u, l)) : u === "children" ? typeof l != "string" && typeof l != "number" || (a ||= []).push(u, "" + l) : u !== "suppressContentEditableWarning" && u !== "suppressHydrationWarning" && (s.hasOwnProperty(u) ? (l != null && u === "onScroll" && K("scroll", e), a || c === l || (a = [])) : (a ||= []).push(u, l));
				}
			}
			n && (a ||= []).push("style", n);
			var u = a;
			(t.updateQueue = u) && (t.flags |= 4);
		}
	}, rc = function(e, t, n, r) {
		n !== r && (t.flags |= 4);
	};
	function ic(e, t) {
		if (!X) switch (e.tailMode) {
			case "hidden":
				t = e.tail;
				for (var n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
				n === null ? e.tail = null : n.sibling = null;
				break;
			case "collapsed":
				n = e.tail;
				for (var r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
				r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
		}
	}
	function ac(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0xe00000, r |= i.flags & 0xe00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function oc(e, t, n) {
		var r = t.pendingProps;
		switch (Y(t), t.tag) {
			case 2:
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return ac(t), null;
			case 1: return qi(t.type) && Ji(), ac(t), null;
			case 3: return r = t.stateNode, uo(), q(Wi), q(Ui), _o(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (Ta(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, ya !== null && (_l(ya), ya = null))), ac(t), null;
			case 5:
				po(t);
				var i = co(so.current);
				if (n = t.type, e !== null && t.stateNode != null) nc(e, t, n, r, i), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(a(166));
						return ac(t), null;
					}
					if (e = co(ao.current), Ta(t)) {
						r = t.stateNode, n = t.type;
						var o = t.memoizedProps;
						switch (r[ki] = t, r[Ai] = o, e = !!(t.mode & 1), n) {
							case "dialog":
								K("cancel", r), K("close", r);
								break;
							case "iframe":
							case "object":
							case "embed":
								K("load", r);
								break;
							case "video":
							case "audio":
								for (i = 0; i < $r.length; i++) K($r[i], r);
								break;
							case "source":
								K("error", r);
								break;
							case "img":
							case "image":
							case "link":
								K("error", r), K("load", r);
								break;
							case "details":
								K("toggle", r);
								break;
							case "input":
								ge(r, o), K("invalid", r);
								break;
							case "select":
								r._wrapperState = { wasMultiple: !!o.multiple }, K("invalid", r);
								break;
							case "textarea": we(r, o), K("invalid", r);
						}
						for (var c in Fe(n, o), i = null, o) if (o.hasOwnProperty(c)) {
							var l = o[c];
							c === "children" ? typeof l == "string" ? r.textContent !== l && (!0 !== o.suppressHydrationWarning && hi(r.textContent, l, e), i = ["children", l]) : typeof l == "number" && r.textContent !== "" + l && (!0 !== o.suppressHydrationWarning && hi(r.textContent, l, e), i = ["children", "" + l]) : s.hasOwnProperty(c) && l != null && c === "onScroll" && K("scroll", r);
						}
						switch (n) {
							case "input":
								fe(r), ye(r, o, !0);
								break;
							case "textarea":
								fe(r), Ee(r);
								break;
							case "select":
							case "option": break;
							default: typeof o.onClick == "function" && (r.onclick = gi);
						}
						r = i, t.updateQueue = r, r !== null && (t.flags |= 4);
					} else {
						c = i.nodeType === 9 ? i : i.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = De(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = c.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = c.createElement(n, { is: r.is }) : (e = c.createElement(n), n === "select" && (c = e, r.multiple ? c.multiple = !0 : r.size && (c.size = r.size))) : e = c.createElementNS(e, n), e[ki] = t, e[Ai] = r, tc(e, t, !1, !1), t.stateNode = e;
						e: {
							switch (c = Ie(n, r), n) {
								case "dialog":
									K("cancel", e), K("close", e), i = r;
									break;
								case "iframe":
								case "object":
								case "embed":
									K("load", e), i = r;
									break;
								case "video":
								case "audio":
									for (i = 0; i < $r.length; i++) K($r[i], e);
									i = r;
									break;
								case "source":
									K("error", e), i = r;
									break;
								case "img":
								case "image":
								case "link":
									K("error", e), K("load", e), i = r;
									break;
								case "details":
									K("toggle", e), i = r;
									break;
								case "input":
									ge(e, r), i = he(e, r), K("invalid", e);
									break;
								case "option":
									i = r;
									break;
								case "select":
									e._wrapperState = { wasMultiple: !!r.multiple }, i = I({}, r, { value: void 0 }), K("invalid", e);
									break;
								case "textarea":
									we(e, r), i = Ce(e, r), K("invalid", e);
									break;
								default: i = r;
							}
							for (o in Fe(n, i), l = i, l) if (l.hasOwnProperty(o)) {
								var u = l[o];
								o === "style" ? z(e, u) : o === "dangerouslySetInnerHTML" ? (u = u ? u.__html : void 0, u != null && Ae(e, u)) : o === "children" ? typeof u == "string" ? (n !== "textarea" || u !== "") && je(e, u) : typeof u == "number" && je(e, "" + u) : o !== "suppressContentEditableWarning" && o !== "suppressHydrationWarning" && o !== "autoFocus" && (s.hasOwnProperty(o) ? u != null && o === "onScroll" && K("scroll", e) : u != null && S(e, o, u, c));
							}
							switch (n) {
								case "input":
									fe(e), ye(e, r, !1);
									break;
								case "textarea":
									fe(e), Ee(e);
									break;
								case "option":
									r.value != null && e.setAttribute("value", "" + le(r.value));
									break;
								case "select":
									e.multiple = !!r.multiple, o = r.value, o == null ? r.defaultValue != null && Se(e, !!r.multiple, r.defaultValue, !0) : Se(e, !!r.multiple, o, !1);
									break;
								default: typeof i.onClick == "function" && (e.onclick = gi);
							}
							switch (n) {
								case "button":
								case "input":
								case "select":
								case "textarea":
									r = !!r.autoFocus;
									break e;
								case "img":
									r = !0;
									break e;
								default: r = !1;
							}
						}
						r && (t.flags |= 4);
					}
					t.ref !== null && (t.flags |= 512, t.flags |= 2097152);
				}
				return ac(t), null;
			case 6:
				if (e && t.stateNode != null) rc(e, t, e.memoizedProps, r);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(a(166));
					if (n = co(so.current), co(ao.current), Ta(t)) {
						if (r = t.stateNode, n = t.memoizedProps, r[ki] = t, (o = r.nodeValue !== n) && (e = _a, e !== null)) switch (e.tag) {
							case 3:
								hi(r.nodeValue, n, !!(e.mode & 1));
								break;
							case 5: !0 !== e.memoizedProps.suppressHydrationWarning && hi(r.nodeValue, n, !!(e.mode & 1));
						}
						o && (t.flags |= 4);
					} else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[ki] = t, t.stateNode = r;
				}
				return ac(t), null;
			case 13:
				if (q(mo), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (X && va !== null && t.mode & 1 && !(t.flags & 128)) Ea(), Da(), t.flags |= 98560, o = !1;
					else if (o = Ta(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!o) throw Error(a(318));
							if (o = t.memoizedState, o = o === null ? null : o.dehydrated, !o) throw Error(a(317));
							o[ki] = t;
						} else Da(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						ac(t), o = !1;
					} else ya !== null && (_l(ya), ya = null), o = !0;
					if (!o) return t.flags & 65536 ? t : null;
				}
				return t.flags & 128 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, t.mode & 1 && (e === null || mo.current & 1 ? Gc === 0 && (Gc = 3) : Dl())), t.updateQueue !== null && (t.flags |= 4), ac(t), null);
			case 4: return uo(), e === null && ai(t.stateNode.containerInfo), ac(t), null;
			case 10: return Va(t.type._context), ac(t), null;
			case 17: return qi(t.type) && Ji(), ac(t), null;
			case 19:
				if (q(mo), o = t.memoizedState, o === null) return ac(t), null;
				if (r = !!(t.flags & 128), c = o.rendering, c === null) {
					if (r) ic(o, !1);
					else {
						if (Gc !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (c = ho(e), c !== null) {
								for (t.flags |= 128, ic(o, !1), r = c.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null;) o = n, e = r, o.flags &= 0xe00002, c = o.alternate, c === null ? (o.childLanes = 0, o.lanes = e, o.child = null, o.subtreeFlags = 0, o.memoizedProps = null, o.memoizedState = null, o.updateQueue = null, o.dependencies = null, o.stateNode = null) : (o.childLanes = c.childLanes, o.lanes = c.lanes, o.child = c.child, o.subtreeFlags = 0, o.deletions = null, o.memoizedProps = c.memoizedProps, o.memoizedState = c.memoizedState, o.updateQueue = c.updateQueue, o.type = c.type, e = c.dependencies, o.dependencies = e === null ? null : {
									lanes: e.lanes,
									firstContext: e.firstContext
								}), n = n.sibling;
								return J(mo, mo.current & 1 | 2), t.child;
							}
							e = e.sibling;
						}
						o.tail !== null && gt() > $c && (t.flags |= 128, r = !0, ic(o, !1), t.lanes = 4194304);
					}
				} else {
					if (!r) {
						if (e = ho(c), e !== null) {
							if (t.flags |= 128, r = !0, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), ic(o, !0), o.tail === null && o.tailMode === "hidden" && !c.alternate && !X) return ac(t), null;
						} else 2 * gt() - o.renderingStartTime > $c && n !== 0x40000000 && (t.flags |= 128, r = !0, ic(o, !1), t.lanes = 4194304);
					}
					o.isBackwards ? (c.sibling = t.child, t.child = c) : (n = o.last, n === null ? t.child = c : n.sibling = c, o.last = c);
				}
				return o.tail === null ? (ac(t), null) : (t = o.tail, o.rendering = t, o.tail = t.sibling, o.renderingStartTime = gt(), t.sibling = null, n = mo.current, J(mo, r ? n & 1 | 2 : n & 1), t);
			case 22:
			case 23: return Cl(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && t.mode & 1 ? Uc & 0x40000000 && (ac(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : ac(t), null;
			case 24:
			case 25: return null;
		}
		throw Error(a(156, t.tag));
	}
	function sc(e, t) {
		switch (Y(t), t.tag) {
			case 1: return qi(t.type) && Ji(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return uo(), q(Wi), q(Ui), _o(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 5: return po(t), null;
			case 13:
				if (q(mo), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(a(340));
					Da();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return q(mo), null;
			case 4: return uo(), null;
			case 10: return Va(t.type._context), null;
			case 22:
			case 23: return Cl(), null;
			default: return null;
		}
	}
	var cc = !1, lc = !1, uc = typeof WeakSet == "function" ? WeakSet : Set, Q = null;
	function dc(e, t) {
		var n = e.ref;
		if (n !== null) {
			if (typeof n == "function") try {
				n(null);
			} catch (n) {
				Ll(e, t, n);
			}
			else n.current = null;
		}
	}
	function fc(e, t, n) {
		try {
			n();
		} catch (n) {
			Ll(e, t, n);
		}
	}
	var pc = !1;
	function mc(e, t) {
		if (_i = dn, e = jr(), Mr(e)) {
			if ("selectionStart" in e) var n = {
				start: e.selectionStart,
				end: e.selectionEnd
			};
			else e: {
				n = (n = e.ownerDocument) && n.defaultView || window;
				var r = n.getSelection && n.getSelection();
				if (r && r.rangeCount !== 0) {
					n = r.anchorNode;
					var i = r.anchorOffset, o = r.focusNode;
					r = r.focusOffset;
					try {
						n.nodeType, o.nodeType;
					} catch {
						n = null;
						break e;
					}
					var s = 0, c = -1, l = -1, u = 0, d = 0, f = e, p = null;
					t: for (;;) {
						for (var m; f !== n || i !== 0 && f.nodeType !== 3 || (c = s + i), f !== o || r !== 0 && f.nodeType !== 3 || (l = s + r), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
						for (;;) {
							if (f === e) break t;
							if (p === n && ++u === i && (c = s), p === o && ++d === r && (l = s), (m = f.nextSibling) !== null) break;
							f = p, p = f.parentNode;
						}
						f = m;
					}
					n = c === -1 || l === -1 ? null : {
						start: c,
						end: l
					};
				} else n = null;
			}
			n ||= {
				start: 0,
				end: 0
			};
		} else n = null;
		for (vi = {
			focusedElem: e,
			selectionRange: n
		}, dn = !1, Q = t; Q !== null;) if (t = Q, e = t.child, t.subtreeFlags & 1028 && e !== null) e.return = t, Q = e;
		else for (; Q !== null;) {
			t = Q;
			try {
				var h = t.alternate;
				if (t.flags & 1024) switch (t.tag) {
					case 0:
					case 11:
					case 15: break;
					case 1:
						if (h !== null) {
							var g = h.memoizedProps, _ = h.memoizedState, v = t.stateNode;
							v.__reactInternalSnapshotBeforeUpdate = v.getSnapshotBeforeUpdate(t.elementType === t.type ? g : hs(t.type, g), _);
						}
						break;
					case 3:
						var y = t.stateNode.containerInfo;
						y.nodeType === 1 ? y.textContent = "" : y.nodeType === 9 && y.documentElement && y.removeChild(y.documentElement);
						break;
					case 5:
					case 6:
					case 4:
					case 17: break;
					default: throw Error(a(163));
				}
			} catch (e) {
				Ll(t, t.return, e);
			}
			if (e = t.sibling, e !== null) {
				e.return = t.return, Q = e;
				break;
			}
			Q = t.return;
		}
		return h = pc, pc = !1, h;
	}
	function hc(e, t, n) {
		var r = t.updateQueue;
		if (r = r === null ? null : r.lastEffect, r !== null) {
			var i = r = r.next;
			do {
				if ((i.tag & e) === e) {
					var a = i.destroy;
					i.destroy = void 0, a !== void 0 && fc(t, n, a);
				}
				i = i.next;
			} while (i !== r);
		}
	}
	function gc(e, t) {
		if (t = t.updateQueue, t = t === null ? null : t.lastEffect, t !== null) {
			var n = t = t.next;
			do {
				if ((n.tag & e) === e) {
					var r = n.create;
					n.destroy = r();
				}
				n = n.next;
			} while (n !== t);
		}
	}
	function _c(e) {
		var t = e.ref;
		if (t !== null) {
			var n = e.stateNode;
			e.tag, e = n, typeof t == "function" ? t(e) : t.current = e;
		}
	}
	function vc(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, vc(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[ki], delete t[Ai], delete t[Mi], delete t[Ni], delete t[Pi])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	function yc(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 4;
	}
	function bc(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || yc(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function xc(e, t, n) {
		var r = e.tag;
		if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = gi));
		else if (r !== 4 && (e = e.child, e !== null)) for (xc(e, t, n), e = e.sibling; e !== null;) xc(e, t, n), e = e.sibling;
	}
	function Sc(e, t, n) {
		var r = e.tag;
		if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
		else if (r !== 4 && (e = e.child, e !== null)) for (Sc(e, t, n), e = e.sibling; e !== null;) Sc(e, t, n), e = e.sibling;
	}
	var Cc = null, wc = !1;
	function Tc(e, t, n) {
		for (n = n.child; n !== null;) Ec(e, t, n), n = n.sibling;
	}
	function Ec(e, t, n) {
		if (wt && typeof wt.onCommitFiberUnmount == "function") try {
			wt.onCommitFiberUnmount(Ct, n);
		} catch {}
		switch (n.tag) {
			case 5: lc || dc(n, t);
			case 6:
				var r = Cc, i = wc;
				Cc = null, Tc(e, t, n), Cc = r, wc = i, Cc !== null && (wc ? (e = Cc, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : Cc.removeChild(n.stateNode));
				break;
			case 18:
				Cc !== null && (wc ? (e = Cc, n = n.stateNode, e.nodeType === 8 ? Ti(e.parentNode, n) : e.nodeType === 1 && Ti(e, n), ln(e)) : Ti(Cc, n.stateNode));
				break;
			case 4:
				r = Cc, i = wc, Cc = n.stateNode.containerInfo, wc = !0, Tc(e, t, n), Cc = r, wc = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				if (!lc && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
					i = r = r.next;
					do {
						var a = i, o = a.destroy;
						a = a.tag, o !== void 0 && (a & 2 || a & 4) && fc(n, t, o), i = i.next;
					} while (i !== r);
				}
				Tc(e, t, n);
				break;
			case 1:
				if (!lc && (dc(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
					r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
				} catch (e) {
					Ll(n, t, e);
				}
				Tc(e, t, n);
				break;
			case 21:
				Tc(e, t, n);
				break;
			case 22:
				n.mode & 1 ? (lc = (r = lc) || n.memoizedState !== null, Tc(e, t, n), lc = r) : Tc(e, t, n);
				break;
			default: Tc(e, t, n);
		}
	}
	function Dc(e) {
		var t = e.updateQueue;
		if (t !== null) {
			e.updateQueue = null;
			var n = e.stateNode;
			n === null && (n = e.stateNode = new uc()), t.forEach(function(t) {
				var r = Vl.bind(null, e, t);
				n.has(t) || (n.add(t), t.then(r, r));
			});
		}
	}
	function Oc(e, t) {
		var n = t.deletions;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			try {
				var o = e, s = t, c = s;
				e: for (; c !== null;) {
					switch (c.tag) {
						case 5:
							Cc = c.stateNode, wc = !1;
							break e;
						case 3:
						case 4:
							Cc = c.stateNode.containerInfo, wc = !0;
							break e;
					}
					c = c.return;
				}
				if (Cc === null) throw Error(a(160));
				Ec(o, s, i), Cc = null, wc = !1;
				var l = i.alternate;
				l !== null && (l.return = null), i.return = null;
			} catch (e) {
				Ll(i, t, e);
			}
		}
		if (t.subtreeFlags & 12854) for (t = t.child; t !== null;) kc(t, e), t = t.sibling;
	}
	function kc(e, t) {
		var n = e.alternate, r = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (Oc(t, e), Ac(e), r & 4) {
					try {
						hc(3, e, e.return), gc(3, e);
					} catch (t) {
						Ll(e, e.return, t);
					}
					try {
						hc(5, e, e.return);
					} catch (t) {
						Ll(e, e.return, t);
					}
				}
				break;
			case 1:
				Oc(t, e), Ac(e), r & 512 && n !== null && dc(n, n.return);
				break;
			case 5:
				if (Oc(t, e), Ac(e), r & 512 && n !== null && dc(n, n.return), e.flags & 32) {
					var i = e.stateNode;
					try {
						je(i, "");
					} catch (t) {
						Ll(e, e.return, t);
					}
				}
				if (r & 4 && (i = e.stateNode, i != null)) {
					var o = e.memoizedProps, s = n === null ? o : n.memoizedProps, c = e.type, l = e.updateQueue;
					if (e.updateQueue = null, l !== null) try {
						c === "input" && o.type === "radio" && o.name != null && _e(i, o), Ie(c, s);
						var u = Ie(c, o);
						for (s = 0; s < l.length; s += 2) {
							var d = l[s], f = l[s + 1];
							d === "style" ? z(i, f) : d === "dangerouslySetInnerHTML" ? Ae(i, f) : d === "children" ? je(i, f) : S(i, d, f, u);
						}
						switch (c) {
							case "input":
								ve(i, o);
								break;
							case "textarea":
								Te(i, o);
								break;
							case "select":
								var p = i._wrapperState.wasMultiple;
								i._wrapperState.wasMultiple = !!o.multiple;
								var m = o.value;
								m == null ? p !== !!o.multiple && (o.defaultValue == null ? Se(i, !!o.multiple, o.multiple ? [] : "", !1) : Se(i, !!o.multiple, o.defaultValue, !0)) : Se(i, !!o.multiple, m, !1);
						}
						i[Ai] = o;
					} catch (t) {
						Ll(e, e.return, t);
					}
				}
				break;
			case 6:
				if (Oc(t, e), Ac(e), r & 4) {
					if (e.stateNode === null) throw Error(a(162));
					i = e.stateNode, o = e.memoizedProps;
					try {
						i.nodeValue = o;
					} catch (t) {
						Ll(e, e.return, t);
					}
				}
				break;
			case 3:
				if (Oc(t, e), Ac(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
					ln(t.containerInfo);
				} catch (t) {
					Ll(e, e.return, t);
				}
				break;
			case 4:
				Oc(t, e), Ac(e);
				break;
			case 13:
				Oc(t, e), Ac(e), i = e.child, i.flags & 8192 && (o = i.memoizedState !== null, i.stateNode.isHidden = o, !o || i.alternate !== null && i.alternate.memoizedState !== null || (Qc = gt())), r & 4 && Dc(e);
				break;
			case 22:
				if (d = n !== null && n.memoizedState !== null, e.mode & 1 ? (lc = (u = lc) || d, Oc(t, e), lc = u) : Oc(t, e), Ac(e), r & 8192) {
					if (u = e.memoizedState !== null, (e.stateNode.isHidden = u) && !d && e.mode & 1) for (Q = e, d = e.child; d !== null;) {
						for (f = Q = d; Q !== null;) {
							switch (p = Q, m = p.child, p.tag) {
								case 0:
								case 11:
								case 14:
								case 15:
									hc(4, p, p.return);
									break;
								case 1:
									dc(p, p.return);
									var h = p.stateNode;
									if (typeof h.componentWillUnmount == "function") {
										r = p, n = p.return;
										try {
											t = r, h.props = t.memoizedProps, h.state = t.memoizedState, h.componentWillUnmount();
										} catch (e) {
											Ll(r, n, e);
										}
									}
									break;
								case 5:
									dc(p, p.return);
									break;
								case 22: if (p.memoizedState !== null) {
									Pc(f);
									continue;
								}
							}
							m === null ? Pc(f) : (m.return = p, Q = m);
						}
						d = d.sibling;
					}
					e: for (d = null, f = e;;) {
						if (f.tag === 5) {
							if (d === null) {
								d = f;
								try {
									i = f.stateNode, u ? (o = i.style, typeof o.setProperty == "function" ? o.setProperty("display", "none", "important") : o.display = "none") : (c = f.stateNode, l = f.memoizedProps.style, s = l != null && l.hasOwnProperty("display") ? l.display : null, c.style.display = R("display", s));
								} catch (t) {
									Ll(e, e.return, t);
								}
							}
						} else if (f.tag === 6) {
							if (d === null) try {
								f.stateNode.nodeValue = u ? "" : f.memoizedProps;
							} catch (t) {
								Ll(e, e.return, t);
							}
						} else if ((f.tag !== 22 && f.tag !== 23 || f.memoizedState === null || f === e) && f.child !== null) {
							f.child.return = f, f = f.child;
							continue;
						}
						if (f === e) break;
						for (; f.sibling === null;) {
							if (f.return === null || f.return === e) break e;
							d === f && (d = null), f = f.return;
						}
						d === f && (d = null), f.sibling.return = f.return, f = f.sibling;
					}
				}
				break;
			case 19:
				Oc(t, e), Ac(e), r & 4 && Dc(e);
				break;
			case 21: break;
			default: Oc(t, e), Ac(e);
		}
	}
	function Ac(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				e: {
					for (var n = e.return; n !== null;) {
						if (yc(n)) {
							var r = n;
							break e;
						}
						n = n.return;
					}
					throw Error(a(160));
				}
				switch (r.tag) {
					case 5:
						var i = r.stateNode;
						r.flags & 32 && (je(i, ""), r.flags &= -33), Sc(e, bc(e), i);
						break;
					case 3:
					case 4:
						var o = r.stateNode.containerInfo;
						xc(e, bc(e), o);
						break;
					default: throw Error(a(161));
				}
			} catch (t) {
				Ll(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function jc(e, t, n) {
		Q = e, Mc(e, t, n);
	}
	function Mc(e, t, n) {
		for (var r = !!(e.mode & 1); Q !== null;) {
			var i = Q, a = i.child;
			if (i.tag === 22 && r) {
				var o = i.memoizedState !== null || cc;
				if (!o) {
					var s = i.alternate, c = s !== null && s.memoizedState !== null || lc;
					s = cc;
					var l = lc;
					if (cc = o, (lc = c) && !l) for (Q = i; Q !== null;) o = Q, c = o.child, o.tag === 22 && o.memoizedState !== null || c === null ? Fc(i) : (c.return = o, Q = c);
					for (; a !== null;) Q = a, Mc(a, t, n), a = a.sibling;
					Q = i, cc = s, lc = l;
				}
				Nc(e, t, n);
			} else i.subtreeFlags & 8772 && a !== null ? (a.return = i, Q = a) : Nc(e, t, n);
		}
	}
	function Nc(e) {
		for (; Q !== null;) {
			var t = Q;
			if (t.flags & 8772) {
				var n = t.alternate;
				try {
					if (t.flags & 8772) switch (t.tag) {
						case 0:
						case 11:
						case 15:
							lc || gc(5, t);
							break;
						case 1:
							var r = t.stateNode;
							if (t.flags & 4 && !lc) {
								if (n === null) r.componentDidMount();
								else {
									var i = t.elementType === t.type ? n.memoizedProps : hs(t.type, n.memoizedProps);
									r.componentDidUpdate(i, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
								}
							}
							var o = t.updateQueue;
							o !== null && ro(t, o, r);
							break;
						case 3:
							var s = t.updateQueue;
							if (s !== null) {
								if (n = null, t.child !== null) switch (t.child.tag) {
									case 5:
									case 1: n = t.child.stateNode;
								}
								ro(t, s, n);
							}
							break;
						case 5:
							var c = t.stateNode;
							if (n === null && t.flags & 4) {
								n = c;
								var l = t.memoizedProps;
								switch (t.type) {
									case "button":
									case "input":
									case "select":
									case "textarea":
										l.autoFocus && n.focus();
										break;
									case "img": l.src && (n.src = l.src);
								}
							}
							break;
						case 6:
						case 4:
						case 12: break;
						case 13:
							if (t.memoizedState === null) {
								var u = t.alternate;
								if (u !== null) {
									var d = u.memoizedState;
									if (d !== null) {
										var f = d.dehydrated;
										f !== null && ln(f);
									}
								}
							}
							break;
						case 19:
						case 17:
						case 21:
						case 22:
						case 23:
						case 25: break;
						default: throw Error(a(163));
					}
					lc || t.flags & 512 && _c(t);
				} catch (e) {
					Ll(t, t.return, e);
				}
			}
			if (t === e) {
				Q = null;
				break;
			}
			if (n = t.sibling, n !== null) {
				n.return = t.return, Q = n;
				break;
			}
			Q = t.return;
		}
	}
	function Pc(e) {
		for (; Q !== null;) {
			var t = Q;
			if (t === e) {
				Q = null;
				break;
			}
			var n = t.sibling;
			if (n !== null) {
				n.return = t.return, Q = n;
				break;
			}
			Q = t.return;
		}
	}
	function Fc(e) {
		for (; Q !== null;) {
			var t = Q;
			try {
				switch (t.tag) {
					case 0:
					case 11:
					case 15:
						var n = t.return;
						try {
							gc(4, t);
						} catch (e) {
							Ll(t, n, e);
						}
						break;
					case 1:
						var r = t.stateNode;
						if (typeof r.componentDidMount == "function") {
							var i = t.return;
							try {
								r.componentDidMount();
							} catch (e) {
								Ll(t, i, e);
							}
						}
						var a = t.return;
						try {
							_c(t);
						} catch (e) {
							Ll(t, a, e);
						}
						break;
					case 5:
						var o = t.return;
						try {
							_c(t);
						} catch (e) {
							Ll(t, o, e);
						}
				}
			} catch (e) {
				Ll(t, t.return, e);
			}
			if (t === e) {
				Q = null;
				break;
			}
			var s = t.sibling;
			if (s !== null) {
				s.return = t.return, Q = s;
				break;
			}
			Q = t.return;
		}
	}
	var Ic = Math.ceil, Lc = C.ReactCurrentDispatcher, Rc = C.ReactCurrentOwner, zc = C.ReactCurrentBatchConfig, $ = 0, Bc = null, Vc = null, Hc = 0, Uc = 0, Wc = Vi(0), Gc = 0, Kc = null, qc = 0, Jc = 0, Yc = 0, Xc = null, Zc = null, Qc = 0, $c = 1e400, el = null, tl = !1, nl = null, rl = null, il = !1, al = null, ol = 0, sl = 0, cl = null, ll = -1, ul = 0;
	function dl() {
		return $ & 6 ? gt() : ll === -1 ? ll = gt() : ll;
	}
	function fl(e) {
		return e.mode & 1 ? $ & 2 && Hc !== 0 ? Hc & -Hc : ka.transition === null ? (e = V, e === 0 && (e = window.event, e = e === void 0 ? 16 : _n(e.type)), e) : (ul === 0 && (ul = It()), ul) : 1;
	}
	function pl(e, t, n, r) {
		if (50 < sl) throw sl = 0, cl = null, Error(a(185));
		Rt(e, n, r), $ & 2 && e === Bc || (e === Bc && (!($ & 2) && (Jc |= n), Gc === 4 && yl(e, Hc)), ml(e, r), n === 1 && $ === 0 && !(t.mode & 1) && ($c = gt() + 500, ea && ia()));
	}
	function ml(e, t) {
		var n = e.callbackNode;
		Pt(e, t);
		var r = Mt(e, e === Bc ? Hc : 0);
		if (r === 0) n !== null && pt(n), e.callbackNode = null, e.callbackPriority = 0;
		else if (t = r & -r, e.callbackPriority !== t) {
			if (n != null && pt(n), t === 1) e.tag === 0 ? ra(bl.bind(null, e)) : na(bl.bind(null, e)), Ci(function() {
				!($ & 6) && ia();
			}), n = null;
			else {
				switch (Vt(r)) {
					case 1:
						n = vt;
						break;
					case 4:
						n = yt;
						break;
					case 16:
						n = bt;
						break;
					case 536870912:
						n = St;
						break;
					default: n = bt;
				}
				n = Ul(n, hl.bind(null, e));
			}
			e.callbackPriority = t, e.callbackNode = n;
		}
	}
	function hl(e, t) {
		if (ll = -1, ul = 0, $ & 6) throw Error(a(327));
		var n = e.callbackNode;
		if (Fl() && e.callbackNode !== n) return null;
		var r = Mt(e, e === Bc ? Hc : 0);
		if (r === 0) return null;
		if (r & 30 || (r & e.expiredLanes) !== 0 || t) t = Ol(e, r);
		else {
			t = r;
			var i = $;
			$ |= 2;
			var o = El();
			(Bc !== e || Hc !== t) && (el = null, $c = gt() + 500, wl(e, t));
			do
				try {
					Al();
					break;
				} catch (t) {
					Tl(e, t);
				}
			while (1);
			Ba(), Lc.current = o, $ = i, Vc === null ? (Bc = null, Hc = 0, t = Gc) : t = 0;
		}
		if (t !== 0) {
			if (t === 2 && (i = Ft(e), i !== 0 && (r = i, t = gl(e, i))), t === 1) throw n = Kc, wl(e, 0), yl(e, r), ml(e, gt()), n;
			if (t === 6) yl(e, r);
			else {
				if (i = e.current.alternate, !(r & 30) && !vl(i) && (t = Ol(e, r), t === 2 && (o = Ft(e), o !== 0 && (r = o, t = gl(e, o))), t === 1)) throw n = Kc, wl(e, 0), yl(e, r), ml(e, gt()), n;
				switch (e.finishedWork = i, e.finishedLanes = r, t) {
					case 0:
					case 1: throw Error(a(345));
					case 2:
						Nl(e, Zc, el);
						break;
					case 3:
						if (yl(e, r), (r & 0x7c00000) === r && (t = Qc + 500 - gt(), 10 < t)) {
							if (Mt(e, 0) !== 0) break;
							if (i = e.suspendedLanes, (i & r) !== r) {
								dl(), e.pingedLanes |= e.suspendedLanes & i;
								break;
							}
							e.timeoutHandle = bi(Nl.bind(null, e, Zc, el), t);
							break;
						}
						Nl(e, Zc, el);
						break;
					case 4:
						if (yl(e, r), (r & 4194240) === r) break;
						for (t = e.eventTimes, i = -1; 0 < r;) {
							var s = 31 - B(r);
							o = 1 << s, s = t[s], s > i && (i = s), r &= ~o;
						}
						if (r = i, r = gt() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * Ic(r / 1960)) - r, 10 < r) {
							e.timeoutHandle = bi(Nl.bind(null, e, Zc, el), r);
							break;
						}
						Nl(e, Zc, el);
						break;
					case 5:
						Nl(e, Zc, el);
						break;
					default: throw Error(a(329));
				}
			}
		}
		return ml(e, gt()), e.callbackNode === n ? hl.bind(null, e) : null;
	}
	function gl(e, t) {
		var n = Xc;
		return e.current.memoizedState.isDehydrated && (wl(e, t).flags |= 256), e = Ol(e, t), e !== 2 && (t = Zc, Zc = n, t !== null && _l(t)), e;
	}
	function _l(e) {
		Zc === null ? Zc = e : Zc.push.apply(Zc, e);
	}
	function vl(e) {
		for (var t = e;;) {
			if (t.flags & 16384) {
				var n = t.updateQueue;
				if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
					var i = n[r], a = i.getSnapshot;
					i = i.value;
					try {
						if (!Er(a(), i)) return !1;
					} catch {
						return !1;
					}
				}
			}
			if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
			else {
				if (t === e) break;
				for (; t.sibling === null;) {
					if (t.return === null || t.return === e) return !0;
					t = t.return;
				}
				t.sibling.return = t.return, t = t.sibling;
			}
		}
		return !0;
	}
	function yl(e, t) {
		for (t &= ~Yc, t &= ~Jc, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t;) {
			var n = 31 - B(t), r = 1 << n;
			e[n] = -1, t &= ~r;
		}
	}
	function bl(e) {
		if ($ & 6) throw Error(a(327));
		Fl();
		var t = Mt(e, 0);
		if (!(t & 1)) return ml(e, gt()), null;
		var n = Ol(e, t);
		if (e.tag !== 0 && n === 2) {
			var r = Ft(e);
			r !== 0 && (t = r, n = gl(e, r));
		}
		if (n === 1) throw n = Kc, wl(e, 0), yl(e, t), ml(e, gt()), n;
		if (n === 6) throw Error(a(345));
		return e.finishedWork = e.current.alternate, e.finishedLanes = t, Nl(e, Zc, el), ml(e, gt()), null;
	}
	function xl(e, t) {
		var n = $;
		$ |= 1;
		try {
			return e(t);
		} finally {
			$ = n, $ === 0 && ($c = gt() + 500, ea && ia());
		}
	}
	function Sl(e) {
		al !== null && al.tag === 0 && !($ & 6) && Fl();
		var t = $;
		$ |= 1;
		var n = zc.transition, r = V;
		try {
			if (zc.transition = null, V = 1, e) return e();
		} finally {
			V = r, zc.transition = n, $ = t, !($ & 6) && ia();
		}
	}
	function Cl() {
		Uc = Wc.current, q(Wc);
	}
	function wl(e, t) {
		e.finishedWork = null, e.finishedLanes = 0;
		var n = e.timeoutHandle;
		if (n !== -1 && (e.timeoutHandle = -1, xi(n)), Vc !== null) for (n = Vc.return; n !== null;) {
			var r = n;
			switch (Y(r), r.tag) {
				case 1:
					r = r.type.childContextTypes, r != null && Ji();
					break;
				case 3:
					uo(), q(Wi), q(Ui), _o();
					break;
				case 5:
					po(r);
					break;
				case 4:
					uo();
					break;
				case 13:
				case 19:
					q(mo);
					break;
				case 10:
					Va(r.type._context);
					break;
				case 22:
				case 23: Cl();
			}
			n = n.return;
		}
		if (Bc = e, Vc = e = Jl(e.current, null), Hc = Uc = t, Gc = 0, Kc = null, Yc = Jc = qc = 0, Zc = Xc = null, Ga !== null) {
			for (t = 0; t < Ga.length; t++) if (n = Ga[t], r = n.interleaved, r !== null) {
				n.interleaved = null;
				var i = r.next, a = n.pending;
				if (a !== null) {
					var o = a.next;
					a.next = i, r.next = o;
				}
				n.pending = r;
			}
			Ga = null;
		}
		return e;
	}
	function Tl(e, t) {
		do {
			var n = Vc;
			try {
				if (Ba(), vo.current = ds, Co) {
					for (var r = Z.memoizedState; r !== null;) {
						var i = r.queue;
						i !== null && (i.pending = null), r = r.next;
					}
					Co = !1;
				}
				if (bo = 0, So = xo = Z = null, wo = !1, To = 0, Rc.current = null, n === null || n.return === null) {
					Gc = 1, Kc = t, Vc = null;
					break;
				}
				e: {
					var o = e, s = n.return, c = n, l = t;
					if (t = Hc, c.flags |= 32768, typeof l == "object" && l && typeof l.then == "function") {
						var u = l, d = c, f = d.tag;
						if (!(d.mode & 1) && (f === 0 || f === 11 || f === 15)) {
							var p = d.alternate;
							p ? (d.updateQueue = p.updateQueue, d.memoizedState = p.memoizedState, d.lanes = p.lanes) : (d.updateQueue = null, d.memoizedState = null);
						}
						var m = Os(s);
						if (m !== null) {
							m.flags &= -257, ks(m, s, c, o, t), m.mode & 1 && Ds(o, u, t), t = m, l = u;
							var h = t.updateQueue;
							if (h === null) {
								var g = /* @__PURE__ */ new Set();
								g.add(l), t.updateQueue = g;
							} else h.add(l);
							break e;
						}
						if (!(t & 1)) {
							Ds(o, u, t), Dl();
							break e;
						}
						l = Error(a(426));
					} else if (X && c.mode & 1) {
						var _ = Os(s);
						if (_ !== null) {
							!(_.flags & 65536) && (_.flags |= 256), ks(_, s, c, o, t), Oa(Ss(l, c));
							break e;
						}
					}
					o = l = Ss(l, c), Gc !== 4 && (Gc = 2), Xc === null ? Xc = [o] : Xc.push(o), o = s;
					do {
						switch (o.tag) {
							case 3:
								o.flags |= 65536, t &= -t, o.lanes |= t;
								var v = Ts(o, l, t);
								to(o, v);
								break e;
							case 1:
								c = l;
								var y = o.type, b = o.stateNode;
								if (!(o.flags & 128) && (typeof y.getDerivedStateFromError == "function" || b !== null && typeof b.componentDidCatch == "function" && (rl === null || !rl.has(b)))) {
									o.flags |= 65536, t &= -t, o.lanes |= t;
									var x = Es(o, c, t);
									to(o, x);
									break e;
								}
						}
						o = o.return;
					} while (o !== null);
				}
				Ml(n);
			} catch (e) {
				t = e, Vc === n && n !== null && (Vc = n = n.return);
				continue;
			}
			break;
		} while (1);
	}
	function El() {
		var e = Lc.current;
		return Lc.current = ds, e === null ? ds : e;
	}
	function Dl() {
		(Gc === 0 || Gc === 3 || Gc === 2) && (Gc = 4), Bc === null || !(qc & 0xfffffff) && !(Jc & 0xfffffff) || yl(Bc, Hc);
	}
	function Ol(e, t) {
		var n = $;
		$ |= 2;
		var r = El();
		(Bc !== e || Hc !== t) && (el = null, wl(e, t));
		do
			try {
				kl();
				break;
			} catch (t) {
				Tl(e, t);
			}
		while (1);
		if (Ba(), $ = n, Lc.current = r, Vc !== null) throw Error(a(261));
		return Bc = null, Hc = 0, Gc;
	}
	function kl() {
		for (; Vc !== null;) jl(Vc);
	}
	function Al() {
		for (; Vc !== null && !mt();) jl(Vc);
	}
	function jl(e) {
		var t = Hl(e.alternate, e, Uc);
		e.memoizedProps = e.pendingProps, t === null ? Ml(e) : Vc = t, Rc.current = null;
	}
	function Ml(e) {
		var t = e;
		do {
			var n = t.alternate;
			if (e = t.return, t.flags & 32768) {
				if (n = sc(n, t), n !== null) {
					n.flags &= 32767, Vc = n;
					return;
				}
				if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
				else {
					Gc = 6, Vc = null;
					return;
				}
			} else if (n = oc(n, t, Uc), n !== null) {
				Vc = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				Vc = t;
				return;
			}
			Vc = t = e;
		} while (t !== null);
		Gc === 0 && (Gc = 5);
	}
	function Nl(e, t, n) {
		var r = V, i = zc.transition;
		try {
			zc.transition = null, V = 1, Pl(e, t, n, r);
		} finally {
			zc.transition = i, V = r;
		}
		return null;
	}
	function Pl(e, t, n, r) {
		do
			Fl();
		while (al !== null);
		if ($ & 6) throw Error(a(327));
		n = e.finishedWork;
		var i = e.finishedLanes;
		if (n === null) return null;
		if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(a(177));
		e.callbackNode = null, e.callbackPriority = 0;
		var o = n.lanes | n.childLanes;
		if (zt(e, o), e === Bc && (Vc = Bc = null, Hc = 0), !(n.subtreeFlags & 2064) && !(n.flags & 2064) || il || (il = !0, Ul(bt, function() {
			return Fl(), null;
		})), o = !!(n.flags & 15990), n.subtreeFlags & 15990 || o) {
			o = zc.transition, zc.transition = null;
			var s = V;
			V = 1;
			var c = $;
			$ |= 4, Rc.current = null, mc(e, n), kc(n, e), Nr(vi), dn = !!_i, vi = _i = null, e.current = n, jc(n, e, i), ht(), $ = c, V = s, zc.transition = o;
		} else e.current = n;
		if (il && (il = !1, al = e, ol = i), o = e.pendingLanes, o === 0 && (rl = null), Tt(n.stateNode, r), ml(e, gt()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) i = t[n], r(i.value, {
			componentStack: i.stack,
			digest: i.digest
		});
		if (tl) throw tl = !1, e = nl, nl = null, e;
		return ol & 1 && e.tag !== 0 && Fl(), o = e.pendingLanes, o & 1 ? e === cl ? sl++ : (sl = 0, cl = e) : sl = 0, ia(), null;
	}
	function Fl() {
		if (al !== null) {
			var e = Vt(ol), t = zc.transition, n = V;
			try {
				if (zc.transition = null, V = 16 > e ? 16 : e, al === null) var r = !1;
				else {
					if (e = al, al = null, ol = 0, $ & 6) throw Error(a(331));
					var i = $;
					for ($ |= 4, Q = e.current; Q !== null;) {
						var o = Q, s = o.child;
						if (Q.flags & 16) {
							var c = o.deletions;
							if (c !== null) {
								for (var l = 0; l < c.length; l++) {
									var u = c[l];
									for (Q = u; Q !== null;) {
										var d = Q;
										switch (d.tag) {
											case 0:
											case 11:
											case 15: hc(8, d, o);
										}
										var f = d.child;
										if (f !== null) f.return = d, Q = f;
										else for (; Q !== null;) {
											d = Q;
											var p = d.sibling, m = d.return;
											if (vc(d), d === u) {
												Q = null;
												break;
											}
											if (p !== null) {
												p.return = m, Q = p;
												break;
											}
											Q = m;
										}
									}
								}
								var h = o.alternate;
								if (h !== null) {
									var g = h.child;
									if (g !== null) {
										h.child = null;
										do {
											var _ = g.sibling;
											g.sibling = null, g = _;
										} while (g !== null);
									}
								}
								Q = o;
							}
						}
						if (o.subtreeFlags & 2064 && s !== null) s.return = o, Q = s;
						else for (; Q !== null;) {
							if (o = Q, o.flags & 2048) switch (o.tag) {
								case 0:
								case 11:
								case 15: hc(9, o, o.return);
							}
							var v = o.sibling;
							if (v !== null) {
								v.return = o.return, Q = v;
								break;
							}
							Q = o.return;
						}
					}
					var y = e.current;
					for (Q = y; Q !== null;) {
						s = Q;
						var b = s.child;
						if (s.subtreeFlags & 2064 && b !== null) b.return = s, Q = b;
						else for (s = y; Q !== null;) {
							if (c = Q, c.flags & 2048) try {
								switch (c.tag) {
									case 0:
									case 11:
									case 15: gc(9, c);
								}
							} catch (e) {
								Ll(c, c.return, e);
							}
							if (c === s) {
								Q = null;
								break;
							}
							var x = c.sibling;
							if (x !== null) {
								x.return = c.return, Q = x;
								break;
							}
							Q = c.return;
						}
					}
					if ($ = i, ia(), wt && typeof wt.onPostCommitFiberRoot == "function") try {
						wt.onPostCommitFiberRoot(Ct, e);
					} catch {}
					r = !0;
				}
				return r;
			} finally {
				V = n, zc.transition = t;
			}
		}
		return !1;
	}
	function Il(e, t, n) {
		t = Ss(n, t), t = Ts(e, t, 1), e = $a(e, t, 1), t = dl(), e !== null && (Rt(e, 1, t), ml(e, t));
	}
	function Ll(e, t, n) {
		if (e.tag === 3) Il(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				Il(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (rl === null || !rl.has(r))) {
					e = Ss(n, e), e = Es(t, e, 1), t = $a(t, e, 1), e = dl(), t !== null && (Rt(t, 1, e), ml(t, e));
					break;
				}
			}
			t = t.return;
		}
	}
	function Rl(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), t = dl(), e.pingedLanes |= e.suspendedLanes & n, Bc === e && (Hc & n) === n && (Gc === 4 || Gc === 3 && (Hc & 0x7c00000) === Hc && 500 > gt() - Qc ? wl(e, 0) : Yc |= n), ml(e, t);
	}
	function zl(e, t) {
		t === 0 && (e.mode & 1 ? (t = At, At <<= 1, !(At & 0x7c00000) && (At = 4194304)) : t = 1);
		var n = dl();
		e = Ja(e, t), e !== null && (Rt(e, t, n), ml(e, n));
	}
	function Bl(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), zl(e, n);
	}
	function Vl(e, t) {
		var n = 0;
		switch (e.tag) {
			case 13:
				var r = e.stateNode, i = e.memoizedState;
				i !== null && (n = i.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			default: throw Error(a(314));
		}
		r !== null && r.delete(t), zl(e, n);
	}
	var Hl = function(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps || Wi.current) js = !0;
			else {
				if ((e.lanes & n) === 0 && !(t.flags & 128)) return js = !1, ec(e, t, n);
				js = !!(e.flags & 131072);
			}
		} else js = !1, X && t.flags & 1048576 && ha(t, ca, t.index);
		switch (t.lanes = 0, t.tag) {
			case 2:
				var r = t.type;
				Qs(e, t), e = t.pendingProps;
				var i = Ki(t, Ui.current);
				Ua(t, n), i = ko(null, t, r, e, i, n);
				var o = Ao();
				return t.flags |= 1, typeof i == "object" && i && typeof i.render == "function" && i.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, qi(r) ? (o = !0, Zi(t)) : o = !1, t.memoizedState = i.state !== null && i.state !== void 0 ? i.state : null, Xa(t), i.updater = _s, t.stateNode = i, i._reactInternals = t, xs(t, r, e, n), t = Bs(null, t, r, !0, o, n)) : (t.tag = 0, X && o && ga(t), Ms(null, t, i, n), t = t.child), t;
			case 16:
				r = t.elementType;
				e: {
					switch (Qs(e, t), e = t.pendingProps, i = r._init, r = i(r._payload), t.type = r, i = t.tag = ql(r), e = hs(r, e), i) {
						case 0:
							t = Rs(null, t, r, e, n);
							break e;
						case 1:
							t = zs(null, t, r, e, n);
							break e;
						case 11:
							t = Ns(null, t, r, e, n);
							break e;
						case 14:
							t = Ps(null, t, r, hs(r.type, e), n);
							break e;
					}
					throw Error(a(306, r, ""));
				}
				return t;
			case 0: return r = t.type, i = t.pendingProps, i = t.elementType === r ? i : hs(r, i), Rs(e, t, r, i, n);
			case 1: return r = t.type, i = t.pendingProps, i = t.elementType === r ? i : hs(r, i), zs(e, t, r, i, n);
			case 3:
				e: {
					if (Vs(t), e === null) throw Error(a(387));
					r = t.pendingProps, o = t.memoizedState, i = o.element, Za(e, t), no(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache,
							pendingSuspenseBoundaries: s.pendingSuspenseBoundaries,
							transitions: s.transitions
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							i = Ss(Error(a(423)), t), t = Hs(e, t, r, n, i);
							break e;
						}
						if (r !== i) {
							i = Ss(Error(a(424)), t), t = Hs(e, t, r, n, i);
							break e;
						}
						for (va = Ei(t.stateNode.containerInfo.firstChild), _a = t, X = !0, ya = null, n = Fa(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 4096, n = n.sibling;
					} else {
						if (Da(), r === i) {
							t = $s(e, t, n);
							break e;
						}
						Ms(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 5: return fo(t), e === null && Ca(t), r = t.type, i = t.pendingProps, o = e === null ? null : e.memoizedProps, s = i.children, yi(r, i) ? s = null : o !== null && yi(r, o) && (t.flags |= 32), Ls(e, t), Ms(e, t, s, n), t.child;
			case 6: return e === null && Ca(t), null;
			case 13: return Gs(e, t, n);
			case 4: return lo(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = Pa(t, null, r, n) : Ms(e, t, r, n), t.child;
			case 11: return r = t.type, i = t.pendingProps, i = t.elementType === r ? i : hs(r, i), Ns(e, t, r, i, n);
			case 7: return Ms(e, t, t.pendingProps, n), t.child;
			case 8:
			case 12: return Ms(e, t, t.pendingProps.children, n), t.child;
			case 10:
				e: {
					if (r = t.type._context, i = t.pendingProps, o = t.memoizedProps, s = i.value, J(Ia, r._currentValue), r._currentValue = s, o !== null) {
						if (Er(o.value, s)) {
							if (o.children === i.children && !Wi.current) {
								t = $s(e, t, n);
								break e;
							}
						} else for (o = t.child, o !== null && (o.return = t); o !== null;) {
							var c = o.dependencies;
							if (c !== null) {
								s = o.child;
								for (var l = c.firstContext; l !== null;) {
									if (l.context === r) {
										if (o.tag === 1) {
											l = Qa(-1, n & -n), l.tag = 2;
											var u = o.updateQueue;
											if (u !== null) {
												u = u.shared;
												var d = u.pending;
												d === null ? l.next = l : (l.next = d.next, d.next = l), u.pending = l;
											}
										}
										o.lanes |= n, l = o.alternate, l !== null && (l.lanes |= n), Ha(o.return, n, t), c.lanes |= n;
										break;
									}
									l = l.next;
								}
							} else if (o.tag === 10) s = o.type === t.type ? null : o.child;
							else if (o.tag === 18) {
								if (s = o.return, s === null) throw Error(a(341));
								s.lanes |= n, c = s.alternate, c !== null && (c.lanes |= n), Ha(s, n, t), s = o.sibling;
							} else s = o.child;
							if (s !== null) s.return = o;
							else for (s = o; s !== null;) {
								if (s === t) {
									s = null;
									break;
								}
								if (o = s.sibling, o !== null) {
									o.return = s.return, s = o;
									break;
								}
								s = s.return;
							}
							o = s;
						}
					}
					Ms(e, t, i.children, n), t = t.child;
				}
				return t;
			case 9: return i = t.type, r = t.pendingProps.children, Ua(t, n), i = Wa(i), r = r(i), t.flags |= 1, Ms(e, t, r, n), t.child;
			case 14: return r = t.type, i = hs(r, t.pendingProps), i = hs(r.type, i), Ps(e, t, r, i, n);
			case 15: return Fs(e, t, t.type, t.pendingProps, n);
			case 17: return r = t.type, i = t.pendingProps, i = t.elementType === r ? i : hs(r, i), Qs(e, t), t.tag = 1, qi(r) ? (e = !0, Zi(t)) : e = !1, Ua(t, n), ys(t, r, i), xs(t, r, i, n), Bs(null, t, r, !0, e, n);
			case 19: return Zs(e, t, n);
			case 22: return Is(e, t, n);
		}
		throw Error(a(156, t.tag));
	};
	function Ul(e, t) {
		return ft(e, t);
	}
	function Wl(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Gl(e, t, n, r) {
		return new Wl(e, t, n, r);
	}
	function Kl(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function ql(e) {
		if (typeof e == "function") return +!!Kl(e);
		if (e != null) {
			if (e = e.$$typeof, e === j) return 11;
			if (e === P) return 14;
		}
		return 2;
	}
	function Jl(e, t) {
		var n = e.alternate;
		return n === null ? (n = Gl(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0xe00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
	}
	function Yl(e, t, n, r, i, o) {
		var s = 2;
		if (r = e, typeof e == "function") Kl(e) && (s = 1);
		else if (typeof e == "string") s = 5;
		else e: switch (e) {
			case E: return Xl(n.children, i, o, t);
			case D:
				s = 8, i |= 8;
				break;
			case O: return e = Gl(12, n, t, i | 2), e.elementType = O, e.lanes = o, e;
			case M: return e = Gl(13, n, t, i), e.elementType = M, e.lanes = o, e;
			case N: return e = Gl(19, n, t, i), e.elementType = N, e.lanes = o, e;
			case ee: return Zl(n, i, o, t);
			default:
				if (typeof e == "object" && e) switch (e.$$typeof) {
					case k:
						s = 10;
						break e;
					case A:
						s = 9;
						break e;
					case j:
						s = 11;
						break e;
					case P:
						s = 14;
						break e;
					case F:
						s = 16, r = null;
						break e;
				}
				throw Error(a(130, e == null ? e : typeof e, ""));
		}
		return t = Gl(s, n, t, i), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Xl(e, t, n, r) {
		return e = Gl(7, e, r, t), e.lanes = n, e;
	}
	function Zl(e, t, n, r) {
		return e = Gl(22, e, r, t), e.elementType = ee, e.lanes = n, e.stateNode = { isHidden: !1 }, e;
	}
	function Ql(e, t, n) {
		return e = Gl(6, e, null, t), e.lanes = n, e;
	}
	function $l(e, t, n) {
		return t = Gl(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	function eu(e, t, n, r, i) {
		this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = Lt(0), this.expirationTimes = Lt(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Lt(0), this.identifierPrefix = r, this.onRecoverableError = i, this.mutableSourceEagerHydrationData = null;
	}
	function tu(e, t, n, r, i, a, o, s, c) {
		return e = new eu(e, t, n, s, c), t === 1 ? (t = 1, !0 === a && (t |= 8)) : t = 0, a = Gl(3, null, null, t), e.current = a, a.stateNode = e, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: null,
			transitions: null,
			pendingSuspenseBoundaries: null
		}, Xa(a), e;
	}
	function nu(e, t, n) {
		var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
		return {
			$$typeof: T,
			key: r == null ? null : "" + r,
			children: e,
			containerInfo: t,
			implementation: n
		};
	}
	function ru(e) {
		if (!e) return Hi;
		e = e._reactInternals;
		e: {
			if (ot(e) !== e || e.tag !== 1) throw Error(a(170));
			var t = e;
			do {
				switch (t.tag) {
					case 3:
						t = t.stateNode.context;
						break e;
					case 1: if (qi(t.type)) {
						t = t.stateNode.__reactInternalMemoizedMergedChildContext;
						break e;
					}
				}
				t = t.return;
			} while (t !== null);
			throw Error(a(171));
		}
		if (e.tag === 1) {
			var n = e.type;
			if (qi(n)) return Xi(e, n, t);
		}
		return t;
	}
	function iu(e, t, n, r, i, a, o, s, c) {
		return e = tu(n, r, !0, e, i, a, o, s, c), e.context = ru(null), n = e.current, r = dl(), i = fl(n), a = Qa(r, i), a.callback = t ?? null, $a(n, a, i), e.current.lanes = i, Rt(e, i, r), ml(e, r), e;
	}
	function au(e, t, n, r) {
		var i = t.current, a = dl(), o = fl(i);
		return n = ru(n), t.context === null ? t.context = n : t.pendingContext = n, t = Qa(a, o), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = $a(i, t, o), e !== null && (pl(e, i, o, a), eo(e, i, o)), o;
	}
	function ou(e) {
		return e = e.current, e.child ? (e.child.tag, e.child.stateNode) : null;
	}
	function su(e, t) {
		if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function cu(e, t) {
		su(e, t), (e = e.alternate) && su(e, t);
	}
	function lu() {
		return null;
	}
	var uu = typeof reportError == "function" ? reportError : function(e) {};
	function du(e) {
		this._internalRoot = e;
	}
	fu.prototype.render = du.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(a(409));
		au(e, t, null, null);
	}, fu.prototype.unmount = du.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			Sl(function() {
				au(null, e, null, null);
			}), t[ji] = null;
		}
	};
	function fu(e) {
		this._internalRoot = e;
	}
	fu.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = Gt();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < $t.length && t !== 0 && t < $t[n].priority; n++);
			$t.splice(n, 0, e), n === 0 && rn(e);
		}
	};
	function pu(e) {
		return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
	}
	function mu(e) {
		return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
	}
	function hu() {}
	function gu(e, t, n, r, i) {
		if (i) {
			if (typeof r == "function") {
				var a = r;
				r = function() {
					var e = ou(o);
					a.call(e);
				};
			}
			var o = iu(t, r, e, 0, null, !1, !1, "", hu);
			return e._reactRootContainer = o, e[ji] = o.current, ai(e.nodeType === 8 ? e.parentNode : e), Sl(), o;
		}
		for (; i = e.lastChild;) e.removeChild(i);
		if (typeof r == "function") {
			var s = r;
			r = function() {
				var e = ou(c);
				s.call(e);
			};
		}
		var c = tu(e, 0, !1, null, null, !1, !1, "", hu);
		return e._reactRootContainer = c, e[ji] = c.current, ai(e.nodeType === 8 ? e.parentNode : e), Sl(function() {
			au(t, c, n, r);
		}), c;
	}
	function _u(e, t, n, r, i) {
		var a = n._reactRootContainer;
		if (a) {
			var o = a;
			if (typeof i == "function") {
				var s = i;
				i = function() {
					var e = ou(o);
					s.call(e);
				};
			}
			au(t, o, e, i);
		} else o = gu(n, t, e, i, r);
		return ou(o);
	}
	Ht = function(e) {
		switch (e.tag) {
			case 3:
				var t = e.stateNode;
				if (t.current.memoizedState.isDehydrated) {
					var n = jt(t.pendingLanes);
					n !== 0 && (Bt(t, n | 1), ml(t, gt()), !($ & 6) && ($c = gt() + 500, ia()));
				}
				break;
			case 13: Sl(function() {
				var t = Ja(e, 1);
				t !== null && pl(t, e, 1, dl());
			}), cu(e, 1);
		}
	}, Ut = function(e) {
		if (e.tag === 13) {
			var t = Ja(e, 0x8000000);
			t !== null && pl(t, e, 0x8000000, dl()), cu(e, 0x8000000);
		}
	}, Wt = function(e) {
		if (e.tag === 13) {
			var t = fl(e), n = Ja(e, t);
			n !== null && pl(n, e, t, dl()), cu(e, t);
		}
	}, Gt = function() {
		return V;
	}, H = function(e, t) {
		var n = V;
		try {
			return V = e, t();
		} finally {
			V = n;
		}
	}, ze = function(e, t, n) {
		switch (t) {
			case "input":
				if (ve(e, n), t = n.name, n.type === "radio" && t != null) {
					for (n = e; n.parentNode;) n = n.parentNode;
					for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + "][type=\"radio\"]"), t = 0; t < n.length; t++) {
						var r = n[t];
						if (r !== e && r.form === e.form) {
							var i = Ri(r);
							if (!i) throw Error(a(90));
							pe(r), ve(r, i);
						}
					}
				}
				break;
			case "textarea":
				Te(e, n);
				break;
			case "select": t = n.value, t != null && Se(e, !!n.multiple, t, !1);
		}
	}, Ge = xl, Ke = Sl;
	var vu = {
		usingClientEntryPoint: !1,
		Events: [
			Ii,
			Li,
			Ri,
			Ue,
			We,
			xl
		]
	}, yu = {
		findFiberByHostInstance: Fi,
		bundleType: 0,
		version: "18.3.1",
		rendererPackageName: "react-dom"
	}, bu = {
		bundleType: yu.bundleType,
		version: yu.version,
		rendererPackageName: yu.rendererPackageName,
		rendererConfig: yu.rendererConfig,
		overrideHookState: null,
		overrideHookStateDeletePath: null,
		overrideHookStateRenamePath: null,
		overrideProps: null,
		overridePropsDeletePath: null,
		overridePropsRenamePath: null,
		setErrorHandler: null,
		setSuspenseHandler: null,
		scheduleUpdate: null,
		currentDispatcherRef: C.ReactCurrentDispatcher,
		findHostInstanceByFiber: function(e) {
			return e = ut(e), e === null ? null : e.stateNode;
		},
		findFiberByHostInstance: yu.findFiberByHostInstance || lu,
		findHostInstancesForRefresh: null,
		scheduleRefresh: null,
		scheduleRoot: null,
		setRefreshHandler: null,
		getCurrentFiber: null,
		reconcilerVersion: "18.3.1-next-f1338f8080-20240426"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var xu = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!xu.isDisabled && xu.supportsFiber) try {
			Ct = xu.inject(bu), wt = xu;
		} catch {}
	}
	e.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = vu, e.createPortal = function(e, t) {
		var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!pu(t)) throw Error(a(200));
		return nu(e, t, null, n);
	}, e.createRoot = function(e, t) {
		if (!pu(e)) throw Error(a(299));
		var n = !1, r = "", i = uu;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (i = t.onRecoverableError)), t = tu(e, 1, !1, null, null, n, !1, r, i), e[ji] = t.current, ai(e.nodeType === 8 ? e.parentNode : e), new du(t);
	}, e.findDOMNode = function(e) {
		if (e == null) return null;
		if (e.nodeType === 1) return e;
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(a(188)) : (e = Object.keys(e).join(","), Error(a(268, e)));
		return e = ut(t), e = e === null ? null : e.stateNode, e;
	}, e.flushSync = function(e) {
		return Sl(e);
	}, e.hydrate = function(e, t, n) {
		if (!mu(t)) throw Error(a(200));
		return _u(null, e, t, !0, n);
	}, e.hydrateRoot = function(e, t, n) {
		if (!pu(e)) throw Error(a(405));
		var r = n != null && n.hydratedSources || null, i = !1, o = "", s = uu;
		if (n != null && (!0 === n.unstable_strictMode && (i = !0), n.identifierPrefix !== void 0 && (o = n.identifierPrefix), n.onRecoverableError !== void 0 && (s = n.onRecoverableError)), t = iu(t, null, e, 1, n ?? null, i, !1, o, s), e[ji] = t.current, ai(e), r) for (e = 0; e < r.length; e++) n = r[e], i = n._getVersion, i = i(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, i] : t.mutableSourceEagerHydrationData.push(n, i);
		return new fu(t);
	}, e.render = function(e, t, n) {
		if (!mu(t)) throw Error(a(200));
		return _u(null, e, t, !1, n);
	}, e.unmountComponentAtNode = function(e) {
		if (!mu(e)) throw Error(a(40));
		return e._reactRootContainer ? (Sl(function() {
			_u(null, null, e, !1, function() {
				e._reactRootContainer = null, e[ji] = null;
			});
		}), !0) : !1;
	}, e.unstable_batchedUpdates = xl, e.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
		if (!mu(n)) throw Error(a(200));
		if (e == null || e._reactInternals === void 0) throw Error(a(38));
		return _u(e, t, n, !1, r);
	}, e.version = "18.3.1-next-f1338f8080-20240426";
})), o = /* @__PURE__ */ e(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch {}
	}
	n(), t.exports = a();
})), s = (/* @__PURE__ */ e(((e) => {
	var t = o();
	e.createRoot = t.createRoot, e.hydrateRoot = t.hydrateRoot;
})))(), c = n(), l = {
	ok: {
		r: 15,
		g: 158,
		b: 144
	},
	warn: {
		r: 234,
		g: 88,
		b: 12
	},
	danger: {
		r: 220,
		g: 38,
		b: 38
	}
}, u = ({ payload: e, hostElement: t }) => ((0, c.useEffect)(() => {
	if (t instanceof HTMLElement) {
		t.style.height = "0px", t.style.minHeight = "0px", t.style.margin = "0px", t.style.padding = "0px", t.style.overflow = "hidden";
		let e = t.closest("[data-testid=\"stElementContainer\"]");
		e && (e.style.margin = "0px", e.style.height = "0px");
	}
}, [t]), (0, c.useEffect)(() => {
	if (typeof window > "u" || typeof document > "u") return;
	let t = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, n = document.querySelector("[data-testid=\"stAppViewContainer\"]") ?? document.body;
	for (let e of [
		"[data-testid=\"stMain\"]",
		"[data-testid=\"stHeader\"]",
		"[data-testid=\"stSidebar\"]"
	]) {
		let t = document.querySelector(e);
		t && getComputedStyle(t).position === "static" && (t.style.position = "relative"), t && (t.style.zIndex = "1");
	}
	let r = document.getElementById("cp-ambient-bg-canvas");
	r || (r = document.createElement("canvas"), r.id = "cp-ambient-bg-canvas", r.setAttribute("aria-hidden", "true"), Object.assign(r.style, {
		position: "fixed",
		inset: "0",
		width: "100vw",
		height: "100vh",
		pointerEvents: "none",
		zIndex: "0",
		opacity: "0.7"
	}), n.prepend(r));
	let i = r.getContext("2d");
	if (!i) return;
	let a = r.width = window.innerWidth, o = r.height = window.innerHeight, s = () => {
		r && (a = r.width = window.innerWidth, o = r.height = window.innerHeight);
	};
	window.addEventListener("resize", s);
	let c = {
		x: a * .5,
		y: o * .35
	}, u = (e) => {
		c.x = e.clientX, c.y = e.clientY;
	};
	window.addEventListener("mousemove", u, { passive: !0 });
	let d = Math.min(48, Math.max(26, Math.floor(a * o / 36e3))), f = Array.from({ length: d }, (e, t) => ({
		x: t * 197 % 1e3 / 1e3 * a,
		y: t * 313 % 1e3 / 1e3 * o,
		vx: (t % 7 - 3 || 1) * .14,
		vy: (t * 3 % 7 - 3 || -1) * .12,
		r: 1.4 + t % 3 * .7,
		phase: t * .6
	})), p = l[e.status] ?? l.ok, m = 0, h = 0, g = () => {
		h += .012, i.clearRect(0, 0, a, o);
		let e = i.createRadialGradient(a * .14 + Math.sin(h * .7) * 28, o * .16 + Math.cos(h * .5) * 20, 20, a * .14, o * .16, Math.max(a, o) * .45);
		e.addColorStop(0, `rgba(${p.r}, ${p.g}, ${p.b}, 0.11)`), e.addColorStop(1, "rgba(0,0,0,0)"), i.fillStyle = e, i.fillRect(0, 0, a, o);
		let n = i.createRadialGradient(a * .88 + Math.cos(h * .6) * 24, o * .78 + Math.sin(h * .4) * 24, 20, a * .88, o * .78, Math.max(a, o) * .4);
		n.addColorStop(0, "rgba(79, 70, 229, 0.085)"), n.addColorStop(1, "rgba(0,0,0,0)"), i.fillStyle = n, i.fillRect(0, 0, a, o);
		for (let e = 0; e < f.length; e++) {
			let n = f[e];
			t || (n.x += n.vx, n.y += n.vy, n.x < -20 && (n.x = a + 20), n.x > a + 20 && (n.x = -20), n.y < -20 && (n.y = o + 20), n.y > o + 20 && (n.y = -20));
			let r = .24 + .12 * Math.sin(h * 2 + n.phase);
			i.beginPath(), i.arc(n.x, n.y, n.r, 0, Math.PI * 2), i.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${r.toFixed(3)})`, i.fill();
		}
		i.lineWidth = .8;
		for (let e = 0; e < f.length; e++) {
			for (let t = e + 1; t < f.length; t++) {
				let n = f[e].x - f[t].x, r = f[e].y - f[t].y, a = Math.hypot(n, r);
				if (a < 165) {
					let n = (1 - a / 165) * .16;
					i.strokeStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${n.toFixed(3)})`, i.beginPath(), i.moveTo(f[e].x, f[e].y), i.lineTo(f[t].x, f[t].y), i.stroke();
				}
			}
			let t = Math.hypot(f[e].x - c.x, f[e].y - c.y);
			t < 180 && (i.strokeStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${((1 - t / 180) * .22).toFixed(3)})`, i.beginPath(), i.moveTo(f[e].x, f[e].y), i.lineTo(c.x, c.y), i.stroke());
		}
		t || (m = window.requestAnimationFrame(g));
	};
	return g(), () => {
		m && window.cancelAnimationFrame(m), window.removeEventListener("resize", s), window.removeEventListener("mousemove", u);
	};
}, [e.status, e.entries]), null);
// node_modules/gsap/gsap-core.js
function d(e) {
	if (e === void 0) throw ReferenceError("this hasn't been initialised - super() hasn't been called");
	return e;
}
function f(e, t) {
	e.prototype = Object.create(t.prototype), e.prototype.constructor = e, e.__proto__ = t;
}
var p = {
	autoSleep: 120,
	force3D: "auto",
	nullTargetWarn: 1,
	units: { lineHeight: "" }
}, m = {
	duration: .5,
	overwrite: !1,
	delay: 0
}, h, g, _, v = 1e8, y = 1 / v, b = Math.PI * 2, x = b / 4, S = 0, C = Math.sqrt, w = Math.cos, T = Math.sin, E = function(e) {
	return typeof e == "string";
}, D = function(e) {
	return typeof e == "function";
}, O = function(e) {
	return typeof e == "number";
}, k = function(e) {
	return e === void 0;
}, A = function(e) {
	return typeof e == "object";
}, j = function(e) {
	return e !== !1;
}, M = function() {
	return typeof window < "u";
}, N = function(e) {
	return D(e) || E(e);
}, P = typeof ArrayBuffer == "function" && ArrayBuffer.isView || function() {}, F = Array.isArray, ee = /random\([^)]+\)/g, te = /,\s*/g, ne = /(?:-?\.?\d|\.)+/gi, I = /[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g, re = /[-+=.]*\d+[.e-]*\d*[a-z%]*/g, ie = /[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi, ae = /[+-]=-?[.\d]+/, oe = /[^,'"\[\]\s]+/gi, se = /^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i, L, ce, le, ue, de = {}, fe = {}, pe, me = function(e) {
	return (fe = Ue(e, de)) && ir;
}, he = function(e, t) {
	return !t && void 0;
}, ge = function(e, t) {
	return e && (de[e] = t) && fe && (fe[e] = t) || de;
}, _e = function() {
	return 0;
}, ve = {
	suppressEvents: !0,
	isStart: !0,
	kill: !1
}, ye = {
	suppressEvents: !0,
	kill: !1
}, be = { suppressEvents: !0 }, xe = {}, Se = [], Ce = {}, we, Te = {}, Ee = {}, De = 30, Oe = [], ke = "", Ae = function(e) {
	var t = e[0], n, r;
	if (A(t) || D(t) || (e = [e]), !(n = (t._gsap || {}).harness)) {
		for (r = Oe.length; r-- && !Oe[r].targetTest(t););
		n = Oe[r];
	}
	for (r = e.length; r--;) e[r] && (e[r]._gsap || (e[r]._gsap = new hn(e[r], n))) || e.splice(r, 1);
	return e;
}, je = function(e) {
	return e._gsap || Ae(B(e))[0]._gsap;
}, Me = function(e, t, n) {
	return (n = e[t]) && D(n) ? e[t]() : k(n) && e.getAttribute && e.getAttribute(t) || n;
}, Ne = function(e, t) {
	return (e = e.split(",")).forEach(t) || e;
}, R = function(e) {
	return Math.round(e * 1e5) / 1e5 || 0;
}, z = function(e) {
	return Math.round(e * 1e7) / 1e7 || 0;
}, Pe = function(e, t) {
	var n = t.charAt(0), r = parseFloat(t.substr(2));
	return e = parseFloat(e), n === "+" ? e + r : n === "-" ? e - r : n === "*" ? e * r : e / r;
}, Fe = function(e, t) {
	for (var n = t.length, r = 0; e.indexOf(t[r]) < 0 && ++r < n;);
	return r < n;
}, Ie = function() {
	var e = Se.length, t = Se.slice(0), n, r;
	for (Ce = {}, Se.length = 0, n = 0; n < e; n++) r = t[n], r && r._lazy && (r.render(r._lazy[0], r._lazy[1], !0)._lazy = 0);
}, Le = function(e) {
	return !!(e._initted || e._startAt || e.add);
}, Re = function(e, t, n, r) {
	Se.length && !g && Ie(), e.render(t, n, r || !!(g && t < 0 && Le(e))), Se.length && !g && Ie();
}, ze = function(e) {
	var t = parseFloat(e);
	return (t || t === 0) && (e + "").match(oe).length < 2 ? t : E(e) ? e.trim() : e;
}, Be = function(e) {
	return e;
}, Ve = function(e, t) {
	for (var n in t) n in e || (e[n] = t[n]);
	return e;
}, He = function(e) {
	return function(t, n) {
		for (var r in n) r in t || r === "duration" && e || r === "ease" || (t[r] = n[r]);
	};
}, Ue = function(e, t) {
	for (var n in t) e[n] = t[n];
	return e;
}, We = function e(t, n) {
	for (var r in n) r !== "__proto__" && r !== "constructor" && r !== "prototype" && (t[r] = A(n[r]) ? e(t[r] || (t[r] = {}), n[r]) : n[r]);
	return t;
}, Ge = function(e, t) {
	var n = {}, r;
	for (r in e) r in t || (n[r] = e[r]);
	return n;
}, Ke = function(e) {
	var t = e.parent || L, n = e.keyframes ? He(F(e.keyframes)) : Ve;
	if (j(e.inherit)) for (; t;) n(e, t.vars.defaults), t = t.parent || t._dp;
	return e;
}, qe = function(e, t) {
	for (var n = e.length, r = n === t.length; r && n-- && e[n] === t[n];);
	return n < 0;
}, Je = function(e, t, n, r, i) {
	n === void 0 && (n = "_first"), r === void 0 && (r = "_last");
	var a = e[r], o;
	if (i) for (o = t[i]; a && a[i] > o;) a = a._prev;
	return a ? (t._next = a._next, a._next = t) : (t._next = e[n], e[n] = t), t._next ? t._next._prev = t : e[r] = t, t._prev = a, t.parent = t._dp = e, t;
}, Ye = function(e, t, n, r) {
	n === void 0 && (n = "_first"), r === void 0 && (r = "_last");
	var i = t._prev, a = t._next;
	i ? i._next = a : e[n] === t && (e[n] = a), a ? a._prev = i : e[r] === t && (e[r] = i), t._next = t._prev = t.parent = null;
}, Xe = function(e, t) {
	e.parent && (!t || e.parent.autoRemoveChildren) && e.parent.remove && e.parent.remove(e), e._act = 0;
}, Ze = function(e, t) {
	if (e && (!t || t._end > e._dur || t._start < 0)) for (var n = e; n;) n._dirty = 1, n = n.parent;
	return e;
}, Qe = function(e) {
	for (var t = e.parent; t && t.parent;) t._dirty = 1, t.totalDuration(), t = t.parent;
	return e;
}, $e = function(e, t, n, r) {
	return e._startAt && (g ? e._startAt.revert(ye) : e.vars.immediateRender && !e.vars.autoRevert || e._startAt.render(t, !0, r));
}, et = function e(t) {
	return !t || t._ts && e(t.parent);
}, tt = function(e) {
	return e._repeat ? nt(e._tTime, e = e.duration() + e._rDelay) * e : 0;
}, nt = function(e, t) {
	var n = Math.floor(e = z(e / t));
	return e && n === e ? n - 1 : n;
}, rt = function(e, t) {
	return (e - t._start) * t._ts + (t._ts >= 0 ? 0 : t._dirty ? t.totalDuration() : t._tDur);
}, it = function(e) {
	return e._end = z(e._start + (e._tDur / Math.abs(e._ts || e._rts || y) || 0));
}, at = function(e, t) {
	var n = e._dp;
	return n && n.smoothChildTiming && e._ts && (e._start = z(n._time - (e._ts > 0 ? t / e._ts : ((e._dirty ? e.totalDuration() : e._tDur) - t) / -e._ts)), it(e), n._dirty || Ze(n, e)), e;
}, ot = function(e, t) {
	var n;
	if ((t._time || !t._dur && t._initted || t._start < e._time && (t._dur || !t.add)) && (n = rt(e.rawTime(), t), (!t._dur || bt(0, t.totalDuration(), n) - t._tTime > y) && t.render(n, !0)), Ze(e, t)._dp && e._initted && e._time >= e._dur && e._ts) {
		if (e._dur < e.duration()) for (n = e; n._dp;) n.rawTime() >= 0 && n.totalTime(n._tTime), n = n._dp;
		e._zTime = -y;
	}
}, st = function(e, t, n, r) {
	return t.parent && Xe(t), t._start = z((O(n) ? n : !n && dt(t) && (!e._last || e._last._start >= e._time) ? e._last ? e._last._start : e._time : n || e !== L ? _t(e, n, t) : e._time) + t._delay), t._end = z(t._start + (t.totalDuration() / Math.abs(t.timeScale()) || 0)), Je(e, t, "_first", "_last", e._sort ? "_start" : 0), dt(t) || (e._recent = t), r || ot(e, t), e._ts < 0 && at(e, e._tTime), e;
}, ct = function(e, t) {
	return (de.ScrollTrigger || void 0) && de.ScrollTrigger.create(t, e);
}, lt = function(e, t, n, r, i) {
	if (wn(e, t, i), !e._initted) return 1;
	if (!n && e._pt && !g && (e._dur && e.vars.lazy !== !1 || !e._dur && e.vars.lazy) && we !== tn.frame) return Se.push(e), e._lazy = [i, r], 1;
}, ut = function e(t) {
	var n = t.parent;
	return n && n._ts && n._initted && !n._lock && (n.rawTime() < 0 || e(n));
}, dt = function(e) {
	var t = e.data;
	return t === "isFromStart" || t === "isStart";
}, ft = function(e, t, n, r) {
	var i = e.ratio, a = t < 0 || !t && (!e._start && ut(e) && (e._initted || !dt(e)) || (e._ts < 0 || e._dp._ts < 0) && !dt(e)) ? 0 : 1, o = e._rDelay, s = 0, c, l, u;
	if (o && e._repeat && (s = bt(0, e._tDur, t), l = nt(s, o), e._yoyo && l & 1 && (a = 1 - a), l !== nt(e._tTime, o) && (i = 1 - a, e.vars.repeatRefresh && e._initted && e.invalidate())), a !== i || g || r || e._zTime === y || !t && e._zTime) {
		if (!e._initted && lt(e, t, r, n, s)) return;
		for (u = e._zTime, e._zTime = t || (n ? y : 0), n ||= t && !u, e.ratio = a, e._from && (a = 1 - a), e._time = 0, e._tTime = s, c = e._pt; c;) c.r(a, c.d), c = c._next;
		t < 0 && $e(e, t, n, !0), e._onUpdate && !n && Vt(e, "onUpdate"), s && e._repeat && !n && e.parent && Vt(e, "onRepeat"), (t >= e._tDur || t < 0) && e.ratio === a && (a && Xe(e, 1), !n && !g && (Vt(e, a ? "onComplete" : "onReverseComplete", !0), e._prom && e._prom()));
	} else e._zTime ||= t;
}, pt = function(e, t, n) {
	var r;
	if (n > t) for (r = e._first; r && r._start <= n;) {
		if (r.data === "isPause" && r._start > t) return r;
		r = r._next;
	}
	else for (r = e._last; r && r._start >= n;) {
		if (r.data === "isPause" && r._start < t) return r;
		r = r._prev;
	}
}, mt = function(e, t, n, r) {
	var i = e._repeat, a = z(t) || 0, o = e._tTime / e._tDur;
	return o && !r && (e._time *= a / e._dur), e._dur = a, e._tDur = i ? i < 0 ? 1e10 : z(a * (i + 1) + e._rDelay * i) : a, o > 0 && !r && at(e, e._tTime = e._tDur * o), e.parent && it(e), n || Ze(e.parent, e), e;
}, ht = function(e) {
	return e instanceof _n ? Ze(e) : mt(e, e._dur);
}, gt = {
	_start: 0,
	endTime: _e,
	totalDuration: _e
}, _t = function e(t, n, r) {
	var i = t.labels, a = t._recent || gt, o = t.duration() >= v ? a.endTime(!1) : t._dur, s, c, l;
	return E(n) && (isNaN(n) || n in i) ? (c = n.charAt(0), l = n.substr(-1) === "%", s = n.indexOf("="), c === "<" || c === ">" ? (s >= 0 && (n = n.replace(/=/, "")), (c === "<" ? a._start : a.endTime(a._repeat >= 0)) + (parseFloat(n.substr(1)) || 0) * (l ? (s < 0 ? a : r).totalDuration() / 100 : 1)) : s < 0 ? (n in i || (i[n] = o), i[n]) : (c = parseFloat(n.charAt(s - 1) + n.substr(s + 1)), l && r && (c = c / 100 * (F(r) ? r[0] : r).totalDuration()), s > 1 ? e(t, n.substr(0, s - 1), r) + c : o + c)) : n == null ? o : +n;
}, vt = function(e, t, n) {
	var r = O(t[1]), i = (r ? 2 : 1) + (e < 2 ? 0 : 1), a = t[i], o, s;
	if (r && (a.duration = t[1]), a.parent = n, e) {
		for (o = a, s = n; s && !("immediateRender" in o);) o = s.vars.defaults || {}, s = j(s.vars.inherit) && s.parent;
		a.immediateRender = j(o.immediateRender), e < 2 ? a.runBackwards = 1 : a.startAt = t[i - 1];
	}
	return new W(t[0], a, t[i + 1]);
}, yt = function(e, t) {
	return e || e === 0 ? t(e) : t;
}, bt = function(e, t, n) {
	return n < e ? e : n > t ? t : n;
}, xt = function(e, t) {
	return !E(e) || !(t = se.exec(e)) ? "" : t[1];
}, St = function(e, t, n) {
	return yt(n, function(n) {
		return bt(e, t, n);
	});
}, Ct = [].slice, wt = function(e, t) {
	return e && A(e) && "length" in e && (!t && !e.length || e.length - 1 in e && A(e[0])) && !e.nodeType && e !== ce;
}, Tt = function(e, t, n) {
	return n === void 0 && (n = []), e.forEach(function(e) {
		var r;
		return E(e) && !t || wt(e, 1) ? (r = n).push.apply(r, B(e)) : n.push(e);
	}) || n;
}, B = function(e, t, n) {
	return _ && !t && _.selector ? _.selector(e) : E(e) && !n && (le || !nn()) ? Ct.call((t || ue).querySelectorAll(e), 0) : F(e) ? Tt(e, n) : wt(e) ? Ct.call(e, 0) : e ? [e] : [];
}, Et = function(e) {
	return e = B(e)[0] || he("Invalid scope") || {}, function(t) {
		var n = e.current || e.nativeElement || e;
		return B(t, n.querySelectorAll ? n : n === e ? he("Invalid scope") || ue.createElement("div") : e);
	};
}, Dt = function(e) {
	return e.sort(function() {
		return .5 - Math.random();
	});
}, Ot = function(e) {
	if (D(e)) return e;
	var t = A(e) ? e : { each: e }, n = un(t.ease), r = t.from || 0, i = parseFloat(t.base) || 0, a = {}, o = r > 0 && r < 1, s = isNaN(r) || o, c = t.axis, l = r, u = r;
	return E(r) ? l = u = {
		center: .5,
		edges: .5,
		end: 1
	}[r] || 0 : !o && s && (l = r[0], u = r[1]), function(e, o, d) {
		var f = (d || t).length, p = a[f], m, h, g, _, y, b, x, S, w;
		if (!p) {
			if (w = t.grid === "auto" ? 0 : (t.grid || [1, v])[1], !w) {
				for (x = -v; x < (x = d[w++].getBoundingClientRect().left) && w < f;);
				w < f && w--;
			}
			for (p = a[f] = [], m = s ? Math.min(w, f) * l - .5 : r % w, h = w === v ? 0 : s ? f * u / w - .5 : r / w | 0, x = 0, S = v, b = 0; b < f; b++) g = b % w - m, _ = h - (b / w | 0), p[b] = y = c ? Math.abs(c === "y" ? _ : g) : C(g * g + _ * _), y > x && (x = y), y < S && (S = y);
			r === "random" && Dt(p), p.max = x - S, p.min = S, p.v = f = (parseFloat(t.amount) || parseFloat(t.each) * (w > f ? f - 1 : c ? c === "y" ? f / w : w : Math.max(w, f / w)) || 0) * (r === "edges" ? -1 : 1), p.b = f < 0 ? i - f : i, p.u = xt(t.amount || t.each) || 0, n = n && f < 0 ? ln(n) : n;
		}
		return f = (p[e] - p.min) / p.max || 0, z(p.b + (n ? n(f) : f) * p.v) + p.u;
	};
}, kt = function(e) {
	var t = 10 ** ((e + "").split(".")[1] || "").length;
	return function(n) {
		var r = z(Math.round(parseFloat(n) / e) * e * t);
		return (r - r % 1) / t + (O(n) ? 0 : xt(n));
	};
}, At = function(e, t) {
	var n = F(e), r, i;
	return !n && A(e) && (r = n = e.radius || v, e.values ? (e = B(e.values), (i = !O(e[0])) && (r *= r)) : e = kt(e.increment)), yt(t, n ? D(e) ? function(t) {
		return i = e(t), Math.abs(i - t) <= r ? i : t;
	} : function(t) {
		for (var n = parseFloat(i ? t.x : t), a = parseFloat(i ? t.y : 0), o = v, s = 0, c = e.length, l, u; c--;) i ? (l = e[c].x - n, u = e[c].y - a, l = l * l + u * u) : l = Math.abs(e[c] - n), l < o && (o = l, s = c);
		return s = !r || o <= r ? e[s] : t, i || s === t || O(t) ? s : s + xt(t);
	} : kt(e));
}, jt = function(e, t, n, r) {
	return yt(F(e) ? !t : n === !0 ? !!(n = 0) : !r, function() {
		return F(e) ? e[~~(Math.random() * e.length)] : (n ||= 1e-5) && (r = n < 1 ? 10 ** ((n + "").length - 2) : 1) && Math.floor(Math.round((e - n / 2 + Math.random() * (t - e + n * .99)) / n) * n * r) / r;
	});
}, Mt = function() {
	var e = [...arguments];
	return function(t) {
		return e.reduce(function(e, t) {
			return t(e);
		}, t);
	};
}, Nt = function(e, t) {
	return function(n) {
		return e(parseFloat(n)) + (t || xt(n));
	};
}, Pt = function(e, t, n) {
	return zt(e, t, 0, 1, n);
}, Ft = function(e, t, n) {
	return yt(n, function(n) {
		return e[~~t(n)];
	});
}, It = function e(t, n, r) {
	var i = n - t;
	return F(t) ? Ft(t, e(0, t.length), n) : yt(r, function(e) {
		return (i + (e - t) % i) % i + t;
	});
}, Lt = function e(t, n, r) {
	var i = n - t, a = i * 2;
	return F(t) ? Ft(t, e(0, t.length - 1), n) : yt(r, function(e) {
		return e = (a + (e - t) % a) % a || 0, t + (e > i ? a - e : e);
	});
}, Rt = function(e) {
	return e.replace(ee, function(e) {
		var t = e.indexOf("[") + 1, n = e.substring(t || 7, t ? e.indexOf("]") : e.length - 1).split(te);
		return jt(t ? n : +n[0], t ? 0 : +n[1], +n[2] || 1e-5);
	});
}, zt = function(e, t, n, r, i) {
	var a = t - e, o = r - n;
	return yt(i, function(t) {
		return n + ((t - e) / a * o || 0);
	});
}, Bt = function e(t, n, r, i) {
	var a = isNaN(t + n) ? 0 : function(e) {
		return (1 - e) * t + e * n;
	};
	if (!a) {
		var o = E(t), s = {}, c, l, u, d, f;
		if (r === !0 && (i = 1) && (r = null), o) t = { p: t }, n = { p: n };
		else if (F(t) && !F(n)) {
			for (u = [], d = t.length, f = d - 2, l = 1; l < d; l++) u.push(e(t[l - 1], t[l]));
			d--, a = function(e) {
				e *= d;
				var t = Math.min(f, ~~e);
				return u[t](e - t);
			}, r = n;
		} else i || (t = Ue(F(t) ? [] : {}, t));
		if (!u) {
			for (c in n) yn.call(s, t, c, "get", n[c]);
			a = function(e) {
				return zn(e, s) || (o ? t.p : t);
			};
		}
	}
	return yt(r, a);
}, V = function(e, t, n) {
	var r = e.labels, i = v, a, o, s;
	for (a in r) o = r[a] - t, o < 0 == !!n && o && i > (o = Math.abs(o)) && (s = a, i = o);
	return s;
}, Vt = function(e, t, n) {
	var r = e.vars, i = r[t], a = _, o = e._ctx, s, c, l;
	if (i) return s = r[t + "Params"], c = r.callbackScope || e, n && Se.length && Ie(), o && (_ = o), l = s ? i.apply(c, s) : i.call(c), _ = a, l;
}, Ht = function(e) {
	return Xe(e), e.scrollTrigger && e.scrollTrigger.kill(!!g), e.progress() < 1 && Vt(e, "onInterrupt"), e;
}, Ut, Wt = [], Gt = function(e) {
	if (e) {
		if (e = !e.name && e.default || e, M() || e.headless) {
			var t = e.name, n = D(e), r = t && !n && e.init ? function() {
				this._props = [];
			} : e, i = {
				init: _e,
				render: zn,
				add: yn,
				kill: Vn,
				modifier: Bn,
				rawVars: 0
			}, a = {
				targetTest: 0,
				get: 0,
				getSetter: Fn,
				aliases: {},
				register: 0
			};
			if (nn(), e !== r) {
				if (Te[t]) return;
				Ve(r, Ve(Ge(e, i), a)), Ue(r.prototype, Ue(i, Ge(e, a))), Te[r.prop = t] = r, e.targetTest && (Oe.push(r), xe[t] = 1), t = (t === "css" ? "CSS" : t.charAt(0).toUpperCase() + t.substr(1)) + "Plugin";
			}
			ge(t, r), e.register && e.register(ir, r, Wn);
		} else Wt.push(e);
	}
}, H = 255, Kt = {
	aqua: [
		0,
		H,
		H
	],
	lime: [
		0,
		H,
		0
	],
	silver: [
		192,
		192,
		192
	],
	black: [
		0,
		0,
		0
	],
	maroon: [
		128,
		0,
		0
	],
	teal: [
		0,
		128,
		128
	],
	blue: [
		0,
		0,
		H
	],
	navy: [
		0,
		0,
		128
	],
	white: [
		H,
		H,
		H
	],
	olive: [
		128,
		128,
		0
	],
	yellow: [
		H,
		H,
		0
	],
	orange: [
		H,
		165,
		0
	],
	gray: [
		128,
		128,
		128
	],
	purple: [
		128,
		0,
		128
	],
	green: [
		0,
		128,
		0
	],
	red: [
		H,
		0,
		0
	],
	pink: [
		H,
		192,
		203
	],
	cyan: [
		0,
		H,
		H
	],
	transparent: [
		H,
		H,
		H,
		0
	]
}, qt = function(e, t, n) {
	return e += e < 0 ? 1 : e > 1 ? -1 : 0, (e * 6 < 1 ? t + (n - t) * e * 6 : e < .5 ? n : e * 3 < 2 ? t + (n - t) * (2 / 3 - e) * 6 : t) * H + .5 | 0;
}, Jt = function(e, t, n) {
	var r = e ? O(e) ? [
		e >> 16,
		e >> 8 & H,
		e & H
	] : 0 : Kt.black, i, a, o, s, c, l, u, d, f, p;
	if (!r) {
		if (e.substr(-1) === "," && (e = e.substr(0, e.length - 1)), Kt[e]) r = Kt[e];
		else if (e.charAt(0) === "#") {
			if (e.length < 6 && (i = e.charAt(1), a = e.charAt(2), o = e.charAt(3), e = "#" + i + i + a + a + o + o + (e.length === 5 ? e.charAt(4) + e.charAt(4) : "")), e.length === 9) return r = parseInt(e.substr(1, 6), 16), [
				r >> 16,
				r >> 8 & H,
				r & H,
				parseInt(e.substr(7), 16) / 255
			];
			e = parseInt(e.substr(1), 16), r = [
				e >> 16,
				e >> 8 & H,
				e & H
			];
		} else if (e.substr(0, 3) === "hsl") {
			if (r = p = e.match(ne), !t) s = r[0] % 360 / 360, c = r[1] / 100, l = r[2] / 100, a = l <= .5 ? l * (c + 1) : l + c - l * c, i = l * 2 - a, r.length > 3 && (r[3] *= 1), r[0] = qt(s + 1 / 3, i, a), r[1] = qt(s, i, a), r[2] = qt(s - 1 / 3, i, a);
			else if (~e.indexOf("=")) return r = e.match(I), n && r.length < 4 && (r[3] = 1), r;
		} else r = e.match(ne) || Kt.transparent;
		r = r.map(Number);
	}
	return t && !p && (i = r[0] / H, a = r[1] / H, o = r[2] / H, u = Math.max(i, a, o), d = Math.min(i, a, o), l = (u + d) / 2, u === d ? s = c = 0 : (f = u - d, c = l > .5 ? f / (2 - u - d) : f / (u + d), s = u === i ? (a - o) / f + (a < o ? 6 : 0) : u === a ? (o - i) / f + 2 : (i - a) / f + 4, s *= 60), r[0] = ~~(s + .5), r[1] = ~~(c * 100 + .5), r[2] = ~~(l * 100 + .5)), n && r.length < 4 && (r[3] = 1), r;
}, Yt = function(e) {
	var t = [], n = [], r = -1;
	return e.split(Zt).forEach(function(e) {
		var i = e.match(re) || [];
		t.push.apply(t, i), n.push(r += i.length + 1);
	}), t.c = n, t;
}, Xt = function(e, t, n) {
	var r = "", i = (e + r).match(Zt), a = t ? "hsla(" : "rgba(", o = 0, s, c, l, u;
	if (!i) return e;
	if (i = i.map(function(e) {
		return (e = Jt(e, t, 1)) && a + (t ? e[0] + "," + e[1] + "%," + e[2] + "%," + e[3] : e.join(",")) + ")";
	}), n && (l = Yt(e), s = n.c, s.join(r) !== l.c.join(r))) for (c = e.replace(Zt, "1").split(re), u = c.length - 1; o < u; o++) r += c[o] + (~s.indexOf(o) ? i.shift() || a + "0,0,0,0)" : (l.length ? l : i.length ? i : n).shift());
	if (!c) for (c = e.split(Zt), u = c.length - 1; o < u; o++) r += c[o] + i[o];
	return r + c[u];
}, Zt = function() {
	var e = "(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b", t;
	for (t in Kt) e += "|" + t + "\\b";
	return RegExp(e + ")", "gi");
}(), Qt = /hsl[a]?\(/, $t = function(e) {
	var t = e.join(" "), n;
	if (Zt.lastIndex = 0, Zt.test(t)) return n = Qt.test(t), e[1] = Xt(e[1], n), e[0] = Xt(e[0], n, Yt(e[1])), !0;
}, en, tn = function() {
	var e = Date.now, t = 500, n = 33, r = e(), i = r, a = 1e3 / 240, o = a, s = [], c, l, u, d, f, p, m = function u(m) {
		var h = e() - i, g = m === !0, _, v, y, b;
		if ((h > t || h < 0) && (r += h - n), i += h, y = i - r, _ = y - o, (_ > 0 || g) && (b = ++d.frame, f = y - d.time * 1e3, d.time = y /= 1e3, o += _ + (_ >= a ? 0 : a - _), v = 1), g || (c = l(u)), v) for (p = 0; p < s.length; p++) s[p](y, f, b, m);
	};
	return d = {
		time: 0,
		frame: 0,
		tick: function() {
			m(!0);
		},
		deltaRatio: function(e) {
			return f / (1e3 / (e || 60));
		},
		wake: function() {
			pe && (!le && M() && (ce = le = window, ue = ce.document || {}, de.gsap = ir, (ce.gsapVersions || (ce.gsapVersions = [])).push(ir.version), me(fe || ce.GreenSockGlobals || !ce.gsap && ce || {}), Wt.forEach(Gt)), u = typeof requestAnimationFrame < "u" && requestAnimationFrame, c && d.sleep(), l = u || function(e) {
				return setTimeout(e, o - d.time * 1e3 + 1 | 0);
			}, en = 1, m(2));
		},
		sleep: function() {
			(u ? cancelAnimationFrame : clearTimeout)(c), en = 0, l = _e;
		},
		lagSmoothing: function(e, r) {
			t = e || 1e400, n = Math.min(r || 33, t);
		},
		fps: function(e) {
			a = 1e3 / (e || 240), o = d.time * 1e3 + a;
		},
		add: function(e, t, n) {
			var r = t ? function(t, n, i, a) {
				e(t, n, i, a), d.remove(r);
			} : e;
			return d.remove(e), s[n ? "unshift" : "push"](r), nn(), r;
		},
		remove: function(e, t) {
			~(t = s.indexOf(e)) && s.splice(t, 1) && p >= t && p--;
		},
		_listeners: s
	}, d;
}(), nn = function() {
	return !en && tn.wake();
}, U = {}, rn = /^[\d.\-M][\d.\-,\s]/, an = /["']/g, on = function(e) {
	for (var t = {}, n = e.substr(1, e.length - 3).split(":"), r = n[0], i = 1, a = n.length, o, s, c; i < a; i++) s = n[i], o = i === a - 1 ? s.length : s.lastIndexOf(","), c = s.substr(0, o), t[r] = isNaN(c) ? c.replace(an, "").trim() : +c, r = s.substr(o + 1).trim();
	return t;
}, sn = function(e) {
	var t = e.indexOf("(") + 1, n = e.indexOf(")"), r = e.indexOf("(", t);
	return e.substring(t, ~r && r < n ? e.indexOf(")", n + 1) : n);
}, cn = function(e) {
	var t = (e + "").split("("), n = U[t[0]];
	return n && t.length > 1 && n.config ? n.config.apply(null, ~e.indexOf("{") ? [on(t[1])] : sn(e).split(",").map(ze)) : U._CE && rn.test(e) ? U._CE("", e) : n;
}, ln = function(e) {
	return function(t) {
		return 1 - e(1 - t);
	};
}, un = function(e, t) {
	return e && (D(e) ? e : U[e] || cn(e)) || t;
}, dn = function(e, t, n, r) {
	n === void 0 && (n = function(e) {
		return 1 - t(1 - e);
	}), r === void 0 && (r = function(e) {
		return e < .5 ? t(e * 2) / 2 : 1 - t((1 - e) * 2) / 2;
	});
	var i = {
		easeIn: t,
		easeOut: n,
		easeInOut: r
	}, a;
	return Ne(e, function(e) {
		for (var t in U[e] = de[e] = i, U[a = e.toLowerCase()] = n, i) U[a + (t === "easeIn" ? ".in" : t === "easeOut" ? ".out" : ".inOut")] = U[e + "." + t] = i[t];
	}), i;
}, fn = function(e) {
	return function(t) {
		return t < .5 ? (1 - e(1 - t * 2)) / 2 : .5 + e((t - .5) * 2) / 2;
	};
}, pn = function e(t, n, r) {
	var i = n >= 1 ? n : 1, a = (r || (t ? .3 : .45)) / (n < 1 ? n : 1), o = a / b * (Math.asin(1 / i) || 0), s = function(e) {
		return e === 1 ? 1 : i * 2 ** (-10 * e) * T((e - o) * a) + 1;
	}, c = t === "out" ? s : t === "in" ? function(e) {
		return 1 - s(1 - e);
	} : fn(s);
	return a = b / a, c.config = function(n, r) {
		return e(t, n, r);
	}, c;
}, mn = function e(t, n) {
	n === void 0 && (n = 1.70158);
	var r = function(e) {
		return e ? --e * e * ((n + 1) * e + n) + 1 : 0;
	}, i = t === "out" ? r : t === "in" ? function(e) {
		return 1 - r(1 - e);
	} : fn(r);
	return i.config = function(n) {
		return e(t, n);
	}, i;
};
Ne("Linear,Quad,Cubic,Quart,Quint,Strong", function(e, t) {
	var n = t < 5 ? t + 1 : t;
	dn(e + ",Power" + (n - 1), t ? function(e) {
		return e ** +n;
	} : function(e) {
		return e;
	}, function(e) {
		return 1 - (1 - e) ** n;
	}, function(e) {
		return e < .5 ? (e * 2) ** n / 2 : 1 - ((1 - e) * 2) ** n / 2;
	});
}), U.Linear.easeNone = U.none = U.Linear.easeIn, dn("Elastic", pn("in"), pn("out"), pn()), (function(e, t) {
	var n = 1 / t, r = 2 * n, i = 2.5 * n, a = function(a) {
		return a < n ? e * a * a : a < r ? e * (a - 1.5 / t) ** 2 + .75 : a < i ? e * (a -= 2.25 / t) * a + .9375 : e * (a - 2.625 / t) ** 2 + .984375;
	};
	dn("Bounce", function(e) {
		return 1 - a(1 - e);
	}, a);
})(7.5625, 2.75), dn("Expo", function(e) {
	return 2 ** (10 * (e - 1)) * e + e * e * e * e * e * e * (1 - e);
}), dn("Circ", function(e) {
	return -(C(1 - e * e) - 1);
}), dn("Sine", function(e) {
	return e === 1 ? 1 : -w(e * x) + 1;
}), dn("Back", mn("in"), mn("out"), mn()), U.SteppedEase = U.steps = de.SteppedEase = { config: function(e, t) {
	e === void 0 && (e = 1);
	var n = 1 / e, r = e + +!t, i = +!!t, a = 1 - y;
	return function(e) {
		return ((r * bt(0, a, e) | 0) + i) * n;
	};
} }, m.ease = U["quad.out"], Ne("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt", function(e) {
	return ke += e + "," + e + "Params,";
});
var hn = function(e, t) {
	this.id = S++, e._gsap = this, this.target = e, this.harness = t, this.get = t ? t.get : Me, this.set = t ? t.getSetter : Fn;
}, gn = /*#__PURE__*/ function() {
	function e(e) {
		this.vars = e, this._delay = +e.delay || 0, (this._repeat = e.repeat === 1e400 ? -2 : e.repeat || 0) && (this._rDelay = e.repeatDelay || 0, this._yoyo = !!e.yoyo || !!e.yoyoEase), this._ts = 1, mt(this, +e.duration, 1, 1), this.data = e.data, _ && (this._ctx = _, _.data.push(this)), en || tn.wake();
	}
	var t = e.prototype;
	return t.delay = function(e) {
		return e || e === 0 ? (this.parent && this.parent.smoothChildTiming && this.startTime(this._start + e - this._delay), this._delay = e, this) : this._delay;
	}, t.duration = function(e) {
		return arguments.length ? this.totalDuration(this._repeat > 0 ? e + (e + this._rDelay) * this._repeat : e) : this.totalDuration() && this._dur;
	}, t.totalDuration = function(e) {
		return arguments.length ? (this._dirty = 0, mt(this, this._repeat < 0 ? e : (e - this._repeat * this._rDelay) / (this._repeat + 1))) : this._tDur;
	}, t.totalTime = function(e, t) {
		if (nn(), !arguments.length) return this._tTime;
		var n = this._dp;
		if (n && n.smoothChildTiming && this._ts) {
			for (at(this, e), !n._dp || n.parent || ot(n, this); n && n.parent;) n.parent._time !== n._start + (n._ts >= 0 ? n._tTime / n._ts : (n.totalDuration() - n._tTime) / -n._ts) && n.totalTime(n._tTime, !0), n = n.parent;
			!this.parent && this._dp.autoRemoveChildren && (this._ts > 0 && e < this._tDur || this._ts < 0 && e > 0 || !this._tDur && !e) && st(this._dp, this, this._start - this._delay);
		}
		return (this._tTime !== e || !this._dur && !t || this._initted && Math.abs(this._zTime) === y || !this._initted && this._dur && e || !e && !this._initted && (this.add || this._ptLookup)) && (this._ts || (this._pTime = e), Re(this, e, t)), this;
	}, t.time = function(e, t) {
		return arguments.length ? this.totalTime(Math.min(this.totalDuration(), e + tt(this)) % (this._dur + this._rDelay) || (e ? this._dur : 0), t) : this._time;
	}, t.totalProgress = function(e, t) {
		return arguments.length ? this.totalTime(this.totalDuration() * e, t) : this.totalDuration() ? Math.min(1, this._tTime / this._tDur) : this.rawTime() >= 0 && this._initted ? 1 : 0;
	}, t.progress = function(e, t) {
		return arguments.length ? this.totalTime(this.duration() * (this._yoyo && !(this.iteration() & 1) ? 1 - e : e) + tt(this), t) : this.duration() ? Math.min(1, this._time / this._dur) : +(this.rawTime() > 0);
	}, t.iteration = function(e, t) {
		var n = this.duration() + this._rDelay;
		return arguments.length ? this.totalTime(this._time + (e - 1) * n, t) : this._repeat ? nt(this._tTime, n) + 1 : 1;
	}, t.timeScale = function(e, t) {
		if (!arguments.length) return this._rts === -y ? 0 : this._rts;
		if (this._rts === e) return this;
		var n = this.parent && this._ts ? rt(this.parent._time, this) : this._tTime, r = this._rts < 0;
		this._rts = +e || 0, this._ts = this._ps || e === -y ? 0 : this._rts;
		var i = this.totalDuration();
		return (r !== this._rts < 0 || n > 0 && n < i) && this.totalTime(bt(-Math.abs(this._delay), i, n), t !== !1), it(this), Qe(this);
	}, t.paused = function(e) {
		if (!arguments.length) return this._ps;
		if (this._ps !== e) {
			if (this._ps = e, e) this._pTime = this._tTime || Math.max(-this._delay, this.rawTime()), this._ts = this._act = 0;
			else {
				nn(), this._ts = this._rts;
				var t = this.parent && !this.parent.smoothChildTiming ? this.rawTime() : this._tTime || this._pTime, n = this.progress() === 1 && Math.abs(this._zTime) !== y, r;
				if (n) for (this._tTime -= y, r = this._first; r;) {
					if (!r._dur && r._zTime < 0 && r._ts && r._start <= t + y) {
						n = !1;
						break;
					}
					r = r._next;
				}
				this.totalTime(t, n);
			}
		}
		return this;
	}, t.startTime = function(e) {
		if (arguments.length) {
			this._start = z(e);
			var t = this.parent || this._dp;
			return t && (t._sort || !this.parent) && st(t, this, this._start - this._delay), this;
		}
		return this._start;
	}, t.endTime = function(e) {
		return this._start + (j(e) ? this.totalDuration() : this.duration()) / Math.abs(this._ts || 1);
	}, t.rawTime = function(e) {
		var t = this.parent || this._dp;
		return t ? e && (!this._ts || this._repeat && this._time && this.totalProgress() < 1) ? this._tTime % (this._dur + this._rDelay) : this._ts ? rt(t.rawTime(e), this) : this._tTime : this._tTime;
	}, t.revert = function(e) {
		e === void 0 && (e = be);
		var t = g;
		return g = e, Le(this) && (this.timeline && this.timeline.revert(e), this.totalTime(-.01, e.suppressEvents)), this.data !== "nested" && e.kill !== !1 && this.kill(), g = t, this;
	}, t.globalTime = function(e) {
		for (var t = this, n = arguments.length ? e : t.rawTime(); t;) n = t._start + n / (Math.abs(t._ts) || 1), t = t._dp;
		return !this.parent && this._sat ? this._sat.globalTime(e) : n;
	}, t.repeat = function(e) {
		return arguments.length ? (this._repeat = e === 1e400 ? -2 : e, ht(this)) : this._repeat === -2 ? 1e400 : this._repeat;
	}, t.repeatDelay = function(e) {
		if (arguments.length) {
			var t = this._time;
			return this._rDelay = e, ht(this), t ? this.time(t) : this;
		}
		return this._rDelay;
	}, t.yoyo = function(e) {
		return arguments.length ? (this._yoyo = e, this) : this._yoyo;
	}, t.seek = function(e, t) {
		return this.totalTime(_t(this, e), j(t));
	}, t.restart = function(e, t) {
		return this.play().totalTime(e ? -this._delay : 0, j(t)), this._dur || (this._zTime = -y), this;
	}, t.play = function(e, t) {
		return e != null && this.seek(e, t), this.reversed(!1).paused(!1);
	}, t.reverse = function(e, t) {
		return e != null && this.seek(e || this.totalDuration(), t), this.reversed(!0).paused(!1);
	}, t.pause = function(e, t) {
		return e != null && this.seek(e, t), this.paused(!0);
	}, t.resume = function() {
		return this.paused(!1);
	}, t.reversed = function(e) {
		return arguments.length ? (!!e !== this.reversed() && this.timeScale(-this._rts || (e ? -y : 0)), this) : this._rts < 0;
	}, t.invalidate = function() {
		return this._initted = this._act = 0, this._zTime = -y, this;
	}, t.isActive = function() {
		var e = this.parent || this._dp, t = this._start, n;
		return !!(!e || this._ts && this._initted && e.isActive() && (n = e.rawTime(!0)) >= t && n < this.endTime(!0) - y);
	}, t.eventCallback = function(e, t, n) {
		var r = this.vars;
		return arguments.length > 1 ? (t ? (r[e] = t, n && (r[e + "Params"] = n), e === "onUpdate" && (this._onUpdate = t)) : delete r[e], this) : r[e];
	}, t.then = function(e) {
		var t = this, n = t._prom;
		return new Promise(function(r) {
			var i = D(e) ? e : Be, a = function() {
				var e = t.then;
				t.then = null, n && n(), D(i) && (i = i(t)) && (i.then || i === t) && (t.then = e), r(i), t.then = e;
			};
			t._initted && t.totalProgress() === 1 && t._ts >= 0 || !t._tTime && t._ts < 0 ? a() : t._prom = a;
		});
	}, t.kill = function() {
		Ht(this);
	}, e;
}();
Ve(gn.prototype, {
	_time: 0,
	_start: 0,
	_end: 0,
	_tTime: 0,
	_tDur: 0,
	_dirty: 0,
	_repeat: 0,
	_yoyo: !1,
	parent: null,
	_initted: !1,
	_rDelay: 0,
	_ts: 1,
	_dp: 0,
	ratio: 0,
	_zTime: -y,
	_prom: 0,
	_ps: !1,
	_rts: 1
});
var _n = /*#__PURE__*/ function(e) {
	f(t, e);
	function t(t, n) {
		var r;
		return t === void 0 && (t = {}), r = e.call(this, t) || this, r.labels = {}, r.smoothChildTiming = !!t.smoothChildTiming, r.autoRemoveChildren = !!t.autoRemoveChildren, r._sort = j(t.sortChildren), L && st(t.parent || L, d(r), n), t.reversed && r.reverse(), t.paused && r.paused(!0), t.scrollTrigger && ct(d(r), t.scrollTrigger), r;
	}
	var n = t.prototype;
	return n.to = function(e, t, n) {
		return vt(0, arguments, this), this;
	}, n.from = function(e, t, n) {
		return vt(1, arguments, this), this;
	}, n.fromTo = function(e, t, n, r) {
		return vt(2, arguments, this), this;
	}, n.set = function(e, t, n) {
		return t.duration = 0, t.parent = this, Ke(t).repeatDelay || (t.repeat = 0), t.immediateRender = !!t.immediateRender, new W(e, t, _t(this, n), 1), this;
	}, n.call = function(e, t, n) {
		return st(this, W.delayedCall(0, e, t), n);
	}, n.staggerTo = function(e, t, n, r, i, a, o) {
		return n.duration = t, n.stagger = n.stagger || r, n.onComplete = a, n.onCompleteParams = o, n.parent = this, new W(e, n, _t(this, i)), this;
	}, n.staggerFrom = function(e, t, n, r, i, a, o) {
		return n.runBackwards = 1, Ke(n).immediateRender = j(n.immediateRender), this.staggerTo(e, t, n, r, i, a, o);
	}, n.staggerFromTo = function(e, t, n, r, i, a, o, s) {
		return r.startAt = n, Ke(r).immediateRender = j(r.immediateRender), this.staggerTo(e, t, r, i, a, o, s);
	}, n.render = function(e, t, n) {
		var r = this._time, i = this._dirty ? this.totalDuration() : this._tDur, a = this._dur, o = e <= 0 ? 0 : z(e), s = this._zTime < 0 != e < 0 && (this._initted || !a), c, l, u, d, f, p, m, h, _, v, b, x;
		if (this !== L && o > i && e >= 0 && (o = i), o !== this._tTime || n || s) {
			if (r !== this._time && a && (o += this._time - r, e += this._time - r), c = o, _ = this._start, h = this._ts, p = !h, s && (a || (r = this._zTime), (e || !t) && (this._zTime = e)), this._repeat) {
				if (b = this._yoyo, f = a + this._rDelay, this._repeat < -1 && e < 0) return this.totalTime(f * 100 + e, t, n);
				if (c = z(o % f), o === i ? (d = this._repeat, c = a) : (v = z(o / f), d = ~~v, d && d === v && (c = a, d--), c > a && (c = a)), v = nt(this._tTime, f), !r && this._tTime && v !== d && this._tTime - v * f - this._dur <= 0 && (v = d), b && d & 1 && (c = a - c, x = 1), d !== v && !this._lock) {
					var S = b && v & 1, C = S === (b && d & 1);
					if (d < v && (S = !S), r = S ? 0 : o % a ? a : o, this._lock = 1, this.render(r || (x ? 0 : z(d * f)), t, !a)._lock = 0, this._tTime = o, !t && this.parent && Vt(this, "onRepeat"), this.vars.repeatRefresh && !x && (this.invalidate()._lock = 1, v = d), r && r !== this._time || p !== !this._ts || this.vars.onRepeat && !this.parent && !this._act || (a = this._dur, i = this._tDur, C && (this._lock = 2, r = S ? a : -1e-4, this.render(r, !0), this.vars.repeatRefresh && !x && this.invalidate()), this._lock = 0, !this._ts && !p)) return this;
				}
			}
			if (this._hasPause && !this._forcing && this._lock < 2 && (m = pt(this, z(r), z(c)), m && (o -= c - (c = m._start))), this._tTime = o, this._time = c, this._act = !!h, this._initted || (this._onUpdate = this.vars.onUpdate, this._initted = 1, this._zTime = e, r = 0), !r && o && a && !t && !v && (Vt(this, "onStart"), this._tTime !== o)) return this;
			if (c >= r && e >= 0) for (l = this._first; l;) {
				if (u = l._next, (l._act || c >= l._start) && l._ts && m !== l) {
					if (l.parent !== this) return this.render(e, t, n);
					if (l.render(l._ts > 0 ? (c - l._start) * l._ts : (l._dirty ? l.totalDuration() : l._tDur) + (c - l._start) * l._ts, t, n), c !== this._time || !this._ts && !p) {
						m = 0, u && (o += this._zTime = -y);
						break;
					}
				}
				l = u;
			}
			else {
				l = this._last;
				for (var w = e < 0 ? e : c; l;) {
					if (u = l._prev, (l._act || w <= l._end) && l._ts && m !== l) {
						if (l.parent !== this) return this.render(e, t, n);
						if (l.render(l._ts > 0 ? (w - l._start) * l._ts : (l._dirty ? l.totalDuration() : l._tDur) + (w - l._start) * l._ts, t, n || g && Le(l)), c !== this._time || !this._ts && !p) {
							m = 0, u && (o += this._zTime = w ? -y : y);
							break;
						}
					}
					l = u;
				}
			}
			if (m && !t && (this.pause(), m.render(c >= r ? 0 : -y)._zTime = c >= r ? 1 : -1, this._ts)) return this._start = _, it(this), this.render(e, t, n);
			this._onUpdate && !t && Vt(this, "onUpdate", !0), (o === i && this._tTime >= this.totalDuration() || !o && r) && (_ !== this._start && Math.abs(h) === Math.abs(this._ts) || this._lock || ((e || !a) && (o === i && this._ts > 0 || !o && this._ts < 0) && Xe(this, 1), t || e < 0 && !r || !o && !r && i || (Vt(this, o === i && e >= 0 ? "onComplete" : "onReverseComplete", !0), this._prom && !(o < i && this.timeScale() > 0) && this._prom())));
		}
		return this;
	}, n.add = function(e, t) {
		var n = this;
		if (O(t) || (t = _t(this, t, e)), !(e instanceof gn)) {
			if (F(e)) return e.forEach(function(e) {
				return n.add(e, t);
			}), this;
			if (E(e)) return this.addLabel(e, t);
			if (D(e)) e = W.delayedCall(0, e);
			else return this;
		}
		return this === e ? this : st(this, e, t);
	}, n.getChildren = function(e, t, n, r) {
		e === void 0 && (e = !0), t === void 0 && (t = !0), n === void 0 && (n = !0), r === void 0 && (r = -v);
		for (var i = [], a = this._first; a;) a._start >= r && (a instanceof W ? t && i.push(a) : (n && i.push(a), e && i.push.apply(i, a.getChildren(!0, t, n)))), a = a._next;
		return i;
	}, n.getById = function(e) {
		for (var t = this.getChildren(1, 1, 1), n = t.length; n--;) if (t[n].vars.id === e) return t[n];
	}, n.remove = function(e) {
		return E(e) ? this.removeLabel(e) : D(e) ? this.killTweensOf(e) : (e.parent === this && Ye(this, e), e === this._recent && (this._recent = this._last), Ze(this));
	}, n.totalTime = function(t, n) {
		return arguments.length ? (this._forcing = 1, !this._dp && this._ts && (this._start = z(tn.time - (this._ts > 0 ? t / this._ts : (this.totalDuration() - t) / -this._ts))), e.prototype.totalTime.call(this, t, n), this._forcing = 0, this) : this._tTime;
	}, n.addLabel = function(e, t) {
		return this.labels[e] = _t(this, t), this;
	}, n.removeLabel = function(e) {
		return delete this.labels[e], this;
	}, n.addPause = function(e, t, n) {
		var r = W.delayedCall(0, t || _e, n);
		return r.data = "isPause", this._hasPause = 1, st(this, r, _t(this, e));
	}, n.removePause = function(e) {
		var t = this._first;
		for (e = _t(this, e); t;) t._start === e && t.data === "isPause" && Xe(t), t = t._next;
	}, n.killTweensOf = function(e, t, n) {
		for (var r = this.getTweensOf(e, n), i = r.length; i--;) Sn !== r[i] && r[i].kill(e, t);
		return this;
	}, n.getTweensOf = function(e, t) {
		for (var n = [], r = B(e), i = this._first, a = O(t), o; i;) i instanceof W ? Fe(i._targets, r) && (a ? (!Sn || i._initted && i._ts) && i.globalTime(0) <= t && i.globalTime(i.totalDuration()) > t : !t || i.isActive()) && n.push(i) : (o = i.getTweensOf(r, t)).length && n.push.apply(n, o), i = i._next;
		return n;
	}, n.tweenTo = function(e, t) {
		t ||= {};
		var n = this, r = _t(n, e), i = t, a = i.startAt, o = i.onStart, s = i.onStartParams, c = i.immediateRender, l, u = W.to(n, Ve({
			ease: t.ease || "none",
			lazy: !1,
			immediateRender: !1,
			time: r,
			overwrite: "auto",
			duration: t.duration || Math.abs((r - (a && "time" in a ? a.time : n._time)) / n.timeScale()) || y,
			onStart: function() {
				if (n.pause(), !l) {
					var e = t.duration || Math.abs((r - (a && "time" in a ? a.time : n._time)) / n.timeScale());
					u._dur !== e && mt(u, e, 0, 1).render(u._time, !0, !0), l = 1;
				}
				o && o.apply(u, s || []);
			}
		}, t));
		return c ? u.render(0) : u;
	}, n.tweenFromTo = function(e, t, n) {
		return this.tweenTo(t, Ve({ startAt: { time: _t(this, e) } }, n));
	}, n.recent = function() {
		return this._recent;
	}, n.nextLabel = function(e) {
		return e === void 0 && (e = this._time), V(this, _t(this, e));
	}, n.previousLabel = function(e) {
		return e === void 0 && (e = this._time), V(this, _t(this, e), 1);
	}, n.currentLabel = function(e) {
		return arguments.length ? this.seek(e, !0) : this.previousLabel(this._time + y);
	}, n.shiftChildren = function(e, t, n) {
		n === void 0 && (n = 0);
		var r = this._first, i = this.labels, a;
		for (e = z(e); r;) r._start >= n && (r._start += e, r._end += e), r = r._next;
		if (t) for (a in i) i[a] >= n && (i[a] += e);
		return Ze(this);
	}, n.invalidate = function(t) {
		var n = this._first;
		for (this._lock = 0; n;) n.invalidate(t), n = n._next;
		return e.prototype.invalidate.call(this, t);
	}, n.clear = function(e) {
		e === void 0 && (e = !0);
		for (var t = this._first, n; t;) n = t._next, this.remove(t), t = n;
		return this._dp && (this._time = this._tTime = this._pTime = 0), e && (this.labels = {}), Ze(this);
	}, n.totalDuration = function(e) {
		var t = 0, n = this, r = n._last, i = v, a, o, s;
		if (arguments.length) return n.timeScale((n._repeat < 0 ? n.duration() : n.totalDuration()) / (n.reversed() ? -e : e));
		if (n._dirty) {
			for (s = n.parent; r;) a = r._prev, r._dirty && r.totalDuration(), o = r._start, o > i && n._sort && r._ts && !n._lock ? (n._lock = 1, st(n, r, o - r._delay, 1)._lock = 0) : i = o, o < 0 && r._ts && (t -= o, (!s && !n._dp || s && s.smoothChildTiming) && (n._start += z(o / n._ts), n._time -= o, n._tTime -= o), n.shiftChildren(-o, !1, -1e400), i = 0), r._end > t && r._ts && (t = r._end), r = a;
			mt(n, n === L && n._time > t ? n._time : t, 1, 1), n._dirty = 0;
		}
		return n._tDur;
	}, t.updateRoot = function(e) {
		if (L._ts && (Re(L, rt(e, L)), we = tn.frame), tn.frame >= De) {
			De += p.autoSleep || 120;
			var t = L._first;
			if ((!t || !t._ts) && p.autoSleep && tn._listeners.length < 2) {
				for (; t && !t._ts;) t = t._next;
				t || tn.sleep();
			}
		}
	}, t;
}(gn);
Ve(_n.prototype, {
	_lock: 0,
	_hasPause: 0,
	_forcing: 0
});
var vn = function(e, t, n, r, i, a, o) {
	var s = new Wn(this._pt, e, t, 0, 1, Rn, null, i), c = 0, l = 0, u, d, f, p, m, h, g, _;
	for (s.b = n, s.e = r, n += "", r += "", (g = ~r.indexOf("random(")) && (r = Rt(r)), a && (_ = [n, r], a(_, e, t), n = _[0], r = _[1]), d = n.match(ie) || []; u = ie.exec(r);) p = u[0], m = r.substring(c, u.index), f ? f = (f + 1) % 5 : m.substr(-5) === "rgba(" && (f = 1), p !== d[l++] && (h = parseFloat(d[l - 1]) || 0, s._pt = {
		_next: s._pt,
		p: m || l === 1 ? m : ",",
		s: h,
		c: p.charAt(1) === "=" ? Pe(h, p) - h : parseFloat(p) - h,
		m: f && f < 4 ? Math.round : 0
	}, c = ie.lastIndex);
	return s.c = c < r.length ? r.substring(c, r.length) : "", s.fp = o, (ae.test(r) || g) && (s.e = 0), this._pt = s, s;
}, yn = function(e, t, n, r, i, a, o, s, c, l) {
	D(r) && (r = r(i || 0, e, a));
	var u = e[t], d = n === "get" ? D(u) ? c ? e[t.indexOf("set") || !D(e["get" + t.substr(3)]) ? t : "get" + t.substr(3)](c) : e[t]() : u : n, f = D(u) ? c ? Nn : Mn : jn, m;
	if (E(r) && (~r.indexOf("random(") && (r = Rt(r)), r.charAt(1) === "=" && (m = Pe(d, r) + (xt(d) || 0), (m || m === 0) && (r = m))), !l || d !== r || Cn) return !isNaN(d * r) && r !== "" ? (m = new Wn(this._pt, e, t, +d || 0, r - (d || 0), typeof u == "boolean" ? Ln : In, 0, f), c && (m.fp = c), o && m.modifier(o, this, e), this._pt = m) : (!u && t in e, vn.call(this, e, t, d, r, f, s || p.stringFilter, c));
}, bn = function(e, t, n, r, i) {
	if (D(e) && (e = On(e, i, t, n, r)), !A(e) || e.style && e.nodeType || F(e) || P(e)) return E(e) ? On(e, i, t, n, r) : e;
	var a = {}, o;
	for (o in e) a[o] = On(e[o], i, t, n, r);
	return a;
}, xn = function(e, t, n, r, i, a) {
	var o, s, c, l;
	if (Te[e] && (o = new Te[e]()).init(i, o.rawVars ? t[e] : bn(t[e], r, i, a, n), n, r, a) !== !1 && (n._pt = s = new Wn(n._pt, i, e, 0, 1, o.render, o, 0, o.priority), n !== Ut)) for (c = n._ptLookup[n._targets.indexOf(i)], l = o._props.length; l--;) c[o._props[l]] = s;
	return o;
}, Sn, Cn, wn = function e(t, n, r) {
	var i = t.vars, a = i.ease, o = i.startAt, s = i.immediateRender, c = i.lazy, l = i.onUpdate, u = i.runBackwards, d = i.yoyoEase, f = i.keyframes, p = i.autoRevert, _ = t._dur, b = t._startAt, x = t._targets, S = t.parent, C = S && S.data === "nested" ? S.vars.targets : x, w = t._overwrite === "auto" && !h, T = t.timeline, E = i.easeReverse || d, D, O, k, A, M, N, P, F, ee, te, ne, I, re;
	if (!T || f && a || (a = "none"), t._ease = un(a, m.ease), t._rEase = E && (un(E) || t._ease), t._from = !T && !!i.runBackwards, t._from && (t.ratio = 1), !T || f && !i.stagger) {
		if (F = x[0] ? je(x[0]).harness : 0, I = F && i[F.prop], D = Ge(i, xe), b && (b._zTime < 0 && b.progress(1), n < 0 && u && s && !p ? b.render(-1, !0) : b.revert(u && _ ? ye : ve), b._lazy = 0), o) {
			if (Xe(t._startAt = W.set(x, Ve({
				data: "isStart",
				overwrite: !1,
				parent: S,
				immediateRender: !0,
				lazy: !b && j(c),
				startAt: null,
				delay: 0,
				onUpdate: l && function() {
					return Vt(t, "onUpdate");
				},
				stagger: 0
			}, o))), t._startAt._dp = 0, t._startAt._sat = t, n < 0 && (g || !s && !p) && t._startAt.revert(ye), s && _ && n <= 0 && r <= 0) {
				n && (t._zTime = n);
				return;
			}
		} else if (u && _ && !b) {
			if (n && (s = !1), k = Ve({
				overwrite: !1,
				data: "isFromStart",
				lazy: s && !b && j(c),
				immediateRender: s,
				stagger: 0,
				parent: S
			}, D), I && (k[F.prop] = I), Xe(t._startAt = W.set(x, k)), t._startAt._dp = 0, t._startAt._sat = t, n < 0 && (g ? t._startAt.revert(ye) : t._startAt.render(-1, !0)), t._zTime = n, !s) e(t._startAt, y, y);
			else if (!n) return;
		}
		for (t._pt = t._ptCache = 0, c = _ && j(c) || c && !_, O = 0; O < x.length; O++) {
			if (M = x[O], P = M._gsap || Ae(x)[O]._gsap, t._ptLookup[O] = te = {}, Ce[P.id] && Se.length && Ie(), ne = C === x ? O : C.indexOf(M), F && (ee = new F()).init(M, I || D, t, ne, C) !== !1 && (t._pt = A = new Wn(t._pt, M, ee.name, 0, 1, ee.render, ee, 0, ee.priority), ee._props.forEach(function(e) {
				te[e] = A;
			}), ee.priority && (N = 1)), !F || I) for (k in D) Te[k] && (ee = xn(k, D, t, ne, M, C)) ? ee.priority && (N = 1) : te[k] = A = yn.call(t, M, k, "get", D[k], ne, C, 0, i.stringFilter);
			t._op && t._op[O] && t.kill(M, t._op[O]), w && t._pt && (Sn = t, L.killTweensOf(M, te, t.globalTime(n)), re = !t.parent, Sn = 0), t._pt && c && (Ce[P.id] = 1);
		}
		N && Un(t), t._onInit && t._onInit(t);
	}
	t._onUpdate = l, t._initted = (!t._op || t._pt) && !re, f && n <= 0 && T.render(v, !0, !0);
}, Tn = function(e, t, n, r, i, a, o, s) {
	var c = (e._pt && e._ptCache || (e._ptCache = {}))[t], l, u, d, f;
	if (!c) for (c = e._ptCache[t] = [], d = e._ptLookup, f = e._targets.length; f--;) {
		if (l = d[f][t], l && l.d && l.d._pt) for (l = l.d._pt; l && l.p !== t && l.fp !== t;) l = l._next;
		if (!l) return Cn = 1, e.vars[t] = "+=0", wn(e, o), Cn = 0, s ? he(t + " not eligible for reset. Try splitting into individual properties") : 1;
		c.push(l);
	}
	for (f = c.length; f--;) u = c[f], l = u._pt || u, l.s = (r || r === 0) && !i ? r : l.s + (r || 0) + a * l.c, l.c = n - l.s, u.e && (u.e = R(n) + xt(u.e)), u.b && (u.b = l.s + xt(u.b));
}, En = function(e, t) {
	var n = e[0] ? je(e[0]).harness : 0, r = n && n.aliases, i, a, o, s;
	if (!r) return t;
	for (a in i = Ue({}, t), r) if (a in i) for (s = r[a].split(","), o = s.length; o--;) i[s[o]] = i[a];
	return i;
}, Dn = function(e, t, n, r) {
	var i = t.ease || r || "power1.inOut", a, o;
	if (F(t)) o = n[e] || (n[e] = []), t.forEach(function(e, n) {
		return o.push({
			t: n / (t.length - 1) * 100,
			v: e,
			e: i
		});
	});
	else for (a in t) o = n[a] || (n[a] = []), a === "ease" || o.push({
		t: parseFloat(e),
		v: t[a],
		e: i
	});
}, On = function(e, t, n, r, i) {
	return D(e) ? e.call(t, n, r, i) : E(e) && ~e.indexOf("random(") ? Rt(e) : e;
}, kn = ke + "repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert", An = {};
Ne(kn + ",id,stagger,delay,duration,paused,scrollTrigger", function(e) {
	return An[e] = 1;
}), kn = kn.split(",");
var W = /*#__PURE__*/ function(e) {
	f(t, e);
	function t(t, n, r, i) {
		var a;
		typeof n == "number" && (r.duration = n, n = r, r = null), a = e.call(this, i ? n : Ke(n)) || this;
		var o = a.vars, s = o.duration, c = o.delay, l = o.immediateRender, u = o.stagger, f = o.overwrite, m = o.keyframes, g = o.defaults, _ = o.scrollTrigger, v = n.parent || L, b = (F(t) || P(t) ? O(t[0]) : "length" in n) ? [t] : B(t), x, S, C, w, T, E, D, k;
		if (a._targets = b.length ? Ae(b) : he("GSAP target " + t + " not found. https://gsap.com", !p.nullTargetWarn) || [], a._ptLookup = [], a._overwrite = f, m || u || N(s) || N(c)) {
			n = a.vars;
			var M = n.easeReverse || n.yoyoEase;
			if (x = a.timeline = new _n({
				data: "nested",
				defaults: g || {},
				targets: v && v.data === "nested" ? v.vars.targets : b
			}), x.kill(), x.parent = x._dp = d(a), x._start = 0, u || N(s) || N(c)) {
				if (w = b.length, D = u && Ot(u), A(u)) for (T in u) ~kn.indexOf(T) && (k ||= {}, k[T] = u[T]);
				for (S = 0; S < w; S++) C = Ge(n, An), C.stagger = 0, M && (C.easeReverse = M), k && Ue(C, k), E = b[S], C.duration = +On(s, d(a), S, E, b), C.delay = (+On(c, d(a), S, E, b) || 0) - a._delay, !u && w === 1 && C.delay && (a._delay = c = C.delay, a._start += c, C.delay = 0), x.to(E, C, D ? D(S, E, b) : 0), x._ease = U.none;
				x.duration() ? s = c = 0 : a.timeline = 0;
			} else if (m) {
				Ke(Ve(x.vars.defaults, { ease: "none" })), x._ease = un(m.ease || n.ease || "none");
				var ee = 0, te, ne, I;
				if (F(m)) m.forEach(function(e) {
					return x.to(b, e, ">");
				}), x.duration();
				else {
					for (T in C = {}, m) T === "ease" || T === "easeEach" || Dn(T, m[T], C, m.easeEach);
					for (T in C) for (te = C[T].sort(function(e, t) {
						return e.t - t.t;
					}), ee = 0, S = 0; S < te.length; S++) ne = te[S], I = {
						ease: ne.e,
						duration: (ne.t - (S ? te[S - 1].t : 0)) / 100 * s
					}, I[T] = ne.v, x.to(b, I, ee), ee += I.duration;
					x.duration() < s && x.to({}, { duration: s - x.duration() });
				}
			}
			s || a.duration(s = x.duration());
		} else a.timeline = 0;
		return f === !0 && !h && (Sn = d(a), L.killTweensOf(b), Sn = 0), st(v, d(a), r), n.reversed && a.reverse(), n.paused && a.paused(!0), (l || !s && !m && a._start === z(v._time) && j(l) && et(d(a)) && v.data !== "nested") && (a._tTime = -y, a.render(Math.max(0, -c) || 0)), _ && ct(d(a), _), a;
	}
	var n = t.prototype;
	return n.render = function(e, t, n) {
		var r = this._time, i = this._tDur, a = this._dur, o = e < 0, s = e > i - y && !o ? i : e < y ? 0 : e, c, l, u, d, f, p, m, h;
		if (!a) ft(this, e, t, n);
		else if (s !== this._tTime || !e || n || !this._initted && this._tTime || this._startAt && this._zTime < 0 !== o || this._lazy) {
			if (c = s, h = this.timeline, this._repeat) {
				if (d = a + this._rDelay, this._repeat < -1 && o) return this.totalTime(d * 100 + e, t, n);
				if (c = z(s % d), s === i ? (u = this._repeat, c = a) : (f = z(s / d), u = ~~f, u && u === f ? (c = a, u--) : c > a && (c = a)), p = this._yoyo && u & 1, p && (c = a - c), f = nt(this._tTime, d), c === r && !n && this._initted && u === f) return this._tTime = s, this;
				u !== f && this.vars.repeatRefresh && !p && !this._lock && c !== d && this._initted && (this._lock = n = 1, this.render(z(d * u), !0).invalidate()._lock = 0);
			}
			if (!this._initted) {
				if (lt(this, o ? e : c, n, t, s)) return this._tTime = 0, this;
				if (r !== this._time && !(n && this.vars.repeatRefresh && u !== f)) return this;
				if (a !== this._dur) return this.render(e, t, n);
			}
			if (this._rEase) {
				var g = c < r;
				if (g !== this._inv) {
					var _ = g ? r : a - r;
					this._inv = g, this._from && (this.ratio = 1 - this.ratio), this._invRatio = this.ratio, this._invTime = r, this._invRecip = _ ? (g ? -1 : 1) / _ : 0, this._invScale = g ? -this.ratio : 1 - this.ratio, this._invEase = g ? this._rEase : this._ease;
				}
				this.ratio = m = this._invRatio + this._invScale * this._invEase((c - this._invTime) * this._invRecip);
			} else this.ratio = m = this._ease(c / a);
			if (this._from && (this.ratio = m = 1 - m), this._tTime = s, this._time = c, !this._act && this._ts && (this._act = 1, this._lazy = 0), !r && s && !t && !f && (Vt(this, "onStart"), this._tTime !== s)) return this;
			for (l = this._pt; l;) l.r(m, l.d), l = l._next;
			h && h.render(e < 0 ? e : h._dur * h._ease(c / this._dur), t, n) || this._startAt && (this._zTime = e), this._onUpdate && !t && (o && $e(this, e, t, n), Vt(this, "onUpdate")), this._repeat && u !== f && this.vars.onRepeat && !t && this.parent && Vt(this, "onRepeat"), s !== this._tDur && s || this._tTime !== s || (o && !this._onUpdate && $e(this, e, !0, !0), (e || !a) && (s === this._tDur && this._ts > 0 || !s && this._ts < 0) && Xe(this, 1), !t && (!o || r) && (s || r || p) && (Vt(this, s === i ? "onComplete" : "onReverseComplete", !0), this._prom && !(s < i && this.timeScale() > 0) && this._prom()));
		}
		return this;
	}, n.targets = function() {
		return this._targets;
	}, n.invalidate = function(t) {
		return t && this.vars.runBackwards || (this._startAt = 0), this._pt = this._op = this._onUpdate = this._lazy = this.ratio = 0, this._ptLookup = [], this.timeline && this.timeline.invalidate(t), e.prototype.invalidate.call(this, t);
	}, n.resetTo = function(e, t, n, r, i) {
		en || tn.wake(), this._ts || this.play();
		var a = Math.min(this._dur, (this._dp._time - this._start) * this._ts), o;
		return this._initted || wn(this, a), o = this._ease(a / this._dur), Tn(this, e, t, n, r, o, a, i) ? this.resetTo(e, t, n, r, 1) : (at(this, 0), this.parent || Je(this._dp, this, "_first", "_last", this._dp._sort ? "_start" : 0), this.render(0));
	}, n.kill = function(e, t) {
		if (t === void 0 && (t = "all"), !e && (!t || t === "all")) return this._lazy = this._pt = 0, this.parent ? Ht(this) : this.scrollTrigger && this.scrollTrigger.kill(!!g), this;
		if (this.timeline) {
			var n = this.timeline.totalDuration();
			return this.timeline.killTweensOf(e, t, Sn && Sn.vars.overwrite !== !0)._first || Ht(this), this.parent && n !== this.timeline.totalDuration() && mt(this, this._dur * this.timeline._tDur / n, 0, 1), this;
		}
		var r = this._targets, i = e ? B(e) : r, a = this._ptLookup, o = this._pt, s, c, l, u, d, f, p;
		if ((!t || t === "all") && qe(r, i)) return t === "all" && (this._pt = 0), Ht(this);
		for (s = this._op = this._op || [], t !== "all" && (E(t) && (d = {}, Ne(t, function(e) {
			return d[e] = 1;
		}), t = d), t = En(r, t)), p = r.length; p--;) if (~i.indexOf(r[p])) for (d in c = a[p], t === "all" ? (s[p] = t, u = c, l = {}) : (l = s[p] = s[p] || {}, u = t), u) f = c && c[d], f && ("kill" in f.d && f.d.kill(d) !== !0 || Ye(this, f, "_pt"), delete c[d]), l !== "all" && (l[d] = 1);
		return this._initted && !this._pt && o && Ht(this), this;
	}, t.to = function(e, n) {
		return new t(e, n, arguments[2]);
	}, t.from = function(e, t) {
		return vt(1, arguments);
	}, t.delayedCall = function(e, n, r, i) {
		return new t(n, 0, {
			immediateRender: !1,
			lazy: !1,
			overwrite: !1,
			delay: e,
			onComplete: n,
			onReverseComplete: n,
			onCompleteParams: r,
			onReverseCompleteParams: r,
			callbackScope: i
		});
	}, t.fromTo = function(e, t, n) {
		return vt(2, arguments);
	}, t.set = function(e, n) {
		return n.duration = 0, n.repeatDelay || (n.repeat = 0), new t(e, n);
	}, t.killTweensOf = function(e, t, n) {
		return L.killTweensOf(e, t, n);
	}, t;
}(gn);
Ve(W.prototype, {
	_targets: [],
	_lazy: 0,
	_startAt: 0,
	_op: 0,
	_onInit: 0
}), Ne("staggerTo,staggerFrom,staggerFromTo", function(e) {
	W[e] = function() {
		var t = new _n(), n = Ct.call(arguments, 0);
		return n.splice(e === "staggerFromTo" ? 5 : 4, 0, 0), t[e].apply(t, n);
	};
});
var jn = function(e, t, n) {
	return e[t] = n;
}, Mn = function(e, t, n) {
	return e[t](n);
}, Nn = function(e, t, n, r) {
	return e[t](r.fp, n);
}, Pn = function(e, t, n) {
	return e.setAttribute(t, n);
}, Fn = function(e, t) {
	return D(e[t]) ? Mn : k(e[t]) && e.setAttribute ? Pn : jn;
}, In = function(e, t) {
	return t.set(t.t, t.p, Math.round((t.s + t.c * e) * 1e6) / 1e6, t);
}, Ln = function(e, t) {
	return t.set(t.t, t.p, !!(t.s + t.c * e), t);
}, Rn = function(e, t) {
	var n = t._pt, r = "";
	if (!e && t.b) r = t.b;
	else if (e === 1 && t.e) r = t.e;
	else {
		for (; n;) r = n.p + (n.m ? n.m(n.s + n.c * e) : Math.round((n.s + n.c * e) * 1e4) / 1e4) + r, n = n._next;
		r += t.c;
	}
	t.set(t.t, t.p, r, t);
}, zn = function(e, t) {
	for (var n = t._pt; n;) n.r(e, n.d), n = n._next;
}, Bn = function(e, t, n, r) {
	for (var i = this._pt, a; i;) a = i._next, i.p === r && i.modifier(e, t, n), i = a;
}, Vn = function(e) {
	for (var t = this._pt, n, r; t;) r = t._next, t.p === e && !t.op || t.op === e ? Ye(this, t, "_pt") : t.dep || (n = 1), t = r;
	return !n;
}, Hn = function(e, t, n, r) {
	r.mSet(e, t, r.m.call(r.tween, n, r.mt), r);
}, Un = function(e) {
	for (var t = e._pt, n, r, i, a; t;) {
		for (n = t._next, r = i; r && r.pr > t.pr;) r = r._next;
		(t._prev = r ? r._prev : a) ? t._prev._next = t : i = t, (t._next = r) ? r._prev = t : a = t, t = n;
	}
	e._pt = i;
}, Wn = /*#__PURE__*/ function() {
	function e(e, t, n, r, i, a, o, s, c) {
		this.t = t, this.s = r, this.c = i, this.p = n, this.r = a || In, this.d = o || this, this.set = s || jn, this.pr = c || 0, this._next = e, e && (e._prev = this);
	}
	var t = e.prototype;
	return t.modifier = function(e, t, n) {
		this.mSet = this.mSet || this.set, this.set = Hn, this.m = e, this.mt = n, this.tween = t;
	}, e;
}();
Ne(ke + "parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse", function(e) {
	return xe[e] = 1;
}), de.TweenMax = de.TweenLite = W, de.TimelineLite = de.TimelineMax = _n, L = new _n({
	sortChildren: !1,
	defaults: m,
	autoRemoveChildren: !0,
	id: "root",
	smoothChildTiming: !0
}), p.stringFilter = $t;
var Gn = [], Kn = {}, qn = [], Jn = 0, Yn = 0, Xn = function(e) {
	return (Kn[e] || qn).map(function(e) {
		return e();
	});
}, Zn = function() {
	var e = Date.now(), t = [];
	e - Jn > 2 && (Xn("matchMediaInit"), Gn.forEach(function(e) {
		var n = e.queries, r = e.conditions, i, a, o, s;
		for (a in n) i = ce.matchMedia(n[a]).matches, i && (o = 1), i !== r[a] && (r[a] = i, s = 1);
		s && (e.revert(), o && t.push(e));
	}), Xn("matchMediaRevert"), t.forEach(function(e) {
		return e.onMatch(e, function(t) {
			return e.add(null, t);
		});
	}), Jn = e, Xn("matchMedia"));
}, Qn = /*#__PURE__*/ function() {
	function e(e, t) {
		this.selector = t && Et(t), this.data = [], this._r = [], this.isReverted = !1, this.id = Yn++, e && this.add(e);
	}
	var t = e.prototype;
	return t.add = function(e, t, n) {
		D(e) && (n = t, t = e, e = D);
		var r = this, i = function() {
			var e = _, i = r.selector, a;
			return e && e !== r && e.data.push(r), n && (r.selector = Et(n)), _ = r, a = t.apply(r, arguments), D(a) && r._r.push(a), _ = e, r.selector = i, r.isReverted = !1, a;
		};
		return r.last = i, e === D ? i(r, function(e) {
			return r.add(null, e);
		}) : e ? r[e] = i : i;
	}, t.ignore = function(e) {
		var t = _;
		_ = null, e(this), _ = t;
	}, t.getTweens = function() {
		var t = [];
		return this.data.forEach(function(n) {
			return n instanceof e ? t.push.apply(t, n.getTweens()) : n instanceof W && !(n.parent && n.parent.data === "nested") && t.push(n);
		}), t;
	}, t.clear = function() {
		this._r.length = this.data.length = 0;
	}, t.kill = function(e, t) {
		var n = this;
		if (e ? (function() {
			for (var t = n.getTweens(), r = n.data.length, i; r--;) i = n.data[r], i.data === "isFlip" && (i.revert(), i.getChildren(!0, !0, !1).forEach(function(e) {
				return t.splice(t.indexOf(e), 1);
			}));
			for (t.map(function(e) {
				return {
					g: e._dur || e._delay || e._sat && !e._sat.vars.immediateRender ? e.globalTime(0) : -1e400,
					t: e
				};
			}).sort(function(e, t) {
				return t.g - e.g || -1e400;
			}).forEach(function(t) {
				return t.t.revert(e);
			}), r = n.data.length; r--;) i = n.data[r], i instanceof _n ? i.data !== "nested" && (i.scrollTrigger && i.scrollTrigger.revert(), i.kill()) : !(i instanceof W) && i.revert && i.revert(e);
			n._r.forEach(function(t) {
				return t(e, n);
			}), n.isReverted = !0;
		})() : this.data.forEach(function(e) {
			return e.kill && e.kill();
		}), this.clear(), t) {
			for (var r = Gn.length; r--;) Gn[r].id === this.id && Gn.splice(r, 1);
			this._mqs && this._mqs.forEach(function(e) {
				return e.removeListener ? e.removeListener(Zn) : e.removeEventListener("change", Zn);
			}), this._mqs = null;
		}
	}, t.revert = function(e) {
		this.kill(e || {});
	}, e;
}(), $n = /*#__PURE__*/ function() {
	function e(e) {
		this.contexts = [], this.scope = e, _ && _.data.push(this);
	}
	var t = e.prototype;
	return t.add = function(e, t, n) {
		A(e) || (e = { matches: e });
		var r = new Qn(0, n || this.scope), i = r.conditions = {}, a, o, s;
		for (o in _ && !r.selector && (r.selector = _.selector), this.contexts.push(r), t = r.add("onMatch", t), r.queries = e, e) o === "all" ? s = 1 : (a = ce.matchMedia(e[o]), a && (Gn.indexOf(r) < 0 && Gn.push(r), (i[o] = a.matches) && (s = 1), a.addListener ? a.addListener(Zn) : a.addEventListener("change", Zn), (r._mqs ||= []).push(a)));
		return s && t(r, function(e) {
			return r.add(null, e);
		}), this;
	}, t.revert = function(e) {
		this.kill(e || {});
	}, t.kill = function(e) {
		this.contexts.forEach(function(t) {
			return t.kill(e, !0);
		});
	}, e;
}(), er = {
	registerPlugin: function() {
		[...arguments].forEach(function(e) {
			return Gt(e);
		});
	},
	timeline: function(e) {
		return new _n(e);
	},
	getTweensOf: function(e, t) {
		return L.getTweensOf(e, t);
	},
	getProperty: function(e, t, n, r) {
		E(e) && (e = B(e)[0]);
		var i = je(e || {}).get, a = n ? Be : ze;
		return n === "native" && (n = ""), e && (t ? a((Te[t] && Te[t].get || i)(e, t, n, r)) : function(t, n, r) {
			return a((Te[t] && Te[t].get || i)(e, t, n, r));
		});
	},
	quickSetter: function(e, t, n) {
		if (e = B(e), e.length > 1) {
			var r = e.map(function(e) {
				return ir.quickSetter(e, t, n);
			}), i = r.length;
			return function(e) {
				for (var t = i; t--;) r[t](e);
			};
		}
		e = e[0] || {};
		var a = Te[t], o = je(e), s = o.harness && (o.harness.aliases || {})[t] || t, c = a ? function(t) {
			var r = new a();
			Ut._pt = 0, r.init(e, n ? t + n : t, Ut, 0, [e]), r.render(1, r), Ut._pt && zn(1, Ut);
		} : o.set(e, s);
		return a ? c : function(t) {
			return c(e, s, n ? t + n : t, o, 1);
		};
	},
	quickTo: function(e, t, n) {
		var r, i = ir.to(e, Ve((r = {}, r[t] = "+=0.1", r.paused = !0, r.stagger = 0, r), n || {})), a = function(e, n, r) {
			return i.resetTo(t, e, n, r);
		};
		return a.tween = i, a;
	},
	isTweening: function(e) {
		return L.getTweensOf(e, !0).length > 0;
	},
	defaults: function(e) {
		return e && e.ease && (e.ease = un(e.ease, m.ease)), We(m, e || {});
	},
	config: function(e) {
		return We(p, e || {});
	},
	registerEffect: function(e) {
		var t = e.name, n = e.effect, r = e.plugins, i = e.defaults, a = e.extendTimeline;
		(r || "").split(",").forEach(function(e) {
			return e && !Te[e] && !de[e] && he(t + " effect requires " + e + " plugin.");
		}), Ee[t] = function(e, t, r) {
			return n(B(e), Ve(t || {}, i), r);
		}, a && (_n.prototype[t] = function(e, n, r) {
			return this.add(Ee[t](e, A(n) ? n : (r = n) && {}, this), r);
		});
	},
	registerEase: function(e, t) {
		U[e] = un(t);
	},
	parseEase: function(e, t) {
		return arguments.length ? un(e, t) : U;
	},
	getById: function(e) {
		return L.getById(e);
	},
	exportRoot: function(e, t) {
		e === void 0 && (e = {});
		var n = new _n(e), r, i;
		for (n.smoothChildTiming = j(e.smoothChildTiming), L.remove(n), n._dp = 0, n._time = n._tTime = L._time, r = L._first; r;) i = r._next, (t || !(!r._dur && r instanceof W && r.vars.onComplete === r._targets[0])) && st(n, r, r._start - r._delay), r = i;
		return st(L, n, 0), n;
	},
	context: function(e, t) {
		return e ? new Qn(e, t) : _;
	},
	matchMedia: function(e) {
		return new $n(e);
	},
	matchMediaRefresh: function() {
		return Gn.forEach(function(e) {
			var t = e.conditions, n, r;
			for (r in t) t[r] && (t[r] = !1, n = 1);
			n && e.revert();
		}) || Zn();
	},
	addEventListener: function(e, t) {
		var n = Kn[e] || (Kn[e] = []);
		~n.indexOf(t) || n.push(t);
	},
	removeEventListener: function(e, t) {
		var n = Kn[e], r = n && n.indexOf(t);
		r >= 0 && n.splice(r, 1);
	},
	utils: {
		wrap: It,
		wrapYoyo: Lt,
		distribute: Ot,
		random: jt,
		snap: At,
		normalize: Pt,
		getUnit: xt,
		clamp: St,
		splitColor: Jt,
		toArray: B,
		selector: Et,
		mapRange: zt,
		pipe: Mt,
		unitize: Nt,
		interpolate: Bt,
		shuffle: Dt
	},
	install: me,
	effects: Ee,
	ticker: tn,
	updateRoot: _n.updateRoot,
	plugins: Te,
	globalTimeline: L,
	core: {
		PropTween: Wn,
		globals: ge,
		Tween: W,
		Timeline: _n,
		Animation: gn,
		getCache: je,
		_removeLinkedListItem: Ye,
		reverting: function() {
			return g;
		},
		context: function(e) {
			return e && _ && (_.data.push(e), e._ctx = _), _;
		},
		suppressOverwrites: function(e) {
			return h = e;
		}
	}
};
Ne("to,from,fromTo,delayedCall,set,killTweensOf", function(e) {
	return er[e] = W[e];
}), tn.add(_n.updateRoot), Ut = er.to({}, { duration: 0 });
var tr = function(e, t) {
	for (var n = e._pt; n && n.p !== t && n.op !== t && n.fp !== t;) n = n._next;
	return n;
}, nr = function(e, t) {
	var n = e._targets, r, i, a;
	for (r in t) for (i = n.length; i--;) a = e._ptLookup[i][r], (a &&= a.d) && (a._pt && (a = tr(a, r)), a && a.modifier && a.modifier(t[r], e, n[i], r));
}, rr = function(e, t) {
	return {
		name: e,
		headless: 1,
		rawVars: 1,
		init: function(e, n, r) {
			r._onInit = function(e) {
				var r, i;
				if (E(n) && (r = {}, Ne(n, function(e) {
					return r[e] = 1;
				}), n = r), t) {
					for (i in r = {}, n) r[i] = t(n[i]);
					n = r;
				}
				nr(e, n);
			};
		}
	};
}, ir = er.registerPlugin({
	name: "attr",
	init: function(e, t, n, r, i) {
		var a, o, s;
		for (a in this.tween = n, t) s = e.getAttribute(a) || "", o = this.add(e, "setAttribute", (s || 0) + "", t[a], r, i, 0, 0, a), o.op = a, o.b = s, this._props.push(a);
	},
	render: function(e, t) {
		for (var n = t._pt; n;) g ? n.set(n.t, n.p, n.b, n) : n.r(e, n.d), n = n._next;
	}
}, {
	name: "endArray",
	headless: 1,
	init: function(e, t) {
		for (var n = t.length; n--;) this.add(e, n, e[n] || 0, t[n], 0, 0, 0, 0, 0, 1);
	}
}, rr("roundProps", kt), rr("modifiers"), rr("snap", At)) || er;
W.version = _n.version = ir.version = "3.15.1", pe = 1, M() && nn(), U.Power0, U.Power1, U.Power2, U.Power3, U.Power4, U.Linear, U.Quad, U.Cubic, U.Quart, U.Quint, U.Strong, U.Elastic, U.Back, U.SteppedEase, U.Bounce, U.Sine, U.Expo, U.Circ;
// node_modules/gsap/CSSPlugin.js
var ar, or, sr, cr, lr, ur, dr, fr = function() {
	return typeof window < "u";
}, pr = {}, mr = 180 / Math.PI, hr = Math.PI / 180, gr = Math.atan2, _r = 1e8, vr = /([A-Z])/g, yr = /(left|right|width|margin|padding|x)/i, br = /[\s,\(]\S/, xr = {
	autoAlpha: "opacity,visibility",
	scale: "scaleX,scaleY",
	alpha: "opacity"
}, Sr = function(e, t) {
	return t.set(t.t, t.p, Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u, t);
}, Cr = function(e, t) {
	return t.set(t.t, t.p, e === 1 ? t.e : Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u, t);
}, wr = function(e, t) {
	return t.set(t.t, t.p, e ? Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u : t.b, t);
}, Tr = function(e, t) {
	return t.set(t.t, t.p, e === 1 ? t.e : e ? Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u : t.b, t);
}, Er = function(e, t) {
	var n = t.s + t.c * e;
	t.set(t.t, t.p, ~~(n + (n < 0 ? -.5 : .5)) + t.u, t);
}, Dr = function(e, t) {
	return t.set(t.t, t.p, e ? t.e : t.b, t);
}, Or = function(e, t) {
	return t.set(t.t, t.p, e === 1 ? t.e : t.b, t);
}, kr = function(e, t, n) {
	return e.style[t] = n;
}, Ar = function(e, t, n) {
	return e.style.setProperty(t, n);
}, jr = function(e, t, n) {
	return e._gsap[t] = n;
}, Mr = function(e, t, n) {
	return e._gsap.scaleX = e._gsap.scaleY = n;
}, Nr = function(e, t, n, r, i) {
	var a = e._gsap;
	a.scaleX = a.scaleY = n, a.renderTransform(i, a);
}, Pr = function(e, t, n, r, i) {
	var a = e._gsap;
	a[t] = n, a.renderTransform(i, a);
}, G = "transform", Fr = G + "Origin", Ir = function e(t, n) {
	var r = this, i = this.target, a = i.style, o = i._gsap;
	if (t in pr && a) {
		if (this.tfm = this.tfm || {}, t !== "transform") t = xr[t] || t, ~t.indexOf(",") ? t.split(",").forEach(function(e) {
			return r.tfm[e] = ti(i, e);
		}) : this.tfm[t] = o.x ? o[t] : ti(i, t), t === Fr && (this.tfm.zOrigin = o.zOrigin);
		else return xr.transform.split(",").forEach(function(t) {
			return e.call(r, t, n);
		});
		if (this.props.indexOf(G) >= 0) return;
		o.svg && (this.svgo = i.getAttribute("data-svg-origin"), this.props.push(Fr, n, "")), t = G;
	}
	(a || n) && this.props.push(t, n, a[t]);
}, Lr = function(e) {
	e.translate && (e.removeProperty("translate"), e.removeProperty("scale"), e.removeProperty("rotate"));
}, Rr = function() {
	for (var e = this.props, t = this.target, n = t.style, r = t._gsap, i = 0, a; i < e.length; i += 3) e[i + 1] ? e[i + 1] === 2 ? t[e[i]](e[i + 2]) : t[e[i]] = e[i + 2] : e[i + 2] ? n[e[i]] = e[i + 2] : n.removeProperty(e[i].substr(0, 2) === "--" ? e[i] : e[i].replace(vr, "-$1").toLowerCase());
	if (this.tfm) {
		for (a in this.tfm) r[a] = this.tfm[a];
		r.svg && (r.renderTransform(), t.setAttribute("data-svg-origin", this.svgo || "")), i = dr(), i && i.isStart || n[G] || (Lr(n), r.zOrigin && n[Fr] && (n[Fr] += " " + r.zOrigin + "px", r.zOrigin = 0, r.renderTransform()), r.uncache = 1);
	}
}, zr = function(e, t) {
	var n = {
		target: e,
		props: [],
		revert: Rr,
		save: Ir
	};
	return e._gsap || ir.core.getCache(e), t && e.style && e.nodeType && t.split(",").forEach(function(e) {
		return n.save(e);
	}), n;
}, Br, Vr = function(e, t) {
	var n = or.createElementNS ? or.createElementNS((t || "http://www.w3.org/1999/xhtml").replace(/^https/, "http"), e) : or.createElement(e);
	return n && n.style ? n : or.createElement(e);
}, Hr = function e(t, n, r) {
	var i = getComputedStyle(t);
	return i[n] || i.getPropertyValue(n.replace(vr, "-$1").toLowerCase()) || i.getPropertyValue(n) || !r && e(t, Wr(n) || n, 1) || "";
}, Ur = "O,Moz,ms,Ms,Webkit".split(","), Wr = function(e, t, n) {
	var r = (t || lr).style, i = 5;
	if (e in r && !n) return e;
	for (e = e.charAt(0).toUpperCase() + e.substr(1); i-- && !(Ur[i] + e in r););
	return i < 0 ? null : (i === 3 ? "ms" : i >= 0 ? Ur[i] : "") + e;
}, Gr = function() {
	fr() && window.document && (ar = window, or = ar.document, sr = or.documentElement, lr = Vr("div") || { style: {} }, Vr("div"), G = Wr(G), Fr = G + "Origin", lr.style.cssText = "border-width:0;line-height:0;position:absolute;padding:0", Br = !!Wr("perspective"), dr = ir.core.reverting, cr = 1);
}, Kr = function(e) {
	var t = e.ownerSVGElement, n = Vr("svg", t && t.getAttribute("xmlns") || "http://www.w3.org/2000/svg"), r = e.cloneNode(!0), i;
	r.style.display = "block", n.appendChild(r), sr.appendChild(n);
	try {
		i = r.getBBox();
	} catch {}
	return n.removeChild(r), sr.removeChild(n), i;
}, qr = function(e, t) {
	for (var n = t.length; n--;) if (e.hasAttribute(t[n])) return e.getAttribute(t[n]);
}, Jr = function(e) {
	var t, n;
	try {
		t = e.getBBox();
	} catch {
		t = Kr(e), n = 1;
	}
	return t && (t.width || t.height) || n || (t = Kr(e)), t && !t.width && !t.x && !t.y ? {
		x: +qr(e, [
			"x",
			"cx",
			"x1"
		]) || 0,
		y: +qr(e, [
			"y",
			"cy",
			"y1"
		]) || 0,
		width: 0,
		height: 0
	} : t;
}, Yr = function(e) {
	return !(!e.getCTM || e.parentNode && !e.ownerSVGElement || !Jr(e));
}, Xr = function(e, t) {
	if (t) {
		var n = e.style, r;
		t in pr && t !== Fr && (t = G), n.removeProperty ? (r = t.substr(0, 2), (r === "ms" || t.substr(0, 6) === "webkit") && (t = "-" + t), n.removeProperty(r === "--" ? t : t.replace(vr, "-$1").toLowerCase())) : n.removeAttribute(t);
	}
}, Zr = function(e, t, n, r, i, a) {
	var o = new Wn(e._pt, t, n, 0, 1, a ? Or : Dr);
	return e._pt = o, o.b = r, o.e = i, e._props.push(n), o;
}, Qr = {
	deg: 1,
	rad: 1,
	turn: 1
}, $r = {
	grid: 1,
	flex: 1
}, ei = function e(t, n, r, i) {
	var a = parseFloat(r) || 0, o = (r + "").trim().substr((a + "").length) || "px", s = lr.style, c = yr.test(n), l = t.tagName.toLowerCase() === "svg", u = (l ? "client" : "offset") + (c ? "Width" : "Height"), d = 100, f = i === "px", p = i === "%", m, h, g, _;
	if (i === o || !a || Qr[i] || Qr[o]) return a;
	if (o !== "px" && !f && (a = e(t, n, r, "px")), _ = t.getCTM && Yr(t), (p || o === "%") && (pr[n] || ~n.indexOf("adius"))) return m = _ ? t.getBBox()[c ? "width" : "height"] : t[u], R(p ? a / m * d : a / 100 * m);
	if (s[c ? "width" : "height"] = d + (f ? o : i), h = i !== "rem" && ~n.indexOf("adius") || i === "em" && t.appendChild && !l ? t : t.parentNode, _ && (h = (t.ownerSVGElement || {}).parentNode), h && h !== or && h.appendChild || (h = or.body), g = h._gsap, g && p && g.width && c && g.time === tn.time && !g.uncache) return R(a / g.width * d);
	if (p && (n === "height" || n === "width")) {
		var v = t.style[n];
		t.style[n] = d + i, m = t[u], v ? t.style[n] = v : Xr(t, n);
	} else (p || o === "%") && !$r[Hr(h, "display")] && (s.position = Hr(t, "position")), h === t && (s.position = "static"), h.appendChild(lr), m = lr[u], h.removeChild(lr), s.position = "absolute";
	return c && p && (g = je(h), g.time = tn.time, g.width = h[u]), R(f ? m * a / d : m && a ? d / m * a : 0);
}, ti = function(e, t, n, r) {
	var i;
	return cr || Gr(), t in xr && t !== "transform" && (t = xr[t], ~t.indexOf(",") && (t = t.split(",")[0])), pr[t] && t !== "transform" ? (i = fi(e, r), i = t === "transformOrigin" ? i.svg ? i.origin : pi(Hr(e, Fr)) + " " + i.zOrigin + "px" : i[t]) : (i = e.style[t], (!i || i === "auto" || r || ~(i + "").indexOf("calc(")) && (i = ai[t] && ai[t](e, t, n) || Hr(e, t) || Me(e, t) || +(t === "opacity"))), n && !~(i + "").trim().indexOf(" ") ? ei(e, t, i, n) + n : i;
}, ni = function(e, t, n, r) {
	if (!n || n === "none") {
		var i = Wr(t, e, 1), a = i && Hr(e, i, 1);
		a && a !== n ? (t = i, n = a) : t === "borderColor" && (n = Hr(e, "borderTopColor"));
	}
	var o = new Wn(this._pt, e.style, t, 0, 1, Rn), s = 0, c = 0, l, u, d, f, m, h, g, _, v, y, b, x;
	if (o.b = n, o.e = r, n += "", r += "", r.substring(0, 6) === "var(--" && (r = Hr(e, r.substring(4, r.indexOf(")")))), r === "auto" && (h = e.style[t], e.style[t] = r, r = Hr(e, t) || r, h ? e.style[t] = h : Xr(e, t)), l = [n, r], $t(l), n = l[0], r = l[1], d = n.match(re) || [], x = r.match(re) || [], x.length) {
		for (; u = re.exec(r);) g = u[0], v = r.substring(s, u.index), m ? m = (m + 1) % 5 : (v.substr(-5) === "rgba(" || v.substr(-5) === "hsla(") && (m = 1), g !== (h = d[c++] || "") && (f = parseFloat(h) || 0, b = h.substr((f + "").length), g.charAt(1) === "=" && (g = Pe(f, g) + b), _ = parseFloat(g), y = g.substr((_ + "").length), s = re.lastIndex - y.length, y || (y = y || p.units[t] || b, s === r.length && (r += y, o.e += y)), b !== y && (f = ei(e, t, h, y) || 0), o._pt = {
			_next: o._pt,
			p: v || c === 1 ? v : ",",
			s: f,
			c: _ - f,
			m: m && m < 4 || t === "zIndex" ? Math.round : 0
		});
		o.c = s < r.length ? r.substring(s, r.length) : "";
	} else o.r = t === "display" && r === "none" ? Or : Dr;
	return ae.test(r) && (o.e = 0), this._pt = o, o;
}, K = {
	top: "0%",
	bottom: "100%",
	left: "0%",
	right: "100%",
	center: "50%"
}, ri = function(e) {
	var t = e.split(" "), n = t[0], r = t[1] || "50%";
	return (n === "top" || n === "bottom" || r === "left" || r === "right") && (e = n, n = r, r = e), t[0] = K[n] || n, t[1] = K[r] || r, t.join(" ");
}, ii = function(e, t) {
	if (t.tween && t.tween._time === t.tween._dur) {
		var n = t.t, r = n.style, i = t.u, a = n._gsap, o, s, c;
		if (i === "all" || i === !0) r.cssText = "", s = 1;
		else for (i = i.split(","), c = i.length; --c > -1;) o = i[c], pr[o] && (s = 1, o = o === "transformOrigin" ? Fr : G), Xr(n, o);
		s && (Xr(n, G), a && (a.svg && n.removeAttribute("transform"), r.scale = r.rotate = r.translate = "none", fi(n, 1), a.uncache = 1, Lr(r)));
	}
}, ai = { clearProps: function(e, t, n, r, i) {
	if (i.data !== "isFromStart") {
		var a = e._pt = new Wn(e._pt, t, n, 0, 0, ii);
		return a.u = r, a.pr = -10, a.tween = i, e._props.push(n), 1;
	}
} }, oi = [
	1,
	0,
	0,
	1,
	0,
	0
], si = {}, ci = function(e) {
	return e === "matrix(1, 0, 0, 1, 0, 0)" || e === "none" || !e;
}, li = function(e) {
	var t = Hr(e, G);
	return ci(t) ? oi : t.substr(7).match(I).map(R);
}, ui = function(e, t) {
	var n = e._gsap || je(e), r = e.style, i = li(e), a, o, s, c;
	return n.svg && e.getAttribute("transform") ? (s = e.transform.baseVal.consolidate().matrix, i = [
		s.a,
		s.b,
		s.c,
		s.d,
		s.e,
		s.f
	], i.join(",") === "1,0,0,1,0,0" ? oi : i) : (i === oi && !e.offsetParent && e !== sr && !n.svg && (s = r.display, r.display = "block", a = e.parentNode, a && (e.offsetParent || e.getBoundingClientRect().width) || (c = 1, o = e.nextElementSibling, sr.appendChild(e)), i = li(e), s ? r.display = s : Xr(e, "display"), c && (o ? a.insertBefore(e, o) : a ? a.appendChild(e) : sr.removeChild(e))), t && i.length > 6 ? [
		i[0],
		i[1],
		i[4],
		i[5],
		i[12],
		i[13]
	] : i);
}, di = function(e, t, n, r, i, a) {
	var o = e._gsap, s = i || ui(e, !0), c = o.xOrigin || 0, l = o.yOrigin || 0, u = o.xOffset || 0, d = o.yOffset || 0, f = s[0], p = s[1], m = s[2], h = s[3], g = s[4], _ = s[5], v = t.split(" "), y = parseFloat(v[0]) || 0, b = parseFloat(v[1]) || 0, x, S, C, w;
	n ? s !== oi && (S = f * h - p * m) && (C = h / S * y + b * (-m / S) + (m * _ - h * g) / S, w = y * (-p / S) + f / S * b - (f * _ - p * g) / S, y = C, b = w) : (x = Jr(e), y = x.x + (~v[0].indexOf("%") ? y / 100 * x.width : y), b = x.y + (~(v[1] || v[0]).indexOf("%") ? b / 100 * x.height : b)), r || r !== !1 && o.smooth ? (g = y - c, _ = b - l, o.xOffset = u + (g * f + _ * m) - g, o.yOffset = d + (g * p + _ * h) - _) : o.xOffset = o.yOffset = 0, o.xOrigin = y, o.yOrigin = b, o.smooth = !!r, o.origin = t, o.originIsAbsolute = !!n, e.style[Fr] = "0px 0px", a && (Zr(a, o, "xOrigin", c, y), Zr(a, o, "yOrigin", l, b), Zr(a, o, "xOffset", u, o.xOffset), Zr(a, o, "yOffset", d, o.yOffset)), e.setAttribute("data-svg-origin", y + " " + b);
}, fi = function(e, t) {
	var n = e._gsap || new hn(e);
	if ("x" in n && !t && !n.uncache) return n;
	var r = e.style, i = n.scaleX < 0, a = "px", o = "deg", s = getComputedStyle(e), c = Hr(e, Fr) || "0", l = u = d = h = g = _ = v = y = b = 0, u, d, f = m = 1, m, h, g, _, v, y, b, x, S, C, w, T, E, D, O, k, A, j, M, N, P, F, ee, te, ne, I, re, ie;
	return n.svg = !!(e.getCTM && Yr(e)), s.translate && ((s.translate !== "none" || s.scale !== "none" || s.rotate !== "none") && (r[G] = (s.translate === "none" ? "" : "translate3d(" + (s.translate + " 0 0").split(" ").slice(0, 3).join(", ") + ") ") + (s.rotate === "none" ? "" : "rotate(" + s.rotate + ") ") + (s.scale === "none" ? "" : "scale(" + s.scale.split(" ").join(",") + ") ") + (s[G] === "none" ? "" : s[G])), r.scale = r.rotate = r.translate = "none"), C = ui(e, n.svg), n.svg && (n.uncache ? (P = e.getBBox(), c = n.xOrigin - P.x + "px " + (n.yOrigin - P.y) + "px", N = "") : N = !t && e.getAttribute("data-svg-origin"), di(e, N || c, !!N || n.originIsAbsolute, n.smooth !== !1, C)), x = n.xOrigin || 0, S = n.yOrigin || 0, C !== oi && (D = C[0], O = C[1], k = C[2], A = C[3], l = j = C[4], u = M = C[5], C.length === 6 ? (f = Math.sqrt(D * D + O * O), m = Math.sqrt(A * A + k * k), h = D || O ? gr(O, D) * mr : 0, v = k || A ? gr(k, A) * mr + h : 0, v && (m *= Math.abs(Math.cos(v * hr))), n.svg && (l -= x - (x * D + S * k), u -= S - (x * O + S * A))) : (ie = C[6], I = C[7], ee = C[8], te = C[9], ne = C[10], re = C[11], l = C[12], u = C[13], d = C[14], w = gr(ie, ne), g = w * mr, w && (T = Math.cos(-w), E = Math.sin(-w), N = j * T + ee * E, P = M * T + te * E, F = ie * T + ne * E, ee = j * -E + ee * T, te = M * -E + te * T, ne = ie * -E + ne * T, re = I * -E + re * T, j = N, M = P, ie = F), w = gr(-k, ne), _ = w * mr, w && (T = Math.cos(-w), E = Math.sin(-w), N = D * T - ee * E, P = O * T - te * E, F = k * T - ne * E, re = A * E + re * T, D = N, O = P, k = F), w = gr(O, D), h = w * mr, w && (T = Math.cos(w), E = Math.sin(w), N = D * T + O * E, P = j * T + M * E, O = O * T - D * E, M = M * T - j * E, D = N, j = P), g && Math.abs(g) + Math.abs(h) > 359.9 && (g = h = 0, _ = 180 - _), f = R(Math.sqrt(D * D + O * O + k * k)), m = R(Math.sqrt(M * M + ie * ie)), w = gr(j, M), v = Math.abs(w) > 2e-4 ? w * mr : 0, b = re ? 1 / (re < 0 ? -re : re) : 0), n.svg && (N = e.getAttribute("transform"), n.forceCSS = e.setAttribute("transform", "") || !ci(Hr(e, G)), N && e.setAttribute("transform", N))), Math.abs(v) > 90 && Math.abs(v) < 270 && (i ? (f *= -1, v += h <= 0 ? 180 : -180, h += h <= 0 ? 180 : -180) : (m *= -1, v += v <= 0 ? 180 : -180)), t ||= n.uncache, n.x = l - ((n.xPercent = l && (!t && n.xPercent || (Math.round(e.offsetWidth / 2) === Math.round(-l) ? -50 : 0))) ? e.offsetWidth * n.xPercent / 100 : 0) + a, n.y = u - ((n.yPercent = u && (!t && n.yPercent || (Math.round(e.offsetHeight / 2) === Math.round(-u) ? -50 : 0))) ? e.offsetHeight * n.yPercent / 100 : 0) + a, n.z = d + a, n.scaleX = R(f), n.scaleY = R(m), n.rotation = R(h) + o, n.rotationX = R(g) + o, n.rotationY = R(_) + o, n.skewX = v + o, n.skewY = y + o, n.transformPerspective = b + a, (n.zOrigin = parseFloat(c.split(" ")[2]) || !t && n.zOrigin || 0) && (r[Fr] = pi(c)), n.xOffset = n.yOffset = 0, n.force3D = p.force3D, n.renderTransform = n.svg ? bi : Br ? yi : hi, n.uncache = 0, n;
}, pi = function(e) {
	return (e = e.split(" "))[0] + " " + e[1];
}, mi = function(e, t, n) {
	var r = xt(t);
	return R(parseFloat(t) + parseFloat(ei(e, "x", n + "px", r))) + r;
}, hi = function(e, t) {
	t.z = "0px", t.rotationY = t.rotationX = "0deg", t.force3D = 0, yi(e, t);
}, gi = "0deg", _i = "0px", vi = ") ", yi = function(e, t) {
	var n = t || this, r = n.xPercent, i = n.yPercent, a = n.x, o = n.y, s = n.z, c = n.rotation, l = n.rotationY, u = n.rotationX, d = n.skewX, f = n.skewY, p = n.scaleX, m = n.scaleY, h = n.transformPerspective, g = n.force3D, _ = n.target, v = n.zOrigin, y = "", b = g === "auto" && e && e !== 1 || g === !0;
	if (v && (u !== gi || l !== gi)) {
		var x = parseFloat(l) * hr, S = Math.sin(x), C = Math.cos(x), w;
		x = parseFloat(u) * hr, w = Math.cos(x), a = mi(_, a, S * w * -v), o = mi(_, o, -Math.sin(x) * -v), s = mi(_, s, C * w * -v + v);
	}
	h !== _i && (y += "perspective(" + h + vi), (r || i) && (y += "translate(" + r + "%, " + i + "%) "), (b || a !== _i || o !== _i || s !== _i) && (y += s !== _i || b ? "translate3d(" + a + ", " + o + ", " + s + ") " : "translate(" + a + ", " + o + vi), c !== gi && (y += "rotate(" + c + vi), l !== gi && (y += "rotateY(" + l + vi), u !== gi && (y += "rotateX(" + u + vi), (d !== gi || f !== gi) && (y += "skew(" + d + ", " + f + vi), (p !== 1 || m !== 1) && (y += "scale(" + p + ", " + m + vi), _.style[G] = y || "translate(0, 0)";
}, bi = function(e, t) {
	var n = t || this, r = n.xPercent, i = n.yPercent, a = n.x, o = n.y, s = n.rotation, c = n.skewX, l = n.skewY, u = n.scaleX, d = n.scaleY, f = n.target, p = n.xOrigin, m = n.yOrigin, h = n.xOffset, g = n.yOffset, _ = n.forceCSS, v = parseFloat(a), y = parseFloat(o), b, x, S, C, w;
	s = parseFloat(s), c = parseFloat(c), l = parseFloat(l), l && (l = parseFloat(l), c += l, s += l), s || c ? (s *= hr, c *= hr, b = Math.cos(s) * u, x = Math.sin(s) * u, S = Math.sin(s - c) * -d, C = Math.cos(s - c) * d, c && (l *= hr, w = Math.tan(c - l), w = Math.sqrt(1 + w * w), S *= w, C *= w, l && (w = Math.tan(l), w = Math.sqrt(1 + w * w), b *= w, x *= w)), b = R(b), x = R(x), S = R(S), C = R(C)) : (b = u, C = d, x = S = 0), (v && !~(a + "").indexOf("px") || y && !~(o + "").indexOf("px")) && (v = ei(f, "x", a, "px"), y = ei(f, "y", o, "px")), (p || m || h || g) && (v = R(v + p - (p * b + m * S) + h), y = R(y + m - (p * x + m * C) + g)), (r || i) && (w = f.getBBox(), v = R(v + r / 100 * w.width), y = R(y + i / 100 * w.height)), w = "matrix(" + b + "," + x + "," + S + "," + C + "," + v + "," + y + ")", f.setAttribute("transform", w), _ && (f.style[G] = w);
}, xi = function(e, t, n, r, i) {
	var a = 360, o = E(i), s = parseFloat(i) * (o && ~i.indexOf("rad") ? mr : 1) - r, c = r + s + "deg", l, u;
	return o && (l = i.split("_")[1], l === "short" && (s %= a, s !== s % (a / 2) && (s += s < 0 ? a : -a)), l === "cw" && s < 0 ? s = (s + a * _r) % a - ~~(s / a) * a : l === "ccw" && s > 0 && (s = (s - a * _r) % a - ~~(s / a) * a)), e._pt = u = new Wn(e._pt, t, n, r, s, Cr), u.e = c, u.u = "deg", e._props.push(n), u;
}, Si = function(e, t) {
	for (var n in t) e[n] = t[n];
	return e;
}, Ci = function(e, t, n) {
	var r = Si({}, n._gsap), i = "perspective,force3D,transformOrigin,svgOrigin", a = n.style, o, s, c, l, u, d, f, p;
	for (s in r.svg ? (c = n.getAttribute("transform"), n.setAttribute("transform", ""), a[G] = t, o = fi(n, 1), Xr(n, G), n.setAttribute("transform", c)) : (c = getComputedStyle(n)[G], a[G] = t, o = fi(n, 1), a[G] = c), pr) c = r[s], l = o[s], c !== l && i.indexOf(s) < 0 && (f = xt(c), p = xt(l), u = f === p ? parseFloat(c) : ei(n, s, c, p), d = parseFloat(l), e._pt = new Wn(e._pt, o, s, u, d - u, Sr), e._pt.u = p || 0, e._props.push(s));
	Si(o, r);
};
Ne("padding,margin,Width,Radius", function(e, t) {
	var n = "Top", r = "Right", i = "Bottom", a = "Left", o = (t < 3 ? [
		n,
		r,
		i,
		a
	] : [
		n + a,
		n + r,
		i + r,
		i + a
	]).map(function(n) {
		return t < 2 ? e + n : "border" + n + e;
	});
	ai[t > 1 ? "border" + e : e] = function(e, t, n, r, i) {
		var a, s;
		if (arguments.length < 4) return a = o.map(function(t) {
			return ti(e, t, n);
		}), s = a.join(" "), s.split(a[0]).length === 5 ? a[0] : s;
		a = (r + "").split(" "), s = {}, o.forEach(function(e, t) {
			return s[e] = a[t] = a[t] || a[(t - 1) / 2 | 0];
		}), e.init(t, s, i);
	};
});
var wi = {
	name: "css",
	register: Gr,
	targetTest: function(e) {
		return e.style && e.nodeType;
	},
	init: function(e, t, n, r, i) {
		var a = this._props, o = e.style, s = n.vars.startAt, c, l, u, d, f, m, h, g, _, v, y, b, x, S, C, w, T;
		for (h in cr || Gr(), this.styles = this.styles || zr(e), w = this.styles.props, this.tween = n, t) if (h !== "autoRound" && (l = t[h], !(Te[h] && xn(h, t, n, r, e, i)))) {
			if (f = typeof l, m = ai[h], f === "function" && (l = l.call(n, r, e, i), f = typeof l), f === "string" && ~l.indexOf("random(") && (l = Rt(l)), m) m(this, e, h, l, n) && (C = 1);
			else if (h.substr(0, 2) === "--") c = (getComputedStyle(e).getPropertyValue(h) + "").trim(), l += "", Zt.lastIndex = 0, Zt.test(c) || (g = xt(c), _ = xt(l), _ ? g !== _ && (c = ei(e, h, c, _) + _) : g && (l += g)), this.add(o, "setProperty", c, l, r, i, 0, 0, h), a.push(h), w.push(h, 0, o[h]);
			else if (f !== "undefined") {
				if (s && h in s ? (c = typeof s[h] == "function" ? s[h].call(n, r, e, i) : s[h], E(c) && ~c.indexOf("random(") && (c = Rt(c)), xt(c + "") || c === "auto" || (c += p.units[h] || xt(ti(e, h)) || ""), (c + "").charAt(1) === "=" && (c = ti(e, h))) : c = ti(e, h), d = parseFloat(c), v = f === "string" && l.charAt(1) === "=" && l.substr(0, 2), v && (l = l.substr(2)), u = parseFloat(l), h in xr && (h === "autoAlpha" && (d === 1 && ti(e, "visibility") === "hidden" && u && (d = 0), w.push("visibility", 0, o.visibility), Zr(this, o, "visibility", d ? "inherit" : "hidden", u ? "inherit" : "hidden", !u)), h !== "scale" && h !== "transform" && (h = xr[h], ~h.indexOf(",") && (h = h.split(",")[0]))), y = h in pr, y) {
					if (this.styles.save(h), T = l, f === "string" && l.substring(0, 6) === "var(--") {
						if (l = Hr(e, l.substring(4, l.indexOf(")"))), l.substring(0, 5) === "calc(") {
							var D = e.style.perspective;
							e.style.perspective = l, l = Hr(e, "perspective"), D ? e.style.perspective = D : Xr(e, "perspective");
						}
						u = parseFloat(l);
					}
					if (b || (x = e._gsap, x.renderTransform && !t.parseTransform || fi(e, t.parseTransform), S = t.smoothOrigin !== !1 && x.smooth, b = this._pt = new Wn(this._pt, o, G, 0, 1, x.renderTransform, x, 0, -1), b.dep = 1), h === "scale") this._pt = new Wn(this._pt, x, "scaleY", x.scaleY, (v ? Pe(x.scaleY, v + u) : u) - x.scaleY || 0, Sr), this._pt.u = 0, a.push("scaleY", h), h += "X";
					else if (h === "transformOrigin") {
						w.push(Fr, 0, o[Fr]), l = ri(l), x.svg ? di(e, l, 0, S, 0, this) : (_ = parseFloat(l.split(" ")[2]) || 0, _ !== x.zOrigin && Zr(this, x, "zOrigin", x.zOrigin, _), Zr(this, o, h, pi(c), pi(l)));
						continue;
					} else if (h === "svgOrigin") {
						di(e, l, 1, S, 0, this);
						continue;
					} else if (h in si) {
						xi(this, x, h, d, v ? Pe(d, v + l) : l);
						continue;
					} else if (h === "smoothOrigin") {
						Zr(this, x, "smooth", x.smooth, l);
						continue;
					} else if (h === "force3D") {
						x[h] = l;
						continue;
					} else if (h === "transform") {
						Ci(this, l, e);
						continue;
					}
				} else h in o || (h = Wr(h) || h);
				if (y || (u || u === 0) && (d || d === 0) && !br.test(l) && h in o) g = (c + "").substr((d + "").length), u ||= 0, _ = xt(l) || (h in p.units ? p.units[h] : g), g !== _ && (d = ei(e, h, c, _)), this._pt = new Wn(this._pt, y ? x : o, h, d, (v ? Pe(d, v + u) : u) - d, !y && (_ === "px" || h === "zIndex") && t.autoRound !== !1 ? Er : Sr), this._pt.u = _ || 0, y && T !== l ? (this._pt.b = c, this._pt.e = T, this._pt.r = Tr) : g !== _ && _ !== "%" && (this._pt.b = c, this._pt.r = wr);
				else if (h in o) ni.call(this, e, h, c, v ? v + l : l);
				else if (h in e) this.add(e, h, c || e[h], v ? v + l : l, r, i);
				else if (h !== "parseTransform") continue;
				y || (h in o ? w.push(h, 0, o[h]) : typeof e[h] == "function" ? w.push(h, 2, e[h]()) : w.push(h, 1, c || e[h])), a.push(h);
			}
		}
		C && Un(this);
	},
	render: function(e, t) {
		if (t.tween._time || !dr()) for (var n = t._pt; n;) n.r(e, n.d), n = n._next;
		else t.styles.revert();
	},
	get: ti,
	aliases: xr,
	getSetter: function(e, t, n) {
		var r = xr[t];
		return r && r.indexOf(",") < 0 && (t = r), t in pr && t !== Fr && (e._gsap.x || ti(e, "x")) ? n && ur === n ? t === "scale" ? Mr : jr : (ur = n || {}) && (t === "scale" ? Nr : Pr) : e.style && !k(e.style[t]) ? kr : ~t.indexOf("-") ? Ar : Fn(e, t);
	},
	core: {
		_removeProperty: Xr,
		_getMatrix: ui
	}
};
ir.utils.checkPrefix = Wr, ir.core.getStyleSaver = zr, (function(e, t, n, r) {
	var i = Ne(e + "," + t + "," + n, function(e) {
		pr[e] = 1;
	});
	Ne(t, function(e) {
		p.units[e] = "deg", si[e] = 1;
	}), xr[i[13]] = e + "," + t, Ne(r, function(e) {
		var t = e.split(":");
		xr[t[1]] = i[t[0]];
	});
})("x,y,z,scale,scaleX,scaleY,xPercent,yPercent", "rotation,rotationX,rotationY,skewX,skewY", "transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective", "0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY"), Ne("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective", function(e) {
	p.units[e] = "px";
}), ir.registerPlugin(wi);
// node_modules/gsap/index.js
var Ti = ir.registerPlugin(wi) || ir;
Ti.core.Tween;
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var Ei = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function Di(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: Ei(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var Oi = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, ki = (e) => {
	let t = Oi(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, Ai = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, ji = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function Mi(e) {
	return e != null;
}
function Ni(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? ji.width, a = e.size ?? e.height ?? ji.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? Ai(...c) : Ai("lucide", ...s, ...c), u = t.strokeWidth ?? ji["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? ji.width) / Number(t.size ?? t.width ?? ji.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(ji).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && Mi(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && Mi(t.width) && { [r("width")]: t.width },
			..."height" in t && Mi(t.height) && { [r("height")]: t.height },
			[r("stroke-width")]: u,
			...l && { [r("class")]: l },
			[r("viewBox")]: `0 0 ${i} ${a}`,
			...t.hasA11yProp === !1 ? { [r("aria-hidden")]: "true" } : {},
			..."attributes" in t && t.attributes
		},
		e.node.map((e) => {
			let [n, i, a] = e, o = t.nonScalingStroke ? {
				[r("vector-effect")]: "non-scaling-stroke",
				...i
			} : i;
			return a ? [
				n,
				o,
				a
			] : [n, o];
		})
	];
}
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function Pi(e, t = {}) {
	return Ni(e, {
		...t,
		attributeNames: {
			...t.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var Fi = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, Ii = (0, c.createContext)({}), Li = () => (0, c.useContext)(Ii), Ri = (0, c.forwardRef)(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: l, iconNode: u = [], icon: d = {
	node: u,
	aliases: [],
	size: 24
}, ...f }, p) => {
	let { size: m = 24, strokeWidth: h = 2, absoluteStrokeWidth: g = !1, nonScalingStroke: _ = !1, color: v = "currentColor", className: y = "" } = Li() ?? {}, b = Fi(f), [x, S, C = []] = Pi(d, {
		color: e ?? v,
		width: n ?? t ?? m,
		height: r ?? t ?? m,
		strokeWidth: i ?? h,
		absoluteStrokeWidth: a ?? g,
		nonScalingStroke: o ?? _,
		className: Ai(y, s),
		hasA11yProp: b,
		attributes: f
	});
	return (0, c.createElement)(x, {
		ref: p,
		...S
	}, [...C.map(([e, t]) => (0, c.createElement)(e, t)), ...Array.isArray(l) ? l : [l]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function zi(e, t = [], n = []) {
	let r = typeof e == "string" ? Di(e, t, n) : e, i = (0, c.forwardRef)(({ className: e, ...t }, n) => (0, c.createElement)(Ri, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = ki(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/activity.mjs
var Bi = {
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
};
Bi.node;
var Vi = zi(Bi), q = {
	name: "anchor",
	size: 24,
	node: [
		["path", {
			d: "M12 6v16",
			key: "nqf5sj"
		}],
		["path", {
			d: "m19 13 2-1a9 9 0 0 1-18 0l2 1",
			key: "y7qv08"
		}],
		["path", {
			d: "M9 11h6",
			key: "1fldmi"
		}],
		["circle", {
			cx: "12",
			cy: "4",
			r: "2",
			key: "muu5ef"
		}]
	]
};
q.node;
var J = zi(q), Hi = {
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
};
Hi.node;
var Ui = zi(Hi), Wi = {
	name: "circle-check",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "m16 9-5.5 5.5L8 12",
		key: "xofnsj"
	}]],
	aliases: ["check-circle-2"]
};
Wi.node;
var Gi = zi(Wi), Ki = {
	name: "cpu",
	size: 24,
	node: [
		["path", {
			d: "M12 20v2",
			key: "1lh1kg"
		}],
		["path", {
			d: "M12 2v2",
			key: "tus03m"
		}],
		["path", {
			d: "M17 20v2",
			key: "1rnc9c"
		}],
		["path", {
			d: "M17 2v2",
			key: "11trls"
		}],
		["path", {
			d: "M2 12h2",
			key: "1t8f8n"
		}],
		["path", {
			d: "M2 17h2",
			key: "7oei6x"
		}],
		["path", {
			d: "M2 7h2",
			key: "asdhe0"
		}],
		["path", {
			d: "M20 12h2",
			key: "1q8mjw"
		}],
		["path", {
			d: "M20 17h2",
			key: "1fpfkl"
		}],
		["path", {
			d: "M20 7h2",
			key: "1o8tra"
		}],
		["path", {
			d: "M7 20v2",
			key: "4gnj0m"
		}],
		["path", {
			d: "M7 2v2",
			key: "1i4yhu"
		}],
		["rect", {
			x: "4",
			y: "4",
			width: "16",
			height: "16",
			rx: "2",
			key: "1vbyd7"
		}],
		["rect", {
			x: "8",
			y: "8",
			width: "8",
			height: "8",
			rx: "1",
			key: "z9xiuo"
		}]
	]
};
Ki.node;
var qi = zi(Ki), Ji = {
	name: "database",
	size: 24,
	node: [
		["ellipse", {
			cx: "12",
			cy: "5",
			rx: "9",
			ry: "3",
			key: "msslwz"
		}],
		["path", {
			d: "M3 5v14a9 3 0 0 0 18 0V5",
			key: "aqi0yr"
		}],
		["path", {
			d: "M3 12a9 3 0 0 0 18 0",
			key: "115u2b"
		}]
	]
};
Ji.node;
var Yi = zi(Ji), Xi = {
	name: "eye-off",
	size: 24,
	node: [
		["path", {
			d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
			key: "ct8e1f"
		}],
		["path", {
			d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
			key: "151rxh"
		}],
		["path", {
			d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
			key: "13bj9a"
		}],
		["path", {
			d: "m2 2 20 20",
			key: "1ooewy"
		}]
	]
};
Xi.node;
var Zi = zi(Xi), Qi = {
	name: "fingerprint-pattern",
	size: 24,
	node: [
		["path", {
			d: "M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4",
			key: "1nerag"
		}],
		["path", {
			d: "M14 13.12c0 2.38 0 6.38-1 8.88",
			key: "o46ks0"
		}],
		["path", {
			d: "M17.29 21.02c.12-.6.43-2.3.5-3.02",
			key: "ptglia"
		}],
		["path", {
			d: "M2 12a10 10 0 0 1 18-6",
			key: "ydlgp0"
		}],
		["path", {
			d: "M2 16h.01",
			key: "1gqxmh"
		}],
		["path", {
			d: "M21.8 16c.2-2 .131-5.354 0-6",
			key: "drycrb"
		}],
		["path", {
			d: "M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2",
			key: "1tidbn"
		}],
		["path", {
			d: "M8.65 22c.21-.66.45-1.32.57-2",
			key: "13wd9y"
		}],
		["path", {
			d: "M9 6.8a6 6 0 0 1 9 5.2v2",
			key: "1fr1j5"
		}]
	],
	aliases: ["fingerprint"]
};
Qi.node;
var $i = zi(Qi), ea = {
	name: "git-commit-horizontal",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "3",
			key: "1v7zrd"
		}],
		["line", {
			x1: "3",
			x2: "9",
			y1: "12",
			y2: "12",
			key: "1dyftd"
		}],
		["line", {
			x1: "15",
			x2: "21",
			y1: "12",
			y2: "12",
			key: "oup4p8"
		}]
	],
	aliases: ["git-commit"]
};
ea.node;
var ta = zi(ea), na = {
	name: "layers",
	size: 24,
	node: [
		["path", {
			d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
			key: "zw3jo"
		}],
		["path", {
			d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
			key: "1wduqc"
		}],
		["path", {
			d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
			key: "kqbvx6"
		}]
	],
	aliases: ["layers-3"]
};
na.node;
var ra = zi(na), ia = {
	name: "link-horizontal-off",
	size: 24,
	node: [
		["path", {
			d: "M9 17H7A5 5 0 0 1 7 7",
			key: "10o201"
		}],
		["path", {
			d: "M15 7h2a5 5 0 0 1 4 8",
			key: "1d3206"
		}],
		["line", {
			x1: "8",
			x2: "12",
			y1: "12",
			y2: "12",
			key: "rvw6j4"
		}],
		["line", {
			x1: "2",
			x2: "22",
			y1: "2",
			y2: "22",
			key: "a6p6uj"
		}]
	],
	aliases: ["link-2-off"]
};
ia.node;
var aa = zi(ia), oa = {
	name: "lock",
	size: 24,
	node: [["rect", {
		width: "18",
		height: "11",
		x: "3",
		y: "11",
		rx: "2",
		ry: "2",
		key: "1w4ew1"
	}], ["path", {
		d: "M7 11V7a5 5 0 0 1 10 0v4",
		key: "fwvmzm"
	}]]
};
oa.node;
var sa = zi(oa), ca = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
ca.node;
var la = zi(ca), ua = {
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
};
ua.node;
var da = zi(ua), fa = {
	name: "shield-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
			key: "oel41y"
		}],
		["path", {
			d: "M12 8v4",
			key: "1got3b"
		}],
		["path", {
			d: "M12 16h.01",
			key: "1drbdi"
		}]
	],
	aliases: ["shield-alert"]
};
fa.node;
var pa = zi(fa), ma = {
	name: "triangle-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
			key: "wmoenq"
		}],
		["path", {
			d: "M12 9v4",
			key: "juzpu7"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["alert-triangle", "triangle-alert"]
};
ma.node;
var ha = zi(ma), ga = /* @__PURE__ */ e(((e) => {
	var t = n(), r = Symbol.for("react.element"), i = Symbol.for("react.fragment"), a = Object.prototype.hasOwnProperty, o = t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, s = {
		key: !0,
		ref: !0,
		__self: !0,
		__source: !0
	};
	function c(e, t, n) {
		var i, c = {}, l = null, u = null;
		for (i in n !== void 0 && (l = "" + n), t.key !== void 0 && (l = "" + t.key), t.ref !== void 0 && (u = t.ref), t) a.call(t, i) && !s.hasOwnProperty(i) && (c[i] = t[i]);
		if (e && e.defaultProps) for (i in t = e.defaultProps, t) c[i] === void 0 && (c[i] = t[i]);
		return {
			$$typeof: r,
			type: e,
			key: l,
			ref: u,
			props: c,
			_owner: o.current
		};
	}
	e.Fragment = i, e.jsx = c, e.jsxs = c;
})), Y = (/* @__PURE__ */ e(((e, t) => {
	t.exports = ga();
})))(), _a = ({ payload: e }) => {
	let t = (0, c.useRef)(null), [n, r] = (0, c.useState)("chain"), i = typeof window < "u" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	(0, c.useEffect)(() => {
		let e = Ti.context(() => {
			i || (Ti.fromTo(".cp-arch-node", {
				y: 10,
				opacity: 0
			}, {
				y: 0,
				opacity: 1,
				duration: .4,
				stagger: .045,
				ease: "power2.out"
			}), Ti.to(".cp-arch-orb", {
				x: "100%",
				duration: 1.9,
				repeat: -1,
				ease: "none",
				stagger: .35
			}));
		}, t);
		return () => e.revert();
	}, [i]), (0, c.useEffect)(() => {
		let e = Ti.context(() => {
			i || Ti.fromTo(".cp-arch-inspector", {
				y: 6,
				opacity: .4
			}, {
				y: 0,
				opacity: 1,
				duration: .25,
				ease: "power2.out"
			});
		}, t);
		return () => e.revert();
	}, [n, i]);
	let a = [
		{
			id: "telemetry",
			track: "Integrity",
			title: "1. Model Telemetry",
			stat: `${e.entries} rows`,
			status: "ok",
			icon: /* @__PURE__ */ (0, Y.jsx)(qi, { size: 15 }),
			formula: "canonical_body = sort_keys({seq, ts, model_id, kind, payload_json})",
			explanation: "Deterministic JSON serialization removes whitespace and key-order ambiguity before hashing.",
			prod: "Production upgrade: sign telemetry payloads at model-runner egress via HSM/KMS key IDs."
		},
		{
			id: "chain",
			track: "Integrity",
			title: "2. SHA-256 Hash Chain",
			stat: e.historyOk ? `Head ${e.headShort}` : "Chain mismatch",
			status: e.historyOk ? "ok" : "danger",
			icon: /* @__PURE__ */ (0, Y.jsx)(ta, { size: 15 }),
			formula: "h_t = SHA256(h_{t-1} || '|' || canonical_body_t),  h_0 = '0'*64",
			explanation: "Each snapshot checksum commits to every preceding snapshot; editing one byte breaks downstream links.",
			prod: "Hardened: SQLite WAL + append-only triggers + sequence-gap & JSON corruption checks."
		},
		{
			id: "witness",
			track: "Integrity",
			title: "3. HMAC Witness",
			stat: e.witnessOk ? `Seq #${e.witnessSeq}` : "Rollback alert",
			status: e.witnessOk ? "ok" : "danger",
			icon: /* @__PURE__ */ (0, Y.jsx)(da, { size: 15 }),
			formula: "sig = HMAC-SHA256(K_witness, {epoch, last_seq, last_hash, root})",
			explanation: "Out-of-band signed high-water mark stored outside SQLite tables to catch unanchored tail deletions.",
			prod: "Production upgrade: replicate signed heads to WORM / S3 Object Lock or external TSA."
		},
		{
			id: "merkle",
			track: "Integrity",
			title: `4. Merkle Batch (K=${e.k})`,
			stat: `${e.anchors} sealed`,
			status: "ok",
			icon: /* @__PURE__ */ (0, Y.jsx)(ra, { size: 15 }),
			formula: "leaf = H(0x00 || h_i),  node = H(0x01 || L || R),  depth = ceil(log2 K)",
			explanation: "Domain-separated binary tree compresses K records into one 32-byte root with O(log K) inclusion proofs.",
			prod: "Compression active: reduces per-record verification payload logarithmically."
		},
		{
			id: "anchor",
			track: "Anchor",
			title: "5. OP_RETURN Receipt",
			stat: `${e.anchors} local`,
			status: "info",
			icon: /* @__PURE__ */ (0, Y.jsx)(J, { size: 15 }),
			formula: "script = 0x6a || 0x20 || merkle_root_32B   (Exposure = K * delta_t)",
			explanation: "Deterministic local simulation of a 34-byte Bitcoin OP_RETURN output plus RFC-3161 manifest export.",
			prod: "Prototype boundary: local simulator; submit exported 32-byte root to live Bitcoin / TSA."
		},
		{
			id: "detector",
			track: "Behaviour",
			title: "6. Anomaly Ensemble",
			stat: e.anomalyAlert ? "Flag raised" : `Limit ${e.threshold.toFixed(3)}`,
			status: e.anomalyAlert ? "warn" : "ok",
			icon: /* @__PURE__ */ (0, Y.jsx)(Vi, { size: 15 }),
			formula: "R_t = 0.5*(F_IF(s_t) + F_AE(s_t)) > q_POT(p),  S_t = max(0, S_{t-1} + z_t - 0.5)",
			explanation: "Combines Isolation Forest, MLP autoencoder, PELT regime splits, Page CUSUM, and POT/GPD tail calibration.",
			prod: "Per-model breakdown prevents opposing drifts from canceling in cross-model averages."
		},
		{
			id: "attest",
			track: "Evidence",
			title: "7. Winnowing + Commit",
			stat: "SHA256 + Sim ZK",
			status: "info",
			icon: /* @__PURE__ */ (0, Y.jsx)($i, { size: 15 }),
			formula: "C = SHA256('v2' || salt_256b || payload),  J(A,B) = |A ∩ B| / |A ∪ B|",
			explanation: "Rolling 5-gram winnowing fingerprints paired with salted commitments and Groth16-shaped structure checks.",
			prod: "Prototype boundary: educational simulator; production requires real Pedersen + audited ZK circuits."
		}
	], o = a.find((e) => e.id === n) ?? a[1];
	return /* @__PURE__ */ (0, Y.jsx)("div", {
		ref: t,
		className: "cp-root",
		children: /* @__PURE__ */ (0, Y.jsxs)("section", {
			className: "cp-card",
			"aria-label": "Interactive data and verification architecture",
			children: [
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-header-row",
					children: [/* @__PURE__ */ (0, Y.jsx)("div", {
						className: "cp-title-group",
						children: /* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("h3", {
							className: "cp-title",
							children: "Interactive data & verification flow"
						}), /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "cp-subtitle",
							children: "Click any architectural stage to inspect its live state, mathematical formula, and deployment status."
						})] })
					}), /* @__PURE__ */ (0, Y.jsxs)("span", {
						className: "cp-pill cp-pill-info",
						children: [o.track.toUpperCase(), " LAYER"]
					})]
				}),
				/* @__PURE__ */ (0, Y.jsx)("div", {
					className: "cp-arch-grid",
					children: a.map((e) => /* @__PURE__ */ (0, Y.jsxs)("button", {
						type: "button",
						className: "cp-arch-node",
						"data-selected": e.id === o.id,
						"data-status": e.status,
						onClick: () => r(e.id),
						"aria-label": `Inspect ${e.title}`,
						children: [
							/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "cp-arch-top",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "cp-node-icon",
									children: e.icon
								}), /* @__PURE__ */ (0, Y.jsx)("span", {
									className: "cp-arch-stat cp-mono",
									children: e.stat
								})]
							}),
							/* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-arch-title",
								children: e.title
							}),
							/* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-arch-flow-line",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, Y.jsx)("span", { className: "cp-arch-orb" })
							})
						]
					}, e.id))
				}),
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-arch-inspector",
					"aria-live": "polite",
					children: [
						/* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "cp-arch-inspector-head",
							children: [/* @__PURE__ */ (0, Y.jsx)("strong", { children: o.title }), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "cp-pill cp-pill-ok",
								children: o.stat
							})]
						}),
						/* @__PURE__ */ (0, Y.jsx)("div", {
							className: "cp-arch-formula cp-mono",
							children: o.formula
						}),
						/* @__PURE__ */ (0, Y.jsx)("p", {
							className: "cp-arch-desc",
							children: o.explanation
						}),
						/* @__PURE__ */ (0, Y.jsx)("p", {
							className: "cp-arch-prod",
							children: o.prod
						})
					]
				})
			]
		})
	});
}, va = (e, t = 12) => e ? e.length <= t ? e : `${e.slice(0, t)}…` : "—", X = ({ payload: e, onSelectSeq: t }) => {
	let n = (0, c.useRef)(null), [r, i] = (0, c.useState)("idle"), a = typeof window < "u" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	(0, c.useEffect)(() => {
		i("idle");
		let e = Ti.context(() => {
			a || (Ti.fromTo(".cp-chain-item", {
				opacity: 0,
				x: -12
			}, {
				opacity: 1,
				x: 0,
				duration: .36,
				stagger: .05,
				ease: "power2.out"
			}), Ti.fromTo(".cp-merkle-node", {
				opacity: 0,
				y: 10
			}, {
				opacity: 1,
				y: 0,
				duration: .36,
				stagger: .06,
				ease: "power2.out"
			}));
		}, n);
		return () => e.revert();
	}, [
		e.selectedSeq,
		e.anchored,
		a
	]);
	let o = (0, c.useCallback)(() => {
		i("running");
		let e = n.current?.querySelectorAll(".cp-merkle-node");
		e && !a ? Ti.timeline({ onComplete: () => i("done") }).fromTo(e, {
			scale: .97,
			opacity: .55
		}, {
			scale: 1.02,
			opacity: 1,
			duration: .22,
			stagger: .14,
			ease: "power2.out"
		}).to(e, {
			scale: 1,
			duration: .18
		}) : i("done");
	}, [a]), s = r === "done" || e.intact === !1;
	return /* @__PURE__ */ (0, Y.jsx)("div", {
		ref: n,
		className: "cp-root",
		children: /* @__PURE__ */ (0, Y.jsxs)("section", {
			className: "cp-card",
			"aria-label": "Hash chain and Merkle proof explorer",
			children: [
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-header-row",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cp-title-group",
						children: [/* @__PURE__ */ (0, Y.jsx)("span", {
							className: `cp-pill ${e.intact ? "cp-pill-ok" : "cp-pill-danger"}`,
							children: e.intact ? /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
								/* @__PURE__ */ (0, Y.jsx)(da, { size: 13 }),
								" SEQ #",
								e.selectedSeq,
								" INTACT"
							] }) : /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
								/* @__PURE__ */ (0, Y.jsx)(pa, { size: 13 }),
								" SEQ #",
								e.selectedSeq,
								" BROKEN"
							] })
						}), /* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("h3", {
							className: "cp-title",
							children: "Interactive hash-chain & Merkle inclusion explorer"
						}), /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "cp-subtitle",
							children: e.detail
						})] })]
					}), /* @__PURE__ */ (0, Y.jsx)("div", {
						className: "cp-actions",
						children: e.anchored && /* @__PURE__ */ (0, Y.jsxs)("button", {
							type: "button",
							className: "cp-btn cp-btn-primary",
							onClick: o,
							"aria-label": "Animate Merkle proof verification",
							children: [/* @__PURE__ */ (0, Y.jsx)(la, { size: 13 }), r === "running" ? "Tracing path..." : "Animate proof path"]
						})
					})]
				}),
				/* @__PURE__ */ (0, Y.jsx)("div", {
					className: "cp-chain-ribbon",
					role: "list",
					"aria-label": "Adjacent hash chain records",
					children: e.neighborhood.map((n, r) => {
						let i = !n.binding_ok || !n.link_ok;
						return /* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "cp-chain-item",
							role: "listitem",
							children: [/* @__PURE__ */ (0, Y.jsxs)("button", {
								type: "button",
								className: "cp-block",
								"data-selected": n.selected,
								"data-broken": i,
								onClick: () => t(n.seq),
								"aria-label": `Select record ${n.seq}, model ${n.model_id}`,
								children: [
									/* @__PURE__ */ (0, Y.jsxs)("div", {
										className: "cp-block-seq",
										children: [/* @__PURE__ */ (0, Y.jsxs)("span", { children: ["SEQ #", n.seq] }), i ? /* @__PURE__ */ (0, Y.jsx)(pa, {
											size: 13,
											color: "var(--st-red-color, #dc2626)"
										}) : /* @__PURE__ */ (0, Y.jsx)(Gi, {
											size: 13,
											color: "var(--st-green-color, #16a34a)"
										})]
									}),
									/* @__PURE__ */ (0, Y.jsx)("div", {
										className: "cp-block-model",
										children: n.model_id
									}),
									/* @__PURE__ */ (0, Y.jsxs)("div", {
										className: "cp-block-hash",
										children: ["prev: ", va(n.prev_hash, 10)]
									}),
									/* @__PURE__ */ (0, Y.jsxs)("div", {
										className: "cp-block-hash",
										children: ["hash: ", va(n.entry_hash, 10)]
									})
								]
							}), r < e.neighborhood.length - 1 && /* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-link-arrow",
								"data-broken": !e.neighborhood[r + 1]?.link_ok,
								title: e.neighborhood[r + 1]?.link_ok ? "Linked checksum matches" : "Broken link mismatch",
								children: e.neighborhood[r + 1]?.link_ok ? /* @__PURE__ */ (0, Y.jsx)(Ui, { size: 16 }) : /* @__PURE__ */ (0, Y.jsx)(aa, { size: 16 })
							})]
						}, n.seq);
					})
				}),
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-merkle-flow",
					"aria-label": "Merkle inclusion verification path",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cp-merkle-node",
						"data-verified": s ? String(e.bindingOk) : void 0,
						children: [/* @__PURE__ */ (0, Y.jsx)("div", {
							className: "cp-merkle-tag",
							children: "Leaf 0x00 || entry_hash"
						}), /* @__PURE__ */ (0, Y.jsx)("div", {
							className: "cp-merkle-val",
							children: va(e.leafHash, 24)
						})]
					}), e.anchored ? /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
						e.proofSteps.map((t, n) => /* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "cp-merkle-node",
							"data-verified": s ? String(!!e.inclusionOk) : void 0,
							children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "cp-merkle-tag",
								children: [
									"Step ",
									n + 1,
									" · combine ",
									t.side,
									" sibling"
								]
							}), /* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-merkle-val",
								children: va(t.sibling, 24)
							})]
						}, `${t.side}-${n}`)),
						/* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "cp-merkle-node",
							"data-verified": s ? String(!!e.inclusionOk) : void 0,
							children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "cp-merkle-tag",
								children: [
									"Batch #",
									e.batchId,
									" Root"
								]
							}), /* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-merkle-val",
								children: va(e.merkleRoot, 24)
							})]
						}),
						e.opReturnScript && /* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "cp-merkle-node",
							"data-verified": s ? String(!!e.inclusionOk) : void 0,
							children: [/* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-merkle-tag",
								children: "Simulated OP_RETURN 6a20"
							}), /* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-merkle-val",
								children: va(e.opReturnScript, 26)
							})]
						})
					] }) : /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cp-merkle-node",
						children: [/* @__PURE__ */ (0, Y.jsx)("div", {
							className: "cp-merkle-tag",
							children: "Open exposure window"
						}), /* @__PURE__ */ (0, Y.jsx)("div", {
							className: "cp-merkle-val",
							children: "Awaiting K-group seal before a Merkle root & OP_RETURN receipt are created."
						})]
					})]
				})
			]
		})
	});
}, ya = ({ payload: e }) => {
	let t = (0, c.useRef)(null), n = typeof window < "u" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	return (0, c.useEffect)(() => {
		let e = Ti.context(() => {
			n || Ti.fromTo(".cp-gram-chip", {
				scale: .9,
				opacity: 0
			}, {
				scale: 1,
				opacity: 1,
				duration: .3,
				stagger: .025,
				ease: "back.out(1.4)"
			});
		}, t);
		return () => e.revert();
	}, [e.seq, n]), /* @__PURE__ */ (0, Y.jsx)("div", {
		ref: t,
		className: "cp-root",
		children: /* @__PURE__ */ (0, Y.jsxs)("section", {
			className: "cp-card",
			"aria-label": "Winnowing fingerprint and privacy boundary",
			children: [
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-header-row",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cp-title-group",
						children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
							className: `cp-pill ${e.ok ? "cp-pill-ok" : "cp-pill-danger"}`,
							children: [
								/* @__PURE__ */ (0, Y.jsx)($i, { size: 13 }),
								"Jaccard ",
								(e.jaccard * 100).toFixed(0),
								"%"
							]
						}), /* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("h3", {
							className: "cp-title",
							children: [
								"Winnowing k-gram spectrum & simulated privacy boundary (Seq #",
								e.seq,
								")"
							]
						}), /* @__PURE__ */ (0, Y.jsxs)("p", {
							className: "cp-subtitle",
							children: ["Salted commitment: ", /* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "cp-mono",
								children: [e.commitment.slice(0, 24), "…"]
							})]
						})] })]
					}), /* @__PURE__ */ (0, Y.jsx)("span", {
						className: "cp-pill cp-pill-info",
						children: "GROTH16 SIMULATOR · NOT REAL ZK"
					})]
				}),
				/* @__PURE__ */ (0, Y.jsx)("div", {
					className: "cp-spectrum",
					"aria-label": "Selected k-gram rolling hashes",
					children: e.fingerprints.slice(0, 20).map((e, t) => /* @__PURE__ */ (0, Y.jsxs)("span", {
						className: "cp-gram-chip",
						title: `Byte position ${e.pos}, k=${e.k}`,
						children: [
							"@",
							e.pos,
							": ",
							/* @__PURE__ */ (0, Y.jsx)("strong", { children: e.hash })
						]
					}, `${e.hash}-${e.pos}-${t}`))
				}),
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-privacy-split",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cp-privacy-box",
						children: [/* @__PURE__ */ (0, Y.jsxs)("h4", { children: [/* @__PURE__ */ (0, Y.jsx)(Zi, {
							size: 14,
							color: "var(--st-primary-color, #0f766e)"
						}), "Excluded from public proof object"] }), /* @__PURE__ */ (0, Y.jsx)("ul", { children: e.hidden.map((e) => /* @__PURE__ */ (0, Y.jsx)("li", { children: e }, e)) })]
					}), /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cp-privacy-box",
						children: [/* @__PURE__ */ (0, Y.jsxs)("h4", { children: [/* @__PURE__ */ (0, Y.jsx)(da, {
							size: 14,
							color: "var(--st-green-color, #16a34a)"
						}), "Publicly attested commitments"] }), /* @__PURE__ */ (0, Y.jsx)("ul", { children: e.attested.map((e) => /* @__PURE__ */ (0, Y.jsx)("li", { children: e }, e)) })]
					})]
				}),
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-footer-bar",
					children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 6
						},
						children: [/* @__PURE__ */ (0, Y.jsx)(sa, { size: 12 }), " Demo reminder: local SQLite still stores opening salts alongside raw payloads."]
					}), /* @__PURE__ */ (0, Y.jsxs)("span", {
						className: "cp-mono",
						children: [e.fingerprints.length, " fingerprints total"]
					})]
				})
			]
		})
	});
}, ba = ({ payload: e, onTriggerAction: t }) => {
	let n = (0, c.useRef)(null), r = (0, c.useRef)(null), [i, a] = (0, c.useState)(!1), o = typeof window < "u" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	(0, c.useEffect)(() => {
		let e = Ti.context(() => {
			o || (Ti.fromTo(".cp-stage-node", {
				y: 14,
				opacity: 0
			}, {
				y: 0,
				opacity: 1,
				duration: .48,
				stagger: .06,
				ease: "power3.out",
				clearProps: "transform"
			}), r.current && Ti.fromTo(r.current, { xPercent: -100 }, {
				xPercent: 520,
				duration: 2.4,
				repeat: -1,
				ease: "sine.inOut"
			}));
		}, n);
		return () => e.revert();
	}, [
		o,
		e.entries,
		e.historyOk,
		e.anomalyAlert
	]);
	let s = (0, c.useCallback)(() => {
		a(!0);
		let e = n.current?.querySelectorAll(".cp-stage-node");
		e && !o ? Ti.timeline({ onComplete: () => {
			a(!1), t("verify_sweep");
		} }).to(e, {
			scale: 1.03,
			duration: .14,
			stagger: .08,
			yoyo: !0,
			repeat: 1,
			ease: "power2.out"
		}) : (a(!1), t("verify_sweep"));
	}, [t, o]), l = e.historyOk && e.witnessOk && e.anchorAuditOk && e.attestOkCount === e.attestTotal, u = e.k > 0 ? Math.min(100, Math.round(e.openEntries / e.k * 100)) : 0, d = [
		{
			id: "ingest",
			step: "01 · INGEST",
			label: "Model Checkpoints",
			metric: `${e.entries} rows`,
			sub: `${e.activeScenario}`,
			status: e.entries > 0 ? "ok" : "info",
			icon: /* @__PURE__ */ (0, Y.jsx)(Yi, { size: 16 }),
			action: "focus:records"
		},
		{
			id: "chain",
			step: "02 · LEDGER",
			label: "SHA-256 Hash Chain",
			metric: e.historyOk ? "Chain Valid" : "Tamper Detected",
			sub: `Head ${e.headShort}`,
			status: e.historyOk ? "ok" : "danger",
			icon: /* @__PURE__ */ (0, Y.jsx)(ta, { size: 16 }),
			action: "focus:records"
		},
		{
			id: "witness",
			step: "03 · WITNESS",
			label: "Out-of-Band Guard",
			metric: e.witnessOk ? `Seq #${e.witnessSeq}` : "Head Mismatch",
			sub: e.witnessOk ? "HMAC-SHA256 verified" : "Tail truncation / rollback",
			status: e.witnessOk ? "ok" : "danger",
			icon: e.witnessOk ? /* @__PURE__ */ (0, Y.jsx)(da, { size: 16 }) : /* @__PURE__ */ (0, Y.jsx)(pa, { size: 16 }),
			action: "focus:evidence"
		},
		{
			id: "merkle",
			step: "04 · RECEIPTS",
			label: `Merkle K=${e.k}`,
			metric: `${e.anchors} receipts`,
			sub: `${e.openEntries}/${e.k} in open window`,
			status: e.anchorAuditOk ? "ok" : "danger",
			icon: /* @__PURE__ */ (0, Y.jsx)(J, { size: 16 }),
			action: "focus:evidence"
		},
		{
			id: "behaviour",
			step: "05 · BEHAVIOUR",
			label: "Drift & Anomaly Watch",
			metric: e.anomalyAlert ? `${e.anomalyCount} flagged` : "Within baseline",
			sub: "PELT · CUSUM · IF · MLP · POT",
			status: e.anomalyAlert ? "warn" : "ok",
			icon: e.anomalyAlert ? /* @__PURE__ */ (0, Y.jsx)(ha, { size: 16 }) : /* @__PURE__ */ (0, Y.jsx)(Vi, { size: 16 }),
			action: "focus:behaviour"
		}
	];
	return /* @__PURE__ */ (0, Y.jsx)("div", {
		ref: n,
		className: "cp-root",
		children: /* @__PURE__ */ (0, Y.jsxs)("section", {
			className: "cp-card",
			"aria-label": "Cryptographic integrity pipeline status",
			children: [
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-header-row",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "cp-title-group",
						children: [/* @__PURE__ */ (0, Y.jsx)("span", {
							className: `cp-pill ${l ? e.anomalyAlert ? "cp-pill-warn" : "cp-pill-ok" : "cp-pill-danger"}`,
							children: l ? e.anomalyAlert ? /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)(ha, { size: 13 }), " BEHAVIOUR REVIEW"] }) : /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)(Gi, { size: 13 }), " ALL CHECKS PASS"] }) : /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)(pa, { size: 13 }), " INTEGRITY MISMATCH"] })
						}), /* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("h3", {
							className: "cp-title",
							children: "Live cryptographic & behaviour telemetry pipeline"
						}), /* @__PURE__ */ (0, Y.jsxs)("p", {
							className: "cp-subtitle",
							children: [
								"Click any pipeline stage to inspect or trigger a live cryptographic sweep across",
								" ",
								e.entries,
								" records."
							]
						})] })]
					}), /* @__PURE__ */ (0, Y.jsx)("div", {
						className: "cp-actions",
						children: /* @__PURE__ */ (0, Y.jsxs)("button", {
							type: "button",
							className: "cp-btn cp-btn-primary",
							onClick: s,
							disabled: i,
							"aria-label": "Run full verification pulse",
							children: [/* @__PURE__ */ (0, Y.jsx)(la, { size: 13 }), i ? "Verifying..." : "Verify pipeline"]
						})
					})]
				}),
				/* @__PURE__ */ (0, Y.jsx)("div", {
					className: "cp-stage-grid",
					children: d.map((e) => /* @__PURE__ */ (0, Y.jsxs)("button", {
						type: "button",
						className: "cp-stage-node",
						"data-status": e.status,
						onClick: () => t(e.action),
						"aria-label": `${e.label}: ${e.metric}`,
						children: [
							/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "cp-node-top",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "cp-node-icon",
									children: e.icon
								}), /* @__PURE__ */ (0, Y.jsx)("span", {
									className: "cp-node-step",
									children: e.step
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-node-label",
								children: e.label
							}), /* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-node-metric",
								children: e.metric
							})] }),
							/* @__PURE__ */ (0, Y.jsx)("div", {
								className: "cp-node-sub",
								children: e.sub
							})
						]
					}, e.id))
				}),
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-beam-track",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, Y.jsx)("div", {
						className: "cp-beam-fill",
						style: { width: `${Math.max(8, u)}%` }
					}), /* @__PURE__ */ (0, Y.jsx)("div", {
						ref: r,
						className: "cp-beam-pulse"
					})]
				}),
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "cp-footer-bar",
					children: [/* @__PURE__ */ (0, Y.jsxs)("span", { children: [
						"Next Merkle batch fill:",
						" ",
						/* @__PURE__ */ (0, Y.jsxs)("strong", {
							className: "cp-mono",
							children: [
								e.openEntries,
								"/",
								e.k
							]
						}),
						" ",
						"snapshots (",
						e.sealedEntries,
						" sealed)"
					] }), /* @__PURE__ */ (0, Y.jsxs)("span", { children: [
						"Attestations:",
						" ",
						/* @__PURE__ */ (0, Y.jsxs)("strong", {
							className: "cp-mono",
							children: [
								e.attestOkCount,
								"/",
								e.attestTotal
							]
						}),
						" ",
						"verified"
					] })]
				})
			]
		})
	});
}, xa = ({ mode: e, payload: t, setStateValue: n, setTriggerValue: r, hostElement: i }) => {
	let a = (0, c.useCallback)((e) => {
		r("action", `${e}:${Date.now()}`);
	}, [r]), o = (0, c.useCallback)((e) => {
		n("selected_seq", e);
	}, [n]);
	return e === "ambient_backdrop" ? /* @__PURE__ */ (0, Y.jsx)(u, {
		payload: t,
		hostElement: i
	}) : e === "architecture_flow" ? /* @__PURE__ */ (0, Y.jsx)(_a, { payload: t }) : e === "pipeline_stage" ? /* @__PURE__ */ (0, Y.jsx)(ba, {
		payload: t,
		onTriggerAction: a
	}) : e === "crypto_explorer" ? /* @__PURE__ */ (0, Y.jsx)(X, {
		payload: t,
		onSelectSeq: o
	}) : /* @__PURE__ */ (0, Y.jsx)(ya, { payload: t });
}, Sa = /* @__PURE__ */ new WeakMap(), Ca = (e) => {
	let { data: t, parentElement: n, setStateValue: r, setTriggerValue: i } = e, a = n.querySelector(".react-root");
	if (!a) throw Error("Unexpected: React root element not found");
	let o = Sa.get(n);
	o || (o = (0, s.createRoot)(a), Sa.set(n, o));
	let { mode: l, payload: u } = t, d = n.host ?? n;
	return o.render(/* @__PURE__ */ (0, Y.jsx)(c.StrictMode, { children: /* @__PURE__ */ (0, Y.jsx)(xa, {
		mode: l,
		payload: u,
		setStateValue: r,
		setTriggerValue: i,
		hostElement: d
	}) })), () => {
		let e = Sa.get(n);
		e && (e.unmount(), Sa.delete(n));
	};
};
export { Ca as default };

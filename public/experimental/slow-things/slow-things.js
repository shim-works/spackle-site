/* ---- src/harness/registry.js ---- */
/*
 * Every comparison registers itself here. A case is:
 *   id, group, title, why     what it is and, in one sentence, why the shipped code is slow
 *   write                     (optional) the modern source a developer writes
 *   slow, helpers             the first shipped version and the helpers it calls (shown with it)
 *   fast, fastHelpers         the lean ES5 way to write it
 *   setup()                   builds the input once; every version shares it
 *   isAsync                   versions take (input, done) and call done(result)
 *   isDom                     setup receives an off-screen container element
 *   needs, isSupported()      (optional) a global, or a finer check, the case needs
 *
 * More shipped versions (SWC's output, say) are added with addVariant(id, { name, run, helpers }).
 * Every version must return the same result as the lean ES5 version on the same input.
 */
var SlowThings = { cases: [], byId: {}, sink: null };

var FIRST_VARIANT_NAMES = {
  babel: 'Babel',
  corejs: 'core-js',
  engine: 'Slow way',
  dom: 'Slow way',
};

function registerCase(definition) {
  definition.variants = [{ name: FIRST_VARIANT_NAMES[definition.group] || 'Slow way', run: definition.slow, helpers: definition.helpers }];
  SlowThings.cases.push(definition);
  SlowThings.byId[definition.id] = definition;
}

function addVariant(id, variant) {
  var definition = SlowThings.byId[id];
  if (!definition) {
    throw new Error('addVariant: no case ' + id);
  }
  definition.variants.push(variant);
}

/* ---- src/harness/timer.js ---- */
/*
 * performance.now() where it exists (Chrome 24+, Safari 8+). Safari 7.1 only has
 * Date.now(), at 1 ms: there the runner times runs in batches and averages them.
 */
var hasHighResTimer = !!(window.performance && typeof window.performance.now === 'function');

function now() {
  return hasHighResTimer ? window.performance.now() : Date.now();
}

/* ---- src/harness/deep-equal.js ---- */
/* Structural equality for the values cases return: primitives (NaN equals NaN), arrays, plain objects. */
function deepEqual(a, b) {
  if (a === b) {
    return true;
  }
  if (typeof a === 'number' && typeof b === 'number' && a !== a && b !== b) {
    return true;
  }
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }
  var isArrayA = Object.prototype.toString.call(a) === '[object Array]';
  var isArrayB = Object.prototype.toString.call(b) === '[object Array]';
  if (isArrayA !== isArrayB) {
    return false;
  }
  var keysA = Object.keys(a);
  var keysB = Object.keys(b);
  if (keysA.length !== keysB.length) {
    return false;
  }
  for (var i = 0; i < keysA.length; i++) {
    var key = keysA[i];
    if (!Object.prototype.hasOwnProperty.call(b, key) || !deepEqual(a[key], b[key])) {
      return false;
    }
  }
  return true;
}

/* ---- src/babel-helpers.js ---- */
/*
 * Babel 7.29 helpers, copied verbatim from what @babel/preset-env emits for a
 * Chrome 38 target (scripts/reference.mjs prints the reference output).
 * Not edited: the slow side of each comparison must run exactly this code.
 */
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toPrimitive(t, e) { if ("object" != _typeof(t) && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != _typeof(o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _createForOfIteratorHelper(r, t) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!e) { if (Array.isArray(r) || (e = _unsupportedIterableToArray(r)) || t && r && "number" == typeof r.length) { e && (r = e); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, i = !1; return { s: function s() { e = e.call(r); }, n: function n() { var r = e.next(); return a = r.done, r; }, e: function e(r) { i = !0, o = r; }, f: function f() { try { if (!a) { var r = e.return; if (null != r && (r = r.call(e), Object(r) !== r)) throw TypeError("iterator result is not an object"); } } finally { if (i) throw o; } } }; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r; if (null != t) { var e, n, i, a, o = [], u = !0, f = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; u = !1; } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0); } catch (r) { f = !0, n = r; } finally { try { if (!u && null != (a = t.return) && (a = a.call(t), Object(a) !== a)) return; } finally { if (f) throw n; } } return o; } }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _slicedToArray(r, e) { return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _toConsumableArray(r) { var a = _iterableToArray(r); return a === r ? _arrayLikeToArray(r) : a || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _classCallCheck(a, o) { if (!{}.isPrototypeOf.call(o.prototype, a)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _checkPrivateRedeclaration(e, t) { if (t.has(e)) throw new TypeError("Cannot initialize the same private elements twice on an object"); }
function _classPrivateFieldInitSpec(e, t, a) { _checkPrivateRedeclaration(e, t), t.set(e, a); }
function _assertClassBrand(e, t, n) { if ("function" == typeof e ? e === t : e.has(t)) return arguments.length < 3 ? t : n; throw new TypeError("Private element is not present on this object"); }
function _classPrivateFieldGet(s, a) { return s.get(_assertClassBrand(s, a)); }
function _classPrivateFieldSet(s, a, r) { return s.set(_assertClassBrand(s, a), r), r; }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _callSpread(a, e, l) { return a.apply(e, l); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _superPropGet(t, o, e, r) { var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e); return 2 & r && "function" == typeof p ? function (t) { return p.apply(e, t); } : p; }
function _get() { return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function (e, t, r) { var p = _superPropBase(e, t); if (p) { var n = Object.getOwnPropertyDescriptor(p, t); return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value; } }, _get.apply(null, arguments); }
function _superPropBase(t, o) { for (; !{}.hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t));); return t; }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
function _classPrivateMethodInitSpec(e, a) { _checkPrivateRedeclaration(e, a), a.add(e); }
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
function _construct(t, e, r) { if (_isNativeReflectConstruct()) return Reflect.construct.apply(null, arguments); var o = [null]; o.push.apply(o, e); var p = new (t.bind.apply(t, o))(); return r && _setPrototypeOf(p, r.prototype), p; }
function _wrapRegExp() { _wrapRegExp = function _wrapRegExp(e, r) { return new BabelRegExp(e, void 0, r); }; var e = RegExp.prototype, r = new WeakMap(); function BabelRegExp(e, t, p) { var o = RegExp(e, t); return r.set(o, p || r.get(e)), _setPrototypeOf(o, BabelRegExp.prototype); } function buildGroups(e, t) { var p = r.get(t); return Object.keys(p).reduce(function (r, t) { var o = p[t]; if ("number" == typeof o) r[t] = e[o];else { for (var i = 0; void 0 === e[o[i]] && i + 1 < o.length;) i++; r[t] = e[o[i]]; } return r; }, Object.create(null)); } return _inherits(BabelRegExp, RegExp), BabelRegExp.prototype.exec = function (r) { var t = e.exec.call(this, r); if (t) { t.groups = buildGroups(t, this); var p = t.indices; p && (p.groups = buildGroups(p, this)); } return t; }, BabelRegExp.prototype[Symbol.replace] = function (t, p) { if ("string" == typeof p) { var o = r.get(this); return e[Symbol.replace].call(this, t, p.replace(/\$<([^>]+)(>|$)/g, function (e, r, t) { if ("" === t) return e; var p = o[r]; return Array.isArray(p) ? "$" + p.join("$") : "number" == typeof p ? "$" + p : ""; })); } if ("function" == typeof p) { var i = this; return e[Symbol.replace].call(this, t, function () { var e = arguments; return "object" != _typeof(e[e.length - 1]) && (e = [].slice.call(e)).push(buildGroups(e, i)), p.apply(this, e); }); } return e[Symbol.replace].call(this, t, p); }, _wrapRegExp.apply(this, arguments); }

/* ---- src/core-js.js ---- */
/*
 * core-js 3.47.0 call paths, rewritten by hand as plain ES5.
 *
 * Each polyfill below runs the same internal functions, in the same order, as
 * core-js's own modules (node_modules/core-js/internals/*, named beside each
 * function). Feature detection runs at load, as core-js does it, so each
 * browser takes the branch it would take for real: Chrome 38 has no
 * Symbol.toStringTag, so `classof` goes through its try/catch `tryGet`.
 *
 * Nothing is installed on the built-ins: the comparisons call these directly,
 * the way a polyfilled method runs once core-js has put it on the prototype.
 */
var coreJs = (function () {
  var FunctionPrototype = Function.prototype;
  var call = FunctionPrototype.call;
  var $Object = Object;
  var $String = String;
  var $Array = Array;
  var $TypeError = TypeError;
  var $RangeError = RangeError;
  var min = Math.min;
  var max = Math.max;
  var ceil = Math.ceil;
  var floor = Math.floor;
  var hasSymbol = typeof Symbol === 'function';

  // internals/function-bind-native.js, internals/function-uncurry-this.js
  var NATIVE_BIND = (function () {
    var test = function () {}.bind();
    return typeof test == 'function' && !test.hasOwnProperty('prototype');
  })();
  var uncurryThis = NATIVE_BIND
    ? FunctionPrototype.bind.bind(call, call)
    : function (fn) {
        return function () {
          return call.apply(fn, arguments);
        };
      };

  // internals/well-known-symbol.js (native Symbol present, or core-js's string fallback)
  var wellKnownSymbol = function (name) {
    return hasSymbol && Symbol[name] ? Symbol[name] : 'Symbol.' + name;
  };
  var TO_STRING_TAG = wellKnownSymbol('toStringTag');
  var MATCH = wellKnownSymbol('match');
  var SPECIES = wellKnownSymbol('species');

  // internals/is-callable.js
  var documentAll = typeof document == 'object' && document.all;
  var isCallable =
    typeof documentAll == 'undefined' && documentAll !== undefined
      ? function (argument) {
          return typeof argument == 'function' || argument === documentAll;
        }
      : function (argument) {
          return typeof argument == 'function';
        };

  // internals/is-object.js
  var isObject = function (it) {
    return typeof it == 'object' ? it !== null : isCallable(it);
  };

  // internals/classof-raw.js
  var objectToString = uncurryThis({}.toString);
  var stringSlice = uncurryThis(''.slice);
  var classofRaw = function (it) {
    return stringSlice(objectToString(it), 8, -1);
  };

  // internals/to-string-tag-support.js, internals/classof.js
  var tagTest = {};
  tagTest[TO_STRING_TAG] = 'z';
  var TO_STRING_TAG_SUPPORT = String(tagTest) === '[object z]';
  var CORRECT_ARGUMENTS =
    classofRaw(
      (function () {
        return arguments;
      })()
    ) === 'Arguments';
  var tryGet = function (it, key) {
    try {
      return it[key];
    } catch (error) {
      /* empty */
    }
  };
  var classof = TO_STRING_TAG_SUPPORT
    ? classofRaw
    : function (it) {
        var O, tag, result;
        return it === undefined
          ? 'Undefined'
          : it === null
            ? 'Null'
            : typeof (tag = tryGet((O = $Object(it)), TO_STRING_TAG)) == 'string'
              ? tag
              : CORRECT_ARGUMENTS
                ? classofRaw(O)
                : (result = classofRaw(O)) === 'Object' && isCallable(O.callee)
                  ? 'Arguments'
                  : result;
      };

  // internals/is-null-or-undefined.js, internals/require-object-coercible.js
  var isNullOrUndefined = function (it) {
    return it === null || it === undefined;
  };
  var requireObjectCoercible = function (it) {
    if (isNullOrUndefined(it)) throw new $TypeError("Can't call method on " + it);
    return it;
  };

  // internals/indexed-object.js
  var split = uncurryThis(''.split);
  var IndexedObject = !$Object('z').propertyIsEnumerable(0)
    ? function (it) {
        return classof(it) === 'String' ? split(it, '') : $Object(it);
      }
    : $Object;

  // internals/to-indexed-object.js, internals/to-object.js
  var toIndexedObject = function (it) {
    return IndexedObject(requireObjectCoercible(it));
  };
  var toObject = function (argument) {
    return $Object(requireObjectCoercible(argument));
  };

  // internals/math-trunc.js, internals/to-integer-or-infinity.js, internals/to-length.js
  var trunc =
    Math.trunc ||
    function trunc(x) {
      var n = +x;
      return (n > 0 ? floor : ceil)(n);
    };
  var toIntegerOrInfinity = function (argument) {
    var number = +argument;
    return number !== number || number === 0 ? 0 : trunc(number);
  };
  var toLength = function (argument) {
    var len = toIntegerOrInfinity(argument);
    return len > 0 ? min(len, 0x1fffffffffffff) : 0;
  };
  var lengthOfArrayLike = function (obj) {
    return toLength(obj.length);
  };
  var toAbsoluteIndex = function (index, length) {
    var integer = toIntegerOrInfinity(index);
    return integer < 0 ? max(integer + length, 0) : min(integer, length);
  };

  // internals/to-string.js
  var toString = function (argument) {
    if (classof(argument) === 'Symbol') throw new TypeError('Cannot convert a Symbol value to a string');
    return $String(argument);
  };

  // internals/an-object.js, internals/a-callable.js
  var anObject = function (argument) {
    if (isObject(argument)) return argument;
    throw new $TypeError($String(argument) + ' is not an object');
  };
  var aCallable = function (argument) {
    if (isCallable(argument)) return argument;
    throw new $TypeError(String(argument) + ' is not a function');
  };

  // internals/function-bind-context.js
  var uncurryThisClause = function (fn) {
    if (classofRaw(fn) === 'Function') return uncurryThis(fn);
  };
  var bindUncurried = uncurryThisClause(uncurryThisClause.bind);
  var bindContext = function (fn, that) {
    aCallable(fn);
    return that === undefined
      ? fn
      : NATIVE_BIND
        ? bindUncurried(fn, that)
        : function () {
            return fn.apply(that, arguments);
          };
  };

  // internals/is-symbol.js, internals/to-primitive.js (no object keys reach it here), internals/to-property-key.js
  var USE_SYMBOL_AS_UID = hasSymbol && typeof Symbol.iterator == 'symbol';
  var isSymbol = USE_SYMBOL_AS_UID
    ? function (it) {
        return typeof it == 'symbol';
      }
    : function (it) {
        return hasSymbol && $Object(it) instanceof Symbol;
      };
  var toPrimitive = function (input) {
    if (!isObject(input) || isSymbol(input)) return input;
    return input.toString();
  };
  var toPropertyKey = function (argument) {
    var key = toPrimitive(argument, 'string');
    return isSymbol(key) ? key : key + '';
  };

  // internals/object-define-property.js (the DESCRIPTORS branch), internals/create-property-descriptor.js, internals/create-property.js
  var $defineProperty = Object.defineProperty;
  var defineProperty = function defineProperty(O, P, Attributes) {
    anObject(O);
    P = toPropertyKey(P);
    anObject(Attributes);
    return $defineProperty(O, P, Attributes);
  };
  var createPropertyDescriptor = function (bitmap, value) {
    return {
      enumerable: !(bitmap & 1),
      configurable: !(bitmap & 2),
      writable: !(bitmap & 4),
      value: value,
    };
  };
  var createProperty = function (object, key, value) {
    defineProperty(object, key, createPropertyDescriptor(0, value));
  };

  // internals/inspect-source.js, internals/is-constructor.js. Without Reflect.construct
  // (Chrome < 49) core-js decides "is this a constructor?" by stringifying the
  // function and running a RegExp over its source, on every call.
  var functionToString = uncurryThis(Function.toString);
  var inspectSource = function (it) {
    return functionToString(it);
  };
  var noop = function () {};
  var construct = typeof Reflect === 'object' && Reflect.construct;
  var constructorRegExp = /^\s*(?:class|function)\b/;
  var exec = uncurryThis(constructorRegExp.exec);
  var INCORRECT_TO_STRING = !constructorRegExp.test(noop);
  var isConstructorModern = function isConstructor(argument) {
    if (!isCallable(argument)) return false;
    try {
      construct(noop, [], argument);
      return true;
    } catch (error) {
      return false;
    }
  };
  var isConstructorLegacy = function isConstructor(argument) {
    if (!isCallable(argument)) return false;
    switch (classof(argument)) {
      case 'AsyncFunction':
      case 'GeneratorFunction':
      case 'AsyncGeneratorFunction':
        return false;
    }
    try {
      return INCORRECT_TO_STRING || !!exec(constructorRegExp, inspectSource(argument));
    } catch (error) {
      return true;
    }
  };
  var isConstructor = !construct ? isConstructorLegacy : isConstructorModern;

  // internals/get-method.js, internals/get-iterator-method.js, internals/is-array-iterator-method.js
  var ITERATOR = wellKnownSymbol('iterator');
  var getMethod = function (V, P) {
    var func = V[P];
    return isNullOrUndefined(func) ? undefined : aCallable(func);
  };
  var getIteratorMethod = function (it) {
    if (!isNullOrUndefined(it)) return getMethod(it, ITERATOR) || getMethod(it, '@@iterator');
  };
  var isArrayIteratorMethod = function (it) {
    return it !== undefined && Array.prototype[ITERATOR] === it;
  };

  // internals/is-array.js, internals/array-species-constructor.js, internals/array-species-create.js
  var isArray =
    Array.isArray ||
    function isArray(argument) {
      return classofRaw(argument) === 'Array';
    };
  var arraySpeciesCreate = function (originalArray, length) {
    var C;
    if (isArray(originalArray)) {
      C = originalArray.constructor;
      if (isConstructor(C) && (C === $Array || isArray(C.prototype))) C = undefined;
      else if (isObject(C)) {
        C = C[SPECIES];
        if (C === null) C = undefined;
      }
    }
    return new (C === undefined ? $Array : C)(length === 0 ? 0 : length);
  };

  // internals/array-includes.js
  var createIncludes = function (IS_INCLUDES) {
    return function ($this, el, fromIndex) {
      var O = toIndexedObject($this);
      var length = lengthOfArrayLike(O);
      if (length === 0) return !IS_INCLUDES && -1;
      var index = toAbsoluteIndex(fromIndex, length);
      var value;
      if (IS_INCLUDES && el !== el)
        while (length > index) {
          value = O[index++];
          if (value !== value) return true;
        }
      else
        for (; length > index; index++) {
          if ((IS_INCLUDES || index in O) && O[index] === el) return IS_INCLUDES || index || 0;
        }
      return !IS_INCLUDES && -1;
    };
  };
  var $includes = createIncludes(true);

  // internals/array-iteration.js (find = 5, findIndex = 6)
  var push = uncurryThis([].push);
  var createIteration = function (TYPE) {
    var IS_MAP = TYPE === 1;
    var IS_FILTER = TYPE === 2;
    var IS_SOME = TYPE === 3;
    var IS_EVERY = TYPE === 4;
    var IS_FIND_INDEX = TYPE === 6;
    var NO_HOLES = TYPE === 5 || IS_FIND_INDEX;
    return function ($this, callbackfn, that) {
      var O = toObject($this);
      var self = IndexedObject(O);
      var length = lengthOfArrayLike(self);
      var boundFunction = bindContext(callbackfn, that);
      var index = 0;
      var target = IS_MAP ? arraySpeciesCreate($this, length) : IS_FILTER ? arraySpeciesCreate($this, 0) : undefined;
      var value, result;
      for (; length > index; index++)
        if (NO_HOLES || index in self) {
          value = self[index];
          result = boundFunction(value, index, O);
          if (TYPE) {
            if (IS_MAP) target[index] = result;
            else if (result)
              switch (TYPE) {
                case 3:
                  return true;
                case 5:
                  return value;
                case 6:
                  return index;
                case 2:
                  push(target, value);
              }
            else if (TYPE === 4) return false;
          }
        }
      return IS_FIND_INDEX ? -1 : IS_SOME || IS_EVERY ? IS_EVERY : target;
    };
  };
  var $find = createIteration(5);
  var $findIndex = createIteration(6);

  // internals/function-call.js
  var functionCall = NATIVE_BIND
    ? call.bind(call)
    : function () {
        return call.apply(call, arguments);
      };

  // internals/object-keys.js, internals/object-to-array.js
  var objectKeys = Object.keys;
  var $propertyIsEnumerable = {}.propertyIsEnumerable;
  var propertyIsEnumerable = uncurryThis($propertyIsEnumerable);
  var concat = uncurryThis([].concat);
  var createToArray = function (TO_ENTRIES) {
    return function (it) {
      var O = toIndexedObject(it);
      var keys = objectKeys(O);
      var length = keys.length;
      var i = 0;
      var result = [];
      var key;
      while (length > i) {
        key = keys[i++];
        if (propertyIsEnumerable(O, key)) {
          push(result, TO_ENTRIES ? [key, O[key]] : O[key]);
        }
      }
      return result;
    };
  };

  // internals/string-repeat.js, internals/string-pad.js
  var $repeat = function repeat(count) {
    var str = toString(requireObjectCoercible(this));
    var result = '';
    var n = toIntegerOrInfinity(count);
    if (n < 0 || n === Infinity) throw new $RangeError('Wrong number of repetitions');
    for (; n > 0; (n >>>= 1) && (str += str)) if (n & 1) result += str;
    return result;
  };
  var repeatUncurried = uncurryThis($repeat);
  var $padStart = function ($this, maxLength, fillString) {
    var S = toString(requireObjectCoercible($this));
    var intMaxLength = toLength(maxLength);
    var stringLength = S.length;
    var fillStr = fillString === undefined ? ' ' : toString(fillString);
    var fillLen, stringFiller;
    if (intMaxLength <= stringLength || fillStr === '') return S;
    fillLen = intMaxLength - stringLength;
    stringFiller = repeatUncurried(fillStr, ceil(fillLen / fillStr.length));
    if (stringFiller.length > fillLen) stringFiller = stringSlice(stringFiller, 0, fillLen);
    return stringFiller + S;
  };

  // internals/is-regexp.js, internals/not-a-regexp.js
  var isRegExp = function (it) {
    var isRegExpValue;
    return isObject(it) && ((isRegExpValue = it[MATCH]) !== undefined ? !!isRegExpValue : classof(it) === 'RegExp');
  };
  var notARegExp = function (it) {
    if (isRegExp(it)) throw new $TypeError("The method doesn't accept regular expressions");
    return it;
  };
  var stringIndexOf = uncurryThis(''.indexOf);
  var stringSliceClause = uncurryThisClause(''.slice);

  // internals/flatten-into-array.js
  var flattenIntoArray = function (target, original, source, sourceLen, start, depth) {
    var targetIndex = start;
    var sourceIndex = 0;
    var element, elementLen;
    while (sourceIndex < sourceLen) {
      if (sourceIndex in source) {
        element = source[sourceIndex];
        if (depth > 0 && isArray(element)) {
          elementLen = lengthOfArrayLike(element);
          targetIndex = flattenIntoArray(target, original, element, elementLen, targetIndex, depth - 1) - 1;
        } else {
          if (targetIndex + 1 > 0x1fffffffffffff) throw new $TypeError('Maximum allowed index exceeded');
          target[targetIndex] = element;
        }
        targetIndex++;
      }
      sourceIndex++;
    }
    return targetIndex;
  };

  // internals/iterate.js, the array branch fromEntries takes (an array's iterator is the array iterator)
  var Result = function (stopped, result) {
    this.stopped = stopped;
    this.result = result;
  };
  var ResultPrototype = Result.prototype;
  var isPrototypeOf = uncurryThis({}.isPrototypeOf);
  var iterateEntries = function (iterable, unboundFunction) {
    var fn = bindContext(unboundFunction, undefined);
    var callFn = function (value) {
      anObject(value);
      return fn(value[0], value[1]);
    };
    var index, length, result;
    for (index = 0, length = lengthOfArrayLike(iterable); length > index; index++) {
      result = callFn(iterable[index]);
      if (result && isPrototypeOf(ResultPrototype, result)) return result;
    }
    return new Result(false);
  };

  // internals/is-integral-number.js
  var isInteger =
    Number.isInteger ||
    function isInteger(it) {
      return !isObject(it) && isFinite(it) && floor(it) === it;
    };

  return {
    // modules/es.array.includes.js
    includes: function includes(el) {
      return $includes(this, el, arguments.length > 1 ? arguments[1] : undefined);
    },
    // modules/es.array.find.js, modules/es.array.find-index.js
    find: function find(callbackfn) {
      return $find(this, callbackfn, arguments.length > 1 ? arguments[1] : undefined);
    },
    findIndex: function findIndex(callbackfn) {
      return $findIndex(this, callbackfn, arguments.length > 1 ? arguments[1] : undefined);
    },
    // internals/array-fill.js
    fill: function fill(value) {
      var O = toObject(this);
      var length = lengthOfArrayLike(O);
      var argumentsLength = arguments.length;
      var index = toAbsoluteIndex(argumentsLength > 1 ? arguments[1] : undefined, length);
      var end = argumentsLength > 2 ? arguments[2] : undefined;
      var endPos = end === undefined ? length : toAbsoluteIndex(end, length);
      while (endPos > index) O[index++] = value;
      return O;
    },
    // modules/es.array.flat.js
    flat: function flat() {
      var depthArg = arguments.length ? arguments[0] : undefined;
      var O = toObject(this);
      var sourceLen = lengthOfArrayLike(O);
      var A = arraySpeciesCreate(O, 0);
      A.length = flattenIntoArray(A, O, O, sourceLen, 0, depthArg === undefined ? 1 : toIntegerOrInfinity(depthArg));
      return A;
    },
    // internals/array-from.js: the array-like branch, which arrays and { length } objects take
    // (an iterable that is not an array would take the iterator branch, not reproduced here).
    from: function from(arrayLike) {
      var O = toObject(arrayLike);
      var IS_CONSTRUCTOR = isConstructor(this);
      var argumentsLength = arguments.length;
      var mapfn = argumentsLength > 1 ? arguments[1] : undefined;
      var mapping = mapfn !== undefined;
      if (mapping) mapfn = bindContext(mapfn, argumentsLength > 2 ? arguments[2] : undefined);
      var iteratorMethod = getIteratorMethod(O);
      var index = 0;
      var length, result, value;
      if (iteratorMethod && !(this === $Array && isArrayIteratorMethod(iteratorMethod))) {
        throw new $TypeError('the iterator branch of Array.from is not reproduced here');
      }
      length = lengthOfArrayLike(O);
      result = IS_CONSTRUCTOR ? new this(length) : $Array(length);
      for (; length > index; index++) {
        value = mapping ? mapfn(O[index], index) : O[index];
        createProperty(result, index, value);
      }
      result.length = index;
      return result;
    },
    // internals/object-assign.js (the polyfill branch, one source)
    assign: function assign(target, source) {
      var T = toObject(target);
      var argumentsLength = arguments.length;
      var index = 1;
      var getOwnPropertySymbols = Object.getOwnPropertySymbols;
      while (argumentsLength > index) {
        var S = IndexedObject(arguments[index++]);
        var keys = getOwnPropertySymbols ? concat(objectKeys(S), getOwnPropertySymbols(S)) : objectKeys(S);
        var length = keys.length;
        var j = 0;
        var key;
        while (length > j) {
          key = keys[j++];
          if (functionCall($propertyIsEnumerable, S, key)) T[key] = S[key];
        }
      }
      return T;
    },
    entries: createToArray(true),
    values: createToArray(false),
    // modules/es.object.from-entries.js
    fromEntries: function fromEntries(iterable) {
      var obj = {};
      iterateEntries(iterable, function (k, v) {
        createProperty(obj, k, v);
      });
      return obj;
    },
    // modules/es.string.pad-start.js
    padStart: function padStart(maxLength) {
      return $padStart(this, maxLength, arguments.length > 1 ? arguments[1] : undefined);
    },
    repeat: $repeat,
    // modules/es.string.starts-with.js
    startsWith: function startsWith(searchString) {
      var that = toString(requireObjectCoercible(this));
      notARegExp(searchString);
      var index = toLength(min(arguments.length > 1 ? arguments[1] : undefined, that.length));
      var search = toString(searchString);
      return stringSliceClause(that, index, index + search.length) === search;
    },
    // modules/es.string.includes.js
    stringIncludes: function includes(searchString) {
      return !!~stringIndexOf(
        toString(requireObjectCoercible(this)),
        toString(notARegExp(searchString)),
        arguments.length > 1 ? arguments[1] : undefined
      );
    },
    // internals/math-trunc.js (the fallback, which core-js installs where Math.trunc is missing)
    trunc: function trunc(x) {
      var n = +x;
      return (n > 0 ? floor : ceil)(n);
    },
    // internals/is-integral-number.js (the fallback)
    isInteger: function isIntegerPolyfill(it) {
      return !isObject(it) && isFinite(it) && floor(it) === it;
    },
    nativeIsInteger: isInteger,
  };
})();

/* ---- src/cases/data.js ---- */
/* Deterministic inputs shared by the cases: same data on every device, every run. */
var data = {
  numbers: function (count) {
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push((i * 7919) % 1000);
    }
    return out;
  },
  floats: function (count) {
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push(((i * 7919) % 1000) / 7);
    }
    return out;
  },
  words: function (count) {
    var parts = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel'];
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push(parts[i % parts.length] + '-' + i);
    }
    return out;
  },
  items: function (count) {
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push({ title: 'Item ' + i, year: 1990 + (i % 30), rating: (i % 50) / 10, kind: i % 3, isNew: i % 4 === 0, views: i * 13 });
    }
    return out;
  },
};

/* ---- src/cases/babel.js ---- */
/*
 * What Babel ships. Each slow side is @babel/preset-env 7.29's output for a
 * Chrome 38 target, pasted unchanged (scripts/reference.mjs with
 * REF=babel-cases reproduces it from reference/babel-cases.js). The helpers it
 * calls are in src/babel-helpers.js, also unchanged.
 */
(function () {

  var COMMON_SPREAD = [_toConsumableArray, _iterableToArray, _arrayLikeToArray, _unsupportedIterableToArray, _nonIterableSpread];
  var COMMON_PROPERTY = [_defineProperty, _toPropertyKey, _toPrimitive, _typeof];
  var COMMON_CLASS = [_classCallCheck, _createClass, _defineProperties, _toPropertyKey, _toPrimitive, _typeof];

  registerCase({
    id: 'for-of',
    group: 'babel',
    title: 'for…of over an array',
    why: 'Each loop builds an iterator object, wraps the loop in try/catch/finally and calls a method per item.',
    write: 'let total = 0;\nfor (const n of list) {\n  total += n;\n}',
    helpers: [_createForOfIteratorHelper, _unsupportedIterableToArray, _arrayLikeToArray],
    setup: function () {
      return data.numbers(1000);
    },
    slow: function sumOf(list) {
      var total = 0;
      var _iterator = _createForOfIteratorHelper(list),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var n = _step.value;
          total += n;
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      return total;
    },
    fast: function sumOf(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += list[i];
      }
      return total;
    },
  });

  registerCase({
    id: 'destructure',
    group: 'babel',
    title: 'Array destructuring',
    why: '`const [a, b] = pair` becomes a chain of _slicedToArray helpers that look up Symbol.iterator, per pair.',
    write: 'const [a, b] = pairs[i];\ntotal += a * 2 + b;',
    helpers: [_slicedToArray, _iterableToArrayLimit, _unsupportedIterableToArray, _arrayLikeToArray, _nonIterableRest],
    setup: function () {
      var pairs = [];
      for (var i = 0; i < 500; i++) {
        pairs.push([i, i % 7]);
      }
      return pairs;
    },
    slow: function weigh(pairs) {
      var total = 0;
      for (var i = 0; i < pairs.length; i++) {
        var _pairs$i = _slicedToArray(pairs[i], 2),
          a = _pairs$i[0],
          b = _pairs$i[1];
        total += a * 2 + b;
      }
      return total;
    },
    fast: function weigh(pairs) {
      var total = 0;
      for (var i = 0; i < pairs.length; i++) {
        var pair = pairs[i];
        total += pair[0] * 2 + pair[1];
      }
      return total;
    },
  });

  registerCase({
    id: 'map-entries',
    group: 'babel',
    title: 'for (const [key, value] of map)',
    why: 'An iterator helper per loop plus a destructuring helper per entry, inside try/catch/finally.',
    write: 'for (const [key, value] of map) {\n  total += key.length + value;\n}',
    needs: 'Map',
    helpers: [_createForOfIteratorHelper, _slicedToArray, _iterableToArrayLimit, _unsupportedIterableToArray, _arrayLikeToArray, _nonIterableRest],
    setup: function () {
      var map = new Map();
      var words = data.words(200);
      for (var i = 0; i < words.length; i++) {
        map.set(words[i], i);
      }
      return map;
    },
    slow: function mapTotal(map) {
      var total = 0;
      var _iterator = _createForOfIteratorHelper(map),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var _step$value = _slicedToArray(_step.value, 2),
            key = _step$value[0],
            value = _step$value[1];
          total += key.length + value;
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      return total;
    },
    fast: function mapTotal(map) {
      var total = 0;
      map.forEach(function (value, key) {
        total += key.length + value;
      });
      return total;
    },
  });

  registerCase({
    id: 'loop-closure',
    group: 'babel',
    title: 'let captured by a closure in a loop',
    why: 'To give each closure its own `i`, Babel moves the loop body into a _loop function and calls it every pass.',
    write: 'for (let i = 0; i < n; i++) {\n  getters.push(() => i * 2);\n}',
    setup: function () {
      return 300;
    },
    slow: function run(n) {
      function makeGetters(n) {
        var getters = [];
        var _loop = function _loop(i) {
          getters.push(function () {
            return i * 2;
          });
        };
        for (var i = 0; i < n; i++) {
          _loop(i);
        }
        return getters;
      }
      var getters = makeGetters(n);
      var total = 0;
      for (var i = 0; i < getters.length; i++) {
        total += getters[i]();
      }
      return total;
    },
    fast: function run(n) {
      function makeGetter(i) {
        return function () {
          return i * 2;
        };
      }
      var getters = [];
      for (var i = 0; i < n; i++) {
        getters.push(makeGetter(i));
      }
      var total = 0;
      for (var j = 0; j < getters.length; j++) {
        total += getters[j]();
      }
      return total;
    },
  });

  registerCase({
    id: 'object-spread',
    group: 'babel',
    title: 'Object spread { ...item, id }',
    why: '_objectSpread runs twice per object: key lists, symbol lookups and Object.defineProperty for every property.',
    write: 'out.push({ ...items[i], id: i });',
    helpers: [_objectSpread, ownKeys].concat(COMMON_PROPERTY),
    setup: function () {
      return data.items(150);
    },
    slow: function withIds(items) {
      var out = [];
      for (var i = 0; i < items.length; i++) {
        out.push(
          _objectSpread(_objectSpread({}, items[i]), {}, {
            id: i,
          })
        );
      }
      return out;
    },
    fast: function withIds(items) {
      var out = [];
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var copy = {};
        var keys = Object.keys(item);
        for (var k = 0; k < keys.length; k++) {
          copy[keys[k]] = item[keys[k]];
        }
        copy.id = i;
        out.push(copy);
      }
      return out;
    },
  });

  // A TV app's state, as a reducer or store would hold it.
  function makeState() {
    var rows = [];
    for (var r = 0; r < 6; r++) {
      rows.push({ id: 'row-' + r, title: 'Row ' + r, itemCount: 20 });
    }
    return {
      user: { id: 7, name: 'Viewer', settings: { theme: 'dark', subtitles: true, volume: 40, language: 'en' } },
      ui: { focusedRow: 0, focusedCol: 0, isMenuOpen: false, route: '/home' },
      player: { itemId: null, position: 0, duration: 5400, isPlaying: false },
      rows: rows,
    };
  }

  registerCase({
    id: 'state-spread',
    group: 'babel',
    title: 'Updating app state with spreads vs dot notation',
    why: 'Each update copies every level it touches with two _objectSpread calls per level; dot notation writes the one field.',
    write:
      'state = { ...state, ui: { ...state.ui, focusedCol: i % 8, focusedRow: i % 5 } };\n' +
      'state = { ...state, user: { ...state.user, settings: { ...state.user.settings, volume: 40 + (i % 10) } } };\n' +
      'state = { ...state, player: { ...state.player, position: i * 0.5, isPlaying: i % 2 === 0 } };',
    helpers: [makeState, _objectSpread, ownKeys].concat(COMMON_PROPERTY),
    setup: function () {
      return makeState();
    },
    slow: function applyUpdates(state) {
      var count = 100;
      for (var i = 0; i < count; i++) {
        state = _objectSpread(_objectSpread({}, state), {}, {
          ui: _objectSpread(_objectSpread({}, state.ui), {}, {
            focusedCol: i % 8,
            focusedRow: i % 5,
          }),
        });
        state = _objectSpread(_objectSpread({}, state), {}, {
          user: _objectSpread(_objectSpread({}, state.user), {}, {
            settings: _objectSpread(_objectSpread({}, state.user.settings), {}, {
              volume: 40 + (i % 10),
            }),
          }),
        });
        state = _objectSpread(_objectSpread({}, state), {}, {
          player: _objectSpread(_objectSpread({}, state.player), {}, {
            position: i * 0.5,
            isPlaying: i % 2 === 0,
          }),
        });
      }
      return state;
    },
    fast: function applyUpdates(state) {
      var count = 100;
      for (var i = 0; i < count; i++) {
        state.ui.focusedCol = i % 8;
        state.ui.focusedRow = i % 5;
        state.user.settings.volume = 40 + (i % 10);
        state.player.position = i * 0.5;
        state.player.isPlaying = i % 2 === 0;
      }
      return state;
    },
  });

  registerCase({
    id: 'array-spread',
    group: 'babel',
    title: 'Array spread [...list, x]',
    why: '_toConsumableArray checks iterators and copies element by element before concat runs.',
    write: 'const next = [...lists[i], i];',
    helpers: COMMON_SPREAD,
    setup: function () {
      var lists = [];
      for (var i = 0; i < 100; i++) {
        lists.push(data.numbers(20));
      }
      return lists;
    },
    slow: function appendAll(lists) {
      var total = 0;
      for (var i = 0; i < lists.length; i++) {
        var next = [].concat(_toConsumableArray(lists[i]), [i]);
        total += next.length;
      }
      return total;
    },
    fast: function appendAll(lists) {
      var total = 0;
      for (var i = 0; i < lists.length; i++) {
        var next = lists[i].slice();
        next.push(i);
        total += next.length;
      }
      return total;
    },
  });

  registerCase({
    id: 'call-spread',
    group: 'babel',
    title: 'Spread in a call fn(...args)',
    why: 'Babel copies the argument array through _toConsumableArray before every apply.',
    write: 'total += fn(...argLists[i]);',
    helpers: [_callSpread].concat(COMMON_SPREAD),
    setup: function () {
      var argLists = [];
      for (var i = 0; i < 300; i++) {
        argLists.push([i, 1, 2, 3]);
      }
      return {
        fn: function (a, b, c, d) {
          return a + b + c + d;
        },
        argLists: argLists,
      };
    },
    slow: function run(input) {
      function callAll(fn, argLists) {
        var total = 0;
        for (var i = 0; i < argLists.length; i++) {
          total += _callSpread(fn, void 0, _toConsumableArray(argLists[i]));
        }
        return total;
      }
      return callAll(input.fn, input.argLists);
    },
    fast: function run(input) {
      function callAll(fn, argLists) {
        var total = 0;
        for (var i = 0; i < argLists.length; i++) {
          total += fn.apply(null, argLists[i]);
        }
        return total;
      }
      return callAll(input.fn, input.argLists);
    },
  });

  registerCase({
    id: 'rest',
    group: 'babel',
    title: 'Rest parameters (...nums)',
    why: 'Babel reads `arguments` with a bounds check per element; touching `arguments` also blocks optimisation in old V8.',
    write: 'function sum(...nums) {\n  let total = 0;\n  for (let i = 0; i < nums.length; i++) {\n    total += nums[i];\n  }\n  return total;\n}\nsum(a, b, c);',
    setup: function () {
      return data.numbers(600);
    },
    slow: function run(list) {
      function sum() {
        var total = 0;
        for (var i = 0; i < arguments.length; i++) {
          total += i < 0 || arguments.length <= i ? undefined : arguments[i];
        }
        return total;
      }
      var total = 0;
      for (var i = 0; i + 2 < list.length; i += 3) {
        total += sum(list[i], list[i + 1], list[i + 2]);
      }
      return total;
    },
    fast: function run(list) {
      function sum(a, b, c) {
        return a + b + c;
      }
      var total = 0;
      for (var i = 0; i + 2 < list.length; i += 3) {
        total += sum(list[i], list[i + 1], list[i + 2]);
      }
      return total;
    },
  });

  registerCase({
    id: 'default-params',
    group: 'babel',
    title: 'Default parameters (by = 2)',
    why: 'Each default becomes an `arguments.length` check plus an `arguments[i]` read on every call.',
    write: 'function scale(n, by = 2, offset = 0) {\n  return n * by + offset;\n}',
    setup: function () {
      return data.numbers(1000);
    },
    slow: function run(list) {
      function scale(n) {
        var by = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 2;
        var offset = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 0;
        return n * by + offset;
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += i % 2 ? scale(list[i]) : scale(list[i], 3, 1);
      }
      return total;
    },
    fast: function run(list) {
      function scale(n, by, offset) {
        if (by === undefined) {
          by = 2;
        }
        if (offset === undefined) {
          offset = 0;
        }
        return n * by + offset;
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += i % 2 ? scale(list[i]) : scale(list[i], 3, 1);
      }
      return total;
    },
  });

  function definePoint() {
    var Point = /*#__PURE__*/ (function () {
      function Point(x, y) {
        _classCallCheck(this, Point);
        this.x = x;
        this.y = y;
      }
      return _createClass(Point, [
        {
          key: 'length',
          value: function length() {
            return Math.sqrt(this.x * this.x + this.y * this.y);
          },
        },
      ]);
    })();
    return Point;
  }
  var BabelPoint = definePoint();
  function LeanPoint(x, y) {
    this.x = x;
    this.y = y;
  }
  LeanPoint.prototype.length = function () {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  };

  registerCase({
    id: 'class',
    group: 'babel',
    title: 'class: creating instances',
    why: 'Every `new` runs _classCallCheck (an isPrototypeOf call); methods are installed with Object.defineProperty.',
    write: 'class Point {\n  constructor(x, y) { this.x = x; this.y = y; }\n  length() { return Math.sqrt(this.x * this.x + this.y * this.y); }\n}\nnew Point(i, i + 1).length();',
    helpers: [definePoint].concat(COMMON_CLASS),
    setup: function () {
      return 500;
    },
    slow: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        total += new BabelPoint(i, i + 1).length();
      }
      return total;
    },
    fast: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        total += new LeanPoint(i, i + 1).length();
      }
      return total;
    },
  });

  function defineCounter() {
    var Counter = /*#__PURE__*/ (function () {
      function Counter() {
        _classCallCheck(this, Counter);
        _defineProperty(this, 'count', 0);
        _defineProperty(this, 'step', 1);
      }
      return _createClass(Counter, [
        {
          key: 'tick',
          value: function tick() {
            this.count += this.step;
            return this.count;
          },
        },
      ]);
    })();
    return Counter;
  }
  var BabelCounter = defineCounter();
  function LeanCounter() {
    this.count = 0;
    this.step = 1;
  }
  LeanCounter.prototype.tick = function () {
    this.count += this.step;
    return this.count;
  };

  registerCase({
    id: 'class-fields',
    group: 'babel',
    title: 'Class fields (count = 0)',
    why: 'Each field becomes _defineProperty → Object.defineProperty in the constructor, not a plain assignment.',
    write: 'class Counter {\n  count = 0;\n  step = 1;\n  tick() { this.count += this.step; return this.count; }\n}',
    helpers: [defineCounter, _defineProperty].concat(COMMON_CLASS),
    setup: function () {
      return 500;
    },
    slow: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        total += new BabelCounter().tick();
      }
      return total;
    },
    fast: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        total += new LeanCounter().tick();
      }
      return total;
    },
  });

  function defineBox() {
    var _value = /*#__PURE__*/ new WeakMap();
    var Box = /*#__PURE__*/ (function () {
      function Box(value) {
        _classCallCheck(this, Box);
        _classPrivateFieldInitSpec(this, _value, void 0);
        _classPrivateFieldSet(_value, this, value);
      }
      return _createClass(Box, [
        {
          key: 'get',
          value: function get() {
            return _classPrivateFieldGet(_value, this);
          },
        },
      ]);
    })();
    return Box;
  }
  var BabelBox = typeof WeakMap === 'function' ? defineBox() : null;
  function LeanBox(value) {
    this._value = value;
  }
  LeanBox.prototype.get = function () {
    return this._value;
  };

  registerCase({
    id: 'private-fields',
    group: 'babel',
    title: 'Private fields (#value)',
    why: 'Every read and write of #value goes through a WeakMap lookup plus a brand check.',
    write: 'class Box {\n  #value;\n  constructor(value) { this.#value = value; }\n  get() { return this.#value; }\n}',
    needs: 'WeakMap',
    helpers: [defineBox, _classPrivateFieldInitSpec, _checkPrivateRedeclaration, _classPrivateFieldSet, _classPrivateFieldGet, _assertClassBrand].concat(COMMON_CLASS),
    setup: function () {
      return 500;
    },
    slow: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        total += new BabelBox(i).get();
      }
      return total;
    },
    fast: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        total += new LeanBox(i).get();
      }
      return total;
    },
  });

  function defineTemperature() {
    var Temperature = /*#__PURE__*/ (function () {
      function Temperature(celsius) {
        _classCallCheck(this, Temperature);
        this.celsius = celsius;
      }
      return _createClass(Temperature, [
        {
          key: 'fahrenheit',
          get: function get() {
            return this.celsius * 1.8 + 32;
          },
        },
      ]);
    })();
    return Temperature;
  }
  var BabelTemperature = defineTemperature();
  function LeanTemperature(celsius) {
    this.celsius = celsius;
  }
  LeanTemperature.prototype.getFahrenheit = function () {
    return this.celsius * 1.8 + 32;
  };

  registerCase({
    id: 'getters',
    group: 'babel',
    title: 'Class getters (get fahrenheit)',
    why: 'The getter is installed with defineProperty, so every read is a function call, like the method beside it. Measured to see whether the accessor path costs more.',
    write: 'class Temperature {\n  get fahrenheit() { return this.celsius * 1.8 + 32; }\n}\nt.fahrenheit;',
    helpers: [defineTemperature].concat(COMMON_CLASS),
    setup: function () {
      var temps = [];
      var lean = [];
      for (var i = 0; i < 300; i++) {
        temps.push(new BabelTemperature(i));
        lean.push(new LeanTemperature(i));
      }
      return { temps: temps, lean: lean };
    },
    slow: function run(input) {
      var total = 0;
      for (var i = 0; i < input.temps.length; i++) {
        total += input.temps[i].fahrenheit;
      }
      return total;
    },
    fast: function run(input) {
      var total = 0;
      for (var i = 0; i < input.lean.length; i++) {
        total += input.lean[i].getFahrenheit();
      }
      return total;
    },
  });

  registerCase({
    id: 'template',
    group: 'babel',
    title: 'Template literals `${name}: ${count}`',
    why: 'Babel spec mode emits "".concat(...) chains, a method call per part, instead of +.',
    write: 'return `${name}: ${count} items`;',
    setup: function () {
      return data.words(500);
    },
    slow: function run(words) {
      function label(name, count) {
        return ''.concat(name, ': ').concat(count, ' items');
      }
      var total = 0;
      for (var i = 0; i < words.length; i++) {
        total += label(words[i], i).length;
      }
      return total;
    },
    fast: function run(words) {
      function label(name, count) {
        return name + ': ' + count + ' items';
      }
      var total = 0;
      for (var i = 0; i < words.length; i++) {
        total += label(words[i], i).length;
      }
      return total;
    },
  });

  registerCase({
    id: 'computed-key',
    group: 'babel',
    title: 'Computed keys { [key]: value }',
    why: 'Each object literal becomes nested _defineProperty calls, with Object.defineProperty for every key after the first computed one.',
    write: "return { [key]: value, kind: 'row' };",
    helpers: COMMON_PROPERTY,
    setup: function () {
      return data.words(300);
    },
    slow: function run(words) {
      function keyed(key, value) {
        return _defineProperty(_defineProperty({}, key, value), 'kind', 'row');
      }
      var out = [];
      for (var i = 0; i < words.length; i++) {
        out.push(keyed(words[i], i));
      }
      return out;
    },
    fast: function run(words) {
      function keyed(key, value) {
        var row = {};
        row[key] = value;
        row.kind = 'row';
        return row;
      }
      var out = [];
      for (var i = 0; i < words.length; i++) {
        out.push(keyed(words[i], i));
      }
      return out;
    },
  });

  registerCase({
    id: 'optional-chaining',
    group: 'babel',
    title: 'Optional chaining and ?? (control)',
    why: 'Lowered to plain null checks and temps: expected to cost about the same as writing them by hand.',
    write: 'return o?.a?.b ?? 0;',
    setup: function () {
      var list = [];
      for (var i = 0; i < 1000; i++) {
        list.push(i % 3 === 0 ? null : i % 3 === 1 ? { a: null } : { a: { b: i } });
      }
      return list;
    },
    slow: function run(list) {
      function depth(o) {
        var _o$a$b, _o$a;
        return (_o$a$b = o === null || o === void 0 || (_o$a = o.a) === null || _o$a === void 0 ? void 0 : _o$a.b) !== null && _o$a$b !== void 0 ? _o$a$b : 0;
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += depth(list[i]);
      }
      return total;
    },
    fast: function run(list) {
      function depth(o) {
        var b = o && o.a && o.a.b;
        return b != null ? b : 0;
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += depth(list[i]);
      }
      return total;
    },
  });

  function defineAddLater() {
    function addLater(_x, _x2) {
      return _addLater.apply(this, arguments);
    }
    function _addLater() {
      _addLater = _asyncToGenerator(
        /*#__PURE__*/ _regenerator().m(function _callee(a, b) {
          var x, y;
          return _regenerator().w(function (_context) {
            while (1)
              switch (_context.n) {
                case 0:
                  _context.n = 1;
                  return a;
                case 1:
                  x = _context.v;
                  _context.n = 2;
                  return b;
                case 2:
                  y = _context.v;
                  return _context.a(2, x + y);
              }
          }, _callee);
        })
      );
      return _addLater.apply(this, arguments);
    }
    return addLater;
  }
  var BabelAddLater = defineAddLater();

  registerCase({
    id: 'async-await',
    group: 'babel',
    title: 'async / await',
    why: 'Each call starts a regenerator state machine driven through _asyncToGenerator, on top of the promises.',
    write: 'async function addLater(a, b) {\n  const x = await a;\n  const y = await b;\n  return x + y;\n}',
    needs: 'Promise',
    isAsync: true,
    helpers: [defineAddLater, _asyncToGenerator, asyncGeneratorStep, _regenerator, _regeneratorDefine2],
    setup: function () {
      return 1;
    },
    slow: function run(n, done) {
      BabelAddLater(n, 2).then(done);
    },
    fast: function run(n, done) {
      function addLater(a, b) {
        return Promise.resolve(a).then(function (x) {
          return Promise.resolve(b).then(function (y) {
            return x + y;
          });
        });
      }
      addLater(n, 2).then(done);
    },
  });

  function defineRange() {
    var _marked = /*#__PURE__*/ _regenerator().m(range);
    function range(n) {
      var i;
      return _regenerator().w(function (_context) {
        while (1)
          switch (_context.n) {
            case 0:
              i = 0;
            case 1:
              if (!(i < n)) {
                _context.n = 3;
                break;
              }
              _context.n = 2;
              return i;
            case 2:
              i++;
              _context.n = 1;
              break;
            case 3:
              return _context.a(2);
          }
      }, _marked);
    }
    return range;
  }
  var BabelRange = defineRange();

  registerCase({
    id: 'generator',
    group: 'babel',
    title: 'Generators (function*)',
    why: 'Each yield is a trip through the regenerator state machine and a { value, done } object.',
    write: 'function* range(n) {\n  for (let i = 0; i < n; i++) {\n    yield i;\n  }\n}',
    helpers: [defineRange, _regenerator, _regeneratorDefine2],
    setup: function () {
      return 500;
    },
    slow: function run(n) {
      var total = 0;
      var iterator = BabelRange(n);
      var step;
      while (!(step = iterator.next()).done) {
        total += step.value;
      }
      return total;
    },
    fast: function run(n) {
      var total = 0;
      for (var i = 0; i < n; i++) {
        total += i;
      }
      return total;
    },
  });
  function definePoster() {
    var Tile = /*#__PURE__*/ (function () {
      function Tile(id) {
        _classCallCheck(this, Tile);
        this.id = id;
      }
      return _createClass(Tile, [
        {
          key: 'render',
          value: function render() {
            return this.id;
          },
        },
      ]);
    })();
    var Poster = /*#__PURE__*/ (function (_Tile) {
      function Poster(id, src) {
        var _this;
        _classCallCheck(this, Poster);
        _this = _callSuper(this, Poster, [id]);
        _this.src = src;
        return _this;
      }
      _inherits(Poster, _Tile);
      return _createClass(Poster, [
        {
          key: 'render',
          value: function render() {
            return _superPropGet(Poster, 'render', this, 3)([]) + this.src.length;
          },
        },
      ]);
    })(Tile);
    return Poster;
  }
  var BabelPoster = definePoster();
  function LeanTile(id) {
    this.id = id;
  }
  LeanTile.prototype.render = function () {
    return this.id;
  };
  function LeanPoster(id, src) {
    LeanTile.call(this, id);
    this.src = src;
  }
  LeanPoster.prototype = Object.create(LeanTile.prototype);
  LeanPoster.prototype.constructor = LeanPoster;
  LeanPoster.prototype.render = function () {
    return LeanTile.prototype.render.call(this) + this.src.length;
  };

  registerCase({
    id: 'class-extends',
    group: 'babel',
    title: 'Subclasses: extends, super() and super.method()',
    why: 'Every new runs _callSuper (prototype lookups, a Reflect.construct probe, a return check); every super.render() walks the prototype chain through _superPropGet and _get.',
    write:
      'class Poster extends Tile {\n  constructor(id, src) {\n    super(id);\n    this.src = src;\n  }\n  render() {\n    return super.render() + this.src.length;\n  }\n}\nnew Poster(i, src).render();',
    helpers: [definePoster, _callSuper, _getPrototypeOf, _possibleConstructorReturn, _assertThisInitialized, _isNativeReflectConstruct, _superPropGet, _get, _superPropBase, _inherits, _setPrototypeOf].concat(COMMON_CLASS),
    setup: function () {
      return 300;
    },
    slow: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        total += new BabelPoster(i, 'poster-' + (i % 10)).render();
      }
      return total;
    },
    fast: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        total += new LeanPoster(i, 'poster-' + (i % 10)).render();
      }
      return total;
    },
    fastHelpers: [LeanTile, LeanPoster],
  });

  function defineCard() {
    var Card = /*#__PURE__*/ _createClass(function Card() {
      var _this = this;
      _classCallCheck(this, Card);
      _defineProperty(this, 'isFocused', false);
      _defineProperty(this, 'onFocus', function () {
        _this.isFocused = true;
      });
    });
    return Card;
  }
  var BabelCard = defineCard();
  function LeanCard() {
    this.isFocused = false;
  }
  LeanCard.prototype.onFocus = function () {
    this.isFocused = true;
  };

  registerCase({
    id: 'arrow-fields',
    group: 'babel',
    title: 'Arrow-function class fields (onFocus = () => {})',
    why: 'Every instance gets its own closure, installed with Object.defineProperty, instead of sharing one prototype method.',
    write: 'class Card {\n  isFocused = false;\n  onFocus = () => {\n    this.isFocused = true;\n  };\n}\nconst card = new Card();\ncard.onFocus();',
    helpers: [defineCard, _defineProperty].concat(COMMON_CLASS),
    setup: function () {
      return 300;
    },
    slow: function run(count) {
      var focused = 0;
      for (var i = 0; i < count; i++) {
        var card = new BabelCard();
        if (i % 2) {
          card.onFocus();
        }
        focused += card.isFocused ? 1 : 0;
      }
      return focused;
    },
    fast: function run(count) {
      var focused = 0;
      for (var i = 0; i < count; i++) {
        var card = new LeanCard();
        if (i % 2) {
          card.onFocus();
        }
        focused += card.isFocused ? 1 : 0;
      }
      return focused;
    },
    fastHelpers: [LeanCard],
  });

  function defineSlider() {
    var _max = /*#__PURE__*/ new WeakMap();
    var _Slider_brand = /*#__PURE__*/ new WeakSet();
    var Slider = /*#__PURE__*/ (function () {
      function Slider() {
        _classCallCheck(this, Slider);
        _classPrivateMethodInitSpec(this, _Slider_brand);
        _classPrivateFieldInitSpec(this, _max, 100);
      }
      return _createClass(Slider, [
        {
          key: 'set',
          value: function set(value) {
            return _assertClassBrand(_Slider_brand, this, _clamp).call(this, value);
          },
        },
      ]);
    })();
    function _clamp(value) {
      return value > _classPrivateFieldGet(_max, this) ? _classPrivateFieldGet(_max, this) : value;
    }
    return Slider;
  }
  var BabelSlider = typeof WeakSet === 'function' ? defineSlider() : null;
  function LeanSlider() {
    this._max = 100;
  }
  LeanSlider.prototype.set = function (value) {
    return this._clamp(value);
  };
  LeanSlider.prototype._clamp = function (value) {
    return value > this._max ? this._max : value;
  };

  registerCase({
    id: 'private-methods',
    group: 'babel',
    title: 'Private methods (#clamp)',
    why: 'Each instance is added to a WeakSet; each this.#clamp() call checks the brand there and then calls through .call().',
    write: 'class Slider {\n  #max = 100;\n  set(value) {\n    return this.#clamp(value);\n  }\n  #clamp(value) {\n    return value > this.#max ? this.#max : value;\n  }\n}',
    needs: 'WeakSet',
    helpers: [defineSlider, _classPrivateMethodInitSpec, _classPrivateFieldInitSpec, _checkPrivateRedeclaration, _assertClassBrand, _classPrivateFieldGet].concat(COMMON_CLASS),
    setup: function () {
      return data.numbers(300);
    },
    slow: function run(list) {
      var slider = new BabelSlider();
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += slider.set(list[i]);
      }
      return total;
    },
    fast: function run(list) {
      var slider = new LeanSlider();
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += slider.set(list[i]);
      }
      return total;
    },
    fastHelpers: [LeanSlider],
  });

  var _excluded = ['children', 'onSelect'];

  registerCase({
    id: 'object-rest',
    group: 'babel',
    title: 'Object rest (const { children, ...rest } = props)',
    why: 'Each rest copy runs a for…in with hasOwnProperty and an indexOf against the excluded keys, then scans for symbols.',
    write: 'function splitProps(props) {\n  const { children, onSelect, ...rest } = props;\n  return rest;\n}',
    helpers: [_objectWithoutProperties, _objectWithoutPropertiesLoose],
    setup: function () {
      var list = [];
      for (var i = 0; i < 150; i++) {
        list.push({ children: 'Card ' + i, onSelect: null, id: i, width: 185, height: 278, isFocused: i % 9 === 0 });
      }
      return list;
    },
    slow: function run(list) {
      function splitProps(props) {
        var children = props.children,
          onSelect = props.onSelect,
          rest = _objectWithoutProperties(props, _excluded);
        return rest;
      }
      var out = [];
      for (var i = 0; i < list.length; i++) {
        out.push(splitProps(list[i]));
      }
      return out;
    },
    fast: function run(list) {
      function splitProps(props) {
        return { id: props.id, width: props.width, height: props.height, isFocused: props.isFocused };
      }
      var out = [];
      for (var i = 0; i < list.length; i++) {
        out.push(splitProps(list[i]));
      }
      return out;
    },
  });

  registerCase({
    id: 'emitter',
    group: 'babel',
    title: 'Rest and spread in an event emitter',
    why: '...args copies arguments into a new array on every emit; fn(type, ...args) builds another array per listener for apply.',
    write: 'function emit(listeners, type, ...args) {\n  listeners.forEach((fn) => fn(type, ...args));\n}\nemit(listeners, "focus", row, col);',
    setup: function () {
      var total = { n: 0 };
      var add = function (type, row, col) {
        total.n += type.length + row + col;
      };
      return { listeners: [add, add, add], total: total };
    },
    slow: function run(input) {
      function emit(listeners, type) {
        for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
          args[_key - 2] = arguments[_key];
        }
        listeners.forEach(function (fn) {
          return fn.apply(void 0, [type].concat(args));
        });
      }
      input.total.n = 0;
      for (var i = 0; i < 200; i++) {
        emit(input.listeners, 'focus', i % 5, i % 8);
      }
      return input.total.n;
    },
    fast: function run(input) {
      function emit(listeners, type, row, col) {
        for (var i = 0; i < listeners.length; i++) {
          listeners[i](type, row, col);
        }
      }
      input.total.n = 0;
      for (var i = 0; i < 200; i++) {
        emit(input.listeners, 'focus', i % 5, i % 8);
      }
      return input.total.n;
    },
  });

  registerCase({
    id: 'set-dedupe',
    group: 'babel',
    title: 'Removing duplicates with [...new Set(list)]',
    why: 'Spreading a Set goes through the iterator protocol in _toConsumableArray: a result object per item.',
    write: 'const unique = [...new Set(list)];',
    needs: 'Set',
    helpers: COMMON_SPREAD,
    setup: function () {
      var list = [];
      for (var i = 0; i < 400; i++) {
        list.push((i * 37) % 150);
      }
      return list;
    },
    slow: function run(list) {
      return _toConsumableArray(new Set(list));
    },
    fast: function run(list) {
      var seen = {};
      var unique = [];
      for (var i = 0; i < list.length; i++) {
        var key = list[i];
        if (seen[key] !== true) {
          seen[key] = true;
          unique.push(key);
        }
      }
      return unique;
    },
  });

  function Coordinate(x, y) {
    this.x = x;
    this.y = y;
  }

  registerCase({
    id: 'new-spread',
    group: 'babel',
    title: 'new with spread: new Point(...coords)',
    why: 'Becomes _construct: Reflect.construct where it exists, otherwise Function#bind.apply to fake a variadic new.',
    write: 'const point = new Point(...coords);',
    helpers: [_construct, _isNativeReflectConstruct, _setPrototypeOf].concat(COMMON_SPREAD),
    fastHelpers: [Coordinate],
    setup: function () {
      var list = [];
      for (var i = 0; i < 200; i++) {
        list.push([i, i * 2]);
      }
      return list;
    },
    slow: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var point = _construct(Coordinate, _toConsumableArray(list[i]));
        total += point.x + point.y;
      }
      return total;
    },
    fast: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var point = new Coordinate(list[i][0], list[i][1]);
        total += point.x + point.y;
      }
      return total;
    },
  });

  registerCase({
    id: 'named-groups',
    group: 'babel',
    title: 'Named capture groups (?<year>...)',
    why: '_wrapRegExp makes a RegExp subclass (WeakMap, setPrototypeOf) each time the line runs, and builds a groups object per match.',
    write: 'const match = /(?<year>\\d{4})-(?<month>\\d{2})/.exec(text);\nreturn match.groups.year;',
    needs: 'WeakMap',
    helpers: [_wrapRegExp, _inherits, _setPrototypeOf, _getPrototypeOf],
    setup: function () {
      var list = [];
      for (var i = 0; i < 200; i++) {
        list.push('aired ' + (1990 + (i % 30)) + '-' + (i % 12 < 9 ? '0' : '') + ((i % 12) + 1) + ' on TV');
      }
      return list;
    },
    slow: function run(list) {
      function year(text) {
        var match = /*#__PURE__*/ _wrapRegExp(/(\d{4})-(\d{2})/, {
          year: 1,
          month: 2,
        }).exec(text);
        return match.groups.year;
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += +year(list[i]);
      }
      return total;
    },
    fast: function run(list) {
      function year(text) {
        var match = /(\d{4})-(\d{2})/.exec(text);
        return match[1];
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += +year(list[i]);
      }
      return total;
    },
  });

  registerCase({
    id: 'unicode-property',
    group: 'babel',
    title: 'Unicode property escapes /^\\p{L}+$/u',
    why: 'Babel expands \\p{L} into a character class with hundreds of ranges (and surrogate-pair alternatives). If your text is Latin, a small class does the same job.',
    write: 'return /^\\p{L}+$/u.test(text);',
    setup: function () {
      var words = data.words(200);
      for (var i = 0; i < words.length; i += 3) {
        words[i] = words[i].replace(/[-0-9]/g, '');
      }
      return words;
    },
    slow: function run(words) {
      function isWord(text) {
        return /^(?:[A-Za-z\xAA\xB5\xBA\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0558\u0559\u0560-\u0588\u058B\u058C\u05D0-\u05EA\u05EF-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u0870-\u0887\u0889-\u088F\u08A0-\u08C9\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C5C\u0C5D\u0C60\u0C61\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDC-\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D04-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D5F-\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E86-\u0E8A\u0E8C-\u0EA3\u0EA5\u0EA7-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16F1-\u16F8\u1700-\u1711\u171F-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1878\u1880-\u1884\u1887-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4C\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1C80-\u1C8A\u1C90-\u1CBA\u1CBD-\u1CBF\u1CE9-\u1CEC\u1CEE-\u1CF3\u1CF5\u1CF6\u1CFA\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u208F-\u209F\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2183\u2184\u2C00-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005\u3006\u3031-\u3035\u303B\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312F\u3131-\u318E\u31A0-\u31BF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6E5\uA717-\uA71F\uA722-\uA788\uA78B-\uA7DD\uA7E2\uA7F1-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA8FD\uA8FE\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uA9E0-\uA9E4\uA9E6-\uA9EF\uA9FA-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB69\uAB6C\uAB6D\uAB70-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDE80-\uDE9C\uDEA0-\uDED0\uDF00-\uDF1F\uDF2D-\uDF40\uDF42-\uDF49\uDF50-\uDF75\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF]|\uD801[\uDC00-\uDC9D\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDD70-\uDD7A\uDD7C-\uDD8A\uDD8C-\uDD92\uDD94\uDD95\uDD97-\uDDA1\uDDA3-\uDDB1\uDDB3-\uDDB9\uDDBB\uDDBC\uDDC0-\uDDF3\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67\uDF80-\uDF85\uDF87-\uDFB0\uDFB2-\uDFBF]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC60-\uDC76\uDC80-\uDC9E\uDCE0-\uDCF2\uDCF4\uDCF5\uDD00-\uDD15\uDD20-\uDD39\uDD40-\uDD59\uDD80-\uDDB7\uDDBE\uDDBF\uDE00\uDE10-\uDE13\uDE15-\uDE17\uDE19-\uDE35\uDE60-\uDE7C\uDE80-\uDE9C\uDEC0-\uDEC7\uDEC9-\uDEE4\uDF00-\uDF35\uDF40-\uDF55\uDF60-\uDF72\uDF80-\uDF91]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2\uDD00-\uDD23\uDD4A-\uDD65\uDD6F-\uDD85\uDE80-\uDEA9\uDEB0\uDEB1\uDEC2-\uDEC7\uDED9-\uDEEE\uDF00-\uDF1C\uDF27\uDF30-\uDF45\uDF70-\uDF81\uDFB0-\uDFC4\uDFE0-\uDFF6]|\uD804[\uDC03-\uDC37\uDC71\uDC72\uDC75\uDC83-\uDCAF\uDCD0-\uDCE8\uDD03-\uDD26\uDD44\uDD47\uDD50-\uDD72\uDD76\uDD83-\uDDB2\uDDC1-\uDDC4\uDDDA\uDDDC\uDE00-\uDE11\uDE13-\uDE2B\uDE3F\uDE40\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEDE\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3D\uDF50\uDF5D-\uDF61\uDF80-\uDF89\uDF8B\uDF8E\uDF90-\uDFB5\uDFB7\uDFD1\uDFD3]|\uD805[\uDC00-\uDC34\uDC47-\uDC4A\uDC5F-\uDC61\uDC80-\uDCAF\uDCC4\uDCC5\uDCC7\uDD80-\uDDAE\uDDD8-\uDDDB\uDE00-\uDE2F\uDE44\uDE80-\uDEAA\uDEB8\uDF00-\uDF1A\uDF40-\uDF46]|\uD806[\uDC00-\uDC2B\uDCA0-\uDCDF\uDCFF-\uDD06\uDD09\uDD0C-\uDD13\uDD15\uDD16\uDD18-\uDD2F\uDD3F\uDD41\uDDA0-\uDDA7\uDDAA-\uDDD0\uDDE1\uDDE3\uDE00\uDE0B-\uDE32\uDE3A\uDE50\uDE5C-\uDE89\uDE9D\uDEB0-\uDEF8\uDF0A\uDFC0-\uDFE0]|\uD807[\uDC00-\uDC08\uDC0A-\uDC2E\uDC40\uDC72-\uDC8F\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD30\uDD46\uDD60-\uDD65\uDD67\uDD68\uDD6A-\uDD89\uDD98\uDDB0-\uDDDB\uDDF1\uDEE0-\uDEF2\uDF02\uDF04-\uDF10\uDF12-\uDF33\uDFB0]|\uD808[\uDC00-\uDF99]|\uD809[\uDC80-\uDD43]|\uD80B[\uDF90-\uDFF0]|[\uD80C\uD80E\uD80F\uD81C-\uD822\uD840-\uD868\uD86A-\uD86D\uD86F-\uD872\uD874-\uD879\uD880-\uD883\uD885-\uD88C\uD8B4-\uD8BE][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2F\uDC41-\uDC46\uDC60-\uDFFF]|\uD810[\uDC00-\uDFFA]|\uD811[\uDC00-\uDE46]|\uD818[\uDD00-\uDD1D]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDE70-\uDEBE\uDED0-\uDEED\uDF00-\uDF2F\uDF40-\uDF43\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDD40-\uDD6C\uDE40-\uDE7F\uDEA0-\uDEB8\uDEBB-\uDED3\uDF00-\uDF4A\uDF50\uDF93-\uDF9F\uDFE0\uDFE1\uDFE3\uDFF2\uDFF3]|\uD823[\uDC00-\uDCDA\uDCFF-\uDD20\uDD80-\uDDF2\uDE00-\uDFFF]|\uD824[\uDC00-\uDD91\uDDA0-\uDDD2]|\uD82B[\uDFF0-\uDFF3\uDFF5-\uDFFB\uDFFD\uDFFE]|\uD82C[\uDC00-\uDD28\uDD32\uDD50-\uDD52\uDD55\uDD64-\uDD68\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA6\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB]|\uD837[\uDF00-\uDF81\uDF90-\uDF96\uDFCD-\uDFFF]|\uD838[\uDC30-\uDC6D\uDD00-\uDD2C\uDD37-\uDD3D\uDD4E\uDE90-\uDEAD\uDEC0-\uDEEB]|\uD839[\uDCD0-\uDCEB\uDDD0-\uDDED\uDDF0\uDEC0-\uDEDE\uDEE0-\uDEE2\uDEE4\uDEE5\uDEE7-\uDEED\uDEF0-\uDEF4\uDEFE\uDEFF\uDFE0-\uDFE6\uDFE8-\uDFEB\uDFED\uDFEE\uDFF0-\uDFFE]|\uD83A[\uDC00-\uDCC4\uDD00-\uDD43\uDD4B]|\uD83B[\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD869[\uDC00-\uDEDF\uDF00-\uDFFF]|\uD86E[\uDC00-\uDC1E\uDC20-\uDFFF]|\uD873[\uDC00-\uDEAD\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0\uDFF0-\uDFFF]|\uD87B[\uDC00-\uDE5D]|\uD87E[\uDC00-\uDE1D]|\uD884[\uDC00-\uDF4A\uDF50-\uDFFF]|\uD88D[\uDC00-\uDC79]|\uD8BF[\uDC00-\uDC3F])+$/.test(text);
      }
      var count = 0;
      for (var i = 0; i < words.length; i++) {
        if (isWord(words[i])) {
          count++;
        }
      }
      return count;
    },
    fast: function run(words) {
      function isWord(text) {
        return /^[A-Za-z]+$/.test(text);
      }
      var count = 0;
      for (var i = 0; i < words.length; i++) {
        if (isWord(words[i])) {
          count++;
        }
      }
      return count;
    },
  });

  registerCase({
    id: 'exponent',
    group: 'babel',
    title: 'Exponent operator x ** 2',
    why: 'Becomes Math.pow(x, 2), a builtin call, where x * x is one multiply.',
    write: 'total += x ** 2;',
    setup: function () {
      return data.floats(1000);
    },
    slow: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += Math.pow(list[i], 2);
      }
      return total;
    },
    fast: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var x = list[i];
        total += x * x;
      }
      return total;
    },
  });

  registerCase({
    id: 'optional-call',
    group: 'babel',
    title: 'Optional method call handlers.onFocus?.(item)',
    why: 'Lowered to a temp, two null checks and fn.call(handlers, item) to keep `this`: a .call per invocation.',
    write: 'return handlers.onFocus?.(item);',
    setup: function () {
      var list = [];
      for (var i = 0; i < 300; i++) {
        list.push(
          i % 2
            ? {
                base: i,
                onFocus: function (item) {
                  return this.base + item;
                },
              }
            : { base: i }
        );
      }
      return list;
    },
    slow: function run(list) {
      function notify(handlers, item) {
        var _handlers$onFocus;
        return (_handlers$onFocus = handlers.onFocus) === null || _handlers$onFocus === void 0 ? void 0 : _handlers$onFocus.call(handlers, item);
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += notify(list[i], 1) || 0;
      }
      return total;
    },
    fast: function run(list) {
      function notify(handlers, item) {
        return handlers.onFocus ? handlers.onFocus(item) : undefined;
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += notify(list[i], 1) || 0;
      }
      return total;
    },
  });

  registerCase({
    id: 'entries-destructure',
    group: 'babel',
    title: 'Object.entries(obj).map(([key, value]) => …)',
    why: 'Babel destructures each entry with _slicedToArray, and on Chrome < 54 Object.entries itself is the core-js polyfill: both costs per key.',
    write: 'return Object.entries(item).map(([key, value]) => key.length + value);',
    helpers: [_slicedToArray, _iterableToArrayLimit, _unsupportedIterableToArray, _arrayLikeToArray, _nonIterableRest, coreJs.entries],
    setup: function () {
      var list = [];
      for (var i = 0; i < 100; i++) {
        list.push({ width: i, height: i * 2, x: 10, y: 20, z: 1 });
      }
      return list;
    },
    slow: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        // Object.entries here is core-js's, as on an engine without it (Chrome < 54).
        var sums = coreJs.entries(list[i]).map(function (_ref) {
          var _ref2 = _slicedToArray(_ref, 2),
            key = _ref2[0],
            value = _ref2[1];
          return key.length + value;
        });
        total += sums.length + sums[0];
      }
      return total;
    },
    fast: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        var keys = Object.keys(item);
        var sums = [];
        for (var k = 0; k < keys.length; k++) {
          sums.push(keys[k].length + item[keys[k]]);
        }
        total += sums.length + sums[0];
      }
      return total;
    },
  });

  registerCase({
    id: 'string-spread',
    group: 'babel',
    title: 'Splitting a string with [...text]',
    why: 'Goes through the string iterator in _toConsumableArray, a result object per character. For text without emoji, split("") gives the same array.',
    write: 'const letters = [...text];',
    helpers: COMMON_SPREAD,
    setup: function () {
      return data.words(150);
    },
    slow: function run(words) {
      var total = 0;
      for (var i = 0; i < words.length; i++) {
        total += _toConsumableArray(words[i]).length;
      }
      return total;
    },
    fast: function run(words) {
      var total = 0;
      for (var i = 0; i < words.length; i++) {
        total += words[i].split('').length;
      }
      return total;
    },
  });
})();

(function () {
/* ---- src/swc-helpers.js ---- */
/*
 * SWC 1.16 helpers, copied verbatim from what @swc/core emits for an ES5
 * target with helpers inlined (scripts/reference-swc.mjs prints the reference
 * output). Not edited: the SWC side of each comparison runs exactly this code.
 *
 * The build wraps this file and cases/swc.js in one function scope: SWC and
 * Babel both name a helper ownKeys and asyncGeneratorStep, and each must keep its own.
 */
function _array_like_to_array(arr, len) {
    if (len == null || len > arr.length) len = arr.length;
    for(var i = 0, arr2 = new Array(len); i < len; i++)arr2[i] = arr[i];
    return arr2;
}
function _array_with_holes(arr) {
    if (Array.isArray(arr)) return arr;
}
function _iterable_to_array_limit(arr, i) {
    var _i = arr == null ? null : typeof Symbol !== "undefined" && arr[Symbol.iterator] || arr["@@iterator"];
    if (_i == null) return;
    var _arr = [];
    var _n = true;
    var _d = false;
    var _s, _e;
    try {
        for(_i = _i.call(arr); !(_n = (_s = _i.next()).done); _n = true){
            _arr.push(_s.value);
            if (i && _arr.length === i) break;
        }
    } catch (err) {
        _d = true;
        _e = err;
    } finally{
        try {
            if (!_n && _i["return"] != null) _i["return"]();
        } finally{
            if (_d) throw _e;
        }
    }
    return _arr;
}
function _non_iterable_rest() {
    throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _sliced_to_array(arr, i) {
    return _array_with_holes(arr) || _iterable_to_array_limit(arr, i) || _unsupported_iterable_to_array(arr, i) || _non_iterable_rest();
}
function _unsupported_iterable_to_array(o, minLen) {
    if (!o) return;
    if (typeof o === "string") return _array_like_to_array(o, minLen);
    var n = Object.prototype.toString.call(o).slice(8, -1);
    if (n === "Object" && o.constructor) n = o.constructor.name;
    if (n === "Map" || n === "Set") return Array.from(o);
    if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _array_like_to_array(o, minLen);
}
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else obj[key] = value;
    return obj;
}
function _object_spread(target) {
    for(var i = 1; i < arguments.length; i++){
        var source = arguments[i] != null ? arguments[i] : {};
        var ownKeys = Object.keys(source);
        if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
                return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
        }
        ownKeys.forEach(function(key) {
            _define_property(target, key, source[key]);
        });
    }
    return target;
}
function ownKeys(object, enumerableOnly) {
    var keys = Object.keys(object);
    if (Object.getOwnPropertySymbols) {
        var symbols = Object.getOwnPropertySymbols(object);
        if (enumerableOnly) {
            symbols = symbols.filter(function(sym) {
                return Object.getOwnPropertyDescriptor(object, sym).enumerable;
            });
        }
        keys.push.apply(keys, symbols);
    }
    return keys;
}
function _object_spread_props(target, source) {
    source = source != null ? source : {};
    if (Object.getOwnPropertyDescriptors) Object.defineProperties(target, Object.getOwnPropertyDescriptors(source));
    else {
        ownKeys(Object(source)).forEach(function(key) {
            Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key));
        });
    }
    return target;
}
function _array_without_holes(arr) {
    if (Array.isArray(arr)) return _array_like_to_array(arr);
}
function _iterable_to_array(iter) {
    if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) {
        return Array.from(iter);
    }
}
function _non_iterable_spread() {
    throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _to_consumable_array(arr) {
    return _array_without_holes(arr) || _iterable_to_array(arr) || _unsupported_iterable_to_array(arr) || _non_iterable_spread();
}
function _class_call_check(instance, Constructor) {
    if (!(instance instanceof Constructor)) throw new TypeError("Cannot call a class as a function");
}
function _defineProperties(target, props) {
    for(var i = 0; i < props.length; i++){
        var descriptor = props[i];
        descriptor.enumerable = descriptor.enumerable || false;
        descriptor.configurable = true;
        if ("value" in descriptor) descriptor.writable = true;
        Object.defineProperty(target, descriptor.key, descriptor);
    }
}
function _create_class(Constructor, protoProps, staticProps) {
    if (protoProps) _defineProperties(Constructor.prototype, protoProps);
    if (staticProps) _defineProperties(Constructor, staticProps);
    return Constructor;
}
function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) return descriptor.get.call(receiver);
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) descriptor.set.call(receiver, value);
    else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) throw new TypeError("attempted to " + action + " private field on non-instance");
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) resolve(value);
    else Promise.resolve(value).then(_next, _throw);
}
function _async_to_generator(fn) {
    return function() {
        var self = this, args = arguments;
        return new Promise(function(resolve, reject) {
            var gen = fn.apply(self, args);
            function _next(value) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value);
            }
            function _throw(err) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err);
            }
            _next(undefined);
        });
    };
}
function _ts_generator(thisArg, body) {
    var f, y, t, _ = {
        label: 0,
        sent: function() {
            if (t[0] & 1) throw t[1];
            return t[1];
        },
        trys: [],
        ops: []
    }, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype), d = Object.defineProperty;
    return d(g, "next", {
        value: verb(0)
    }), d(g, "throw", {
        value: verb(1)
    }), d(g, "return", {
        value: verb(2)
    }), typeof Symbol === "function" && d(g, Symbol.iterator, {
        value: function() {
            return this;
        }
    }), g;
    function verb(n) {
        return function(v) {
            return step([
                n,
                v
            ]);
        };
    }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while(g && (g = 0, op[0] && (_ = 0)), _)try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [
                op[0] & 2,
                t.value
            ];
            switch(op[0]){
                case 0:
                case 1:
                    t = op;
                    break;
                case 4:
                    _.label++;
                    return {
                        value: op[1],
                        done: false
                    };
                case 5:
                    _.label++;
                    y = op[1];
                    op = [
                        0
                    ];
                    continue;
                case 7:
                    op = _.ops.pop();
                    _.trys.pop();
                    continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) {
                        _ = 0;
                        continue;
                    }
                    if (op[0] === 3 && (!t || op[1] > t[0] && op[1] < t[3])) {
                        _.label = op[1];
                        break;
                    }
                    if (op[0] === 6 && _.label < t[1]) {
                        _.label = t[1];
                        t = op;
                        break;
                    }
                    if (t && _.label < t[2]) {
                        _.label = t[2];
                        _.ops.push(op);
                        break;
                    }
                    if (t[2]) _.ops.pop();
                    _.trys.pop();
                    continue;
            }
            op = body.call(thisArg, _);
        } catch (e) {
            op = [
                6,
                e
            ];
            y = 0;
        } finally{
            f = t = 0;
        }
        if (op[0] & 5) throw op[1];
        return {
            value: op[0] ? op[1] : void 0,
            done: true
        };
    }
}
function _assert_this_initialized(self) {
    if (self === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
    return self;
}
function _call_super(_this, derived, args) {
    derived = _get_prototype_of(derived);
    return _possible_constructor_return(_this, _is_native_reflect_construct() ? Reflect.construct(derived, args || [], _get_prototype_of(_this).constructor) : derived.apply(_this, args));
}
function _get(target, property, receiver) {
    if (typeof Reflect !== "undefined" && Reflect.get) _get = Reflect.get;
    else {
        _get = function get(target, property, receiver) {
            var base = _super_prop_base(target, property);
            if (!base) return;
            var desc = Object.getOwnPropertyDescriptor(base, property);
            if (desc.get) return desc.get.call(receiver || target);
            return desc.value;
        };
    }
    return _get(target, property, receiver || target);
}
function _get_prototype_of(o) {
    _get_prototype_of = Object.setPrototypeOf ? Object.getPrototypeOf : function getPrototypeOf(o) {
        return o.__proto__ || Object.getPrototypeOf(o);
    };
    return _get_prototype_of(o);
}
function _inherits(subClass, superClass) {
    if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function");
    }
    subClass.prototype = Object.create(superClass && superClass.prototype, {
        constructor: {
            value: subClass,
            writable: true,
            configurable: true
        }
    });
    if (superClass) _set_prototype_of(subClass, superClass);
}
function _is_native_reflect_construct() {
    try {
        var result = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {}));
    } catch (_) {}
    return (_is_native_reflect_construct = function() {
        return !!result;
    })();
}
function _possible_constructor_return(self, call) {
    if (call && (_type_of(call) === "object" || typeof call === "function")) return call;
    return _assert_this_initialized(self);
}
function _set_prototype_of(o, p) {
    _set_prototype_of = Object.setPrototypeOf || function setPrototypeOf(o, p) {
        o.__proto__ = p;
        return o;
    };
    return _set_prototype_of(o, p);
}
function _super_prop_base(object, property) {
    while(!Object.prototype.hasOwnProperty.call(object, property)){
        object = _get_prototype_of(object);
        if (object === null) break;
    }
    return object;
}
function _type_of(obj) {
    "@swc/helpers - typeof";
    return obj && typeof Symbol !== "undefined" && obj.constructor === Symbol ? "symbol" : typeof obj;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) throw new TypeError("attempted to get private field on non-instance");
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
function _object_without_properties(source, excluded) {
    if (source == null) return {};
    var target = {}, sourceKeys, key, i;
    if (typeof Reflect !== "undefined" && Reflect.ownKeys) {
        sourceKeys = Reflect.ownKeys(Object(source));
        for(i = 0; i < sourceKeys.length; i++){
            key = sourceKeys[i];
            if (excluded.indexOf(key) >= 0) continue;
            if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue;
            target[key] = source[key];
        }
        return target;
    }
    target = _object_without_properties_loose(source, excluded);
    if (Object.getOwnPropertySymbols) {
        sourceKeys = Object.getOwnPropertySymbols(source);
        for(i = 0; i < sourceKeys.length; i++){
            key = sourceKeys[i];
            if (excluded.indexOf(key) >= 0) continue;
            if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue;
            target[key] = source[key];
        }
    }
    return target;
}
function _object_without_properties_loose(source, excluded) {
    if (source == null) return {};
    var target = {}, sourceKeys = Object.getOwnPropertyNames(source), key, i;
    for(i = 0; i < sourceKeys.length; i++){
        key = sourceKeys[i];
        if (excluded.indexOf(key) >= 0) continue;
        if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue;
        target[key] = source[key];
    }
    return target;
}
function _construct(Parent, args, Class) {
    if (_is_native_reflect_construct()) _construct = Reflect.construct;
    else {
        _construct = function construct(Parent, args, Class) {
            var a = [
                null
            ];
            a.push.apply(a, args);
            var Constructor = Function.bind.apply(Parent, a);
            var instance = new Constructor();
            if (Class) _set_prototype_of(instance, Class.prototype);
            return instance;
        };
    }
    return _construct.apply(null, arguments);
}
function _wrap_reg_exp(re, groups, source) {
    _wrap_reg_exp = function(re, groups, source) {
        return new WrappedRegExp(re, undefined, groups, source);
    };
    var _super = RegExp.prototype;
    var _groups = new WeakMap();
    var _sources = new WeakMap();
    var _native_source = Object.getOwnPropertyDescriptor(_super, "source").get;
    function WrappedRegExp(re, flags, groups, source) {
        var _re = new RegExp(re, flags);
        _groups.set(_re, groups || _groups.get(re));
        _sources.set(_re, source !== undefined ? source : _sources.get(re));
        return _set_prototype_of(_re, WrappedRegExp.prototype);
    }
    _inherits(WrappedRegExp, RegExp);
    Object.defineProperty(WrappedRegExp.prototype, "source", {
        configurable: true,
        get: function() {
            var source = _sources.get(this);
            if (source !== undefined) {
                try {
                    new RegExp(source, this.flags);
                    return source;
                } catch (_) {}
            }
            return _native_source.call(this);
        }
    });
    WrappedRegExp.prototype.exec = function(str) {
        var result = _super.exec.call(this, str);
        if (result) {
            result.groups = buildGroups(result, this);
            var indices = result.indices;
            if (indices) indices.groups = buildGroups(indices, this);
        }
        return result;
    };
    WrappedRegExp.prototype[Symbol.replace] = function(str, substitution) {
        if (typeof substitution === "string") {
            var groups = _groups.get(this);
            return _super[Symbol.replace].call(this, str, substitution.replace(/\$<([^>]+)>/g, function(_, name) {
                var group = groups ? groups[name] : undefined;
                if (group === undefined) return "";
                return "$" + (Array.isArray(group) ? group.join("$") : group);
            }));
        }
        if (typeof substitution === "function") {
            var _this = this;
            return _super[Symbol.replace].call(this, str, function() {
                var args = arguments;
                if (typeof args[args.length - 1] !== "object") {
                    args = [].slice.call(args);
                    args.push(buildGroups(args, _this));
                }
                return substitution.apply(this, args);
            });
        }
        return _super[Symbol.replace].call(this, str, substitution);
    };
    function buildGroups(result, re) {
        var g = _groups.get(re);
        return Object.keys(g).reduce(function(groups, name) {
            var i = g[name];
            if (typeof i === "number") groups[name] = result[i];
            else {
                var k = 0;
                while(result[i[k]] === undefined && k + 1 < i.length)k++;
                groups[name] = result[i[k]];
            }
            return groups;
        }, Object.create(null));
    }
    return _wrap_reg_exp.apply(this, arguments);
}

/* ---- src/cases/swc.js ---- */
/*
 * What SWC ships for the same modern source: @swc/core 1.16's output for an ES5
 * target (scripts/reference-swc.mjs with REF=babel-cases or REF=babel-more),
 * pasted unchanged, run by the same driver loop as the Babel side. The build
 * wraps this file and src/swc-helpers.js in one function scope.
 */
var SWC = 'SWC';

addVariant('for-of', {
  name: SWC,
  helpers: [],
  run: function sumOf(list) {
    var total = 0;
    var _iteratorNormalCompletion = true, _didIteratorError = false, _iteratorError = undefined;
    try {
      for (var _iterator = list[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
        var n = _step.value;
        total += n;
      }
    } catch (err) {
      _didIteratorError = true;
      _iteratorError = err;
    } finally {
      try {
        if (!_iteratorNormalCompletion && _iterator.return != null) {
          _iterator.return();
        }
      } finally {
        if (_didIteratorError) {
          throw _iteratorError;
        }
      }
    }
    return total;
  },
});

addVariant('destructure', {
  name: SWC,
  helpers: [_sliced_to_array, _array_with_holes, _iterable_to_array_limit, _unsupported_iterable_to_array, _array_like_to_array, _non_iterable_rest],
  run: function weigh(pairs) {
    var total = 0;
    for (var i = 0; i < pairs.length; i++) {
      var _pairs_i = _sliced_to_array(pairs[i], 2), a = _pairs_i[0], b = _pairs_i[1];
      total += a * 2 + b;
    }
    return total;
  },
});

addVariant('map-entries', {
  name: SWC,
  helpers: [_sliced_to_array, _array_with_holes, _iterable_to_array_limit, _unsupported_iterable_to_array, _array_like_to_array, _non_iterable_rest],
  run: function mapTotal(map) {
    var total = 0;
    var _iteratorNormalCompletion = true, _didIteratorError = false, _iteratorError = undefined;
    try {
      for (var _iterator = map[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
        var _step_value = _sliced_to_array(_step.value, 2), key = _step_value[0], value = _step_value[1];
        total += key.length + value;
      }
    } catch (err) {
      _didIteratorError = true;
      _iteratorError = err;
    } finally {
      try {
        if (!_iteratorNormalCompletion && _iterator.return != null) {
          _iterator.return();
        }
      } finally {
        if (_didIteratorError) {
          throw _iteratorError;
        }
      }
    }
    return total;
  },
});

addVariant('loop-closure', {
  name: SWC,
  run: function run(n) {
    function makeGetters(n) {
      var _loop = function (i) {
        getters.push(function () {
          return i * 2;
        });
      };
      var getters = [];
      for (var i = 0; i < n; i++) _loop(i);
      return getters;
    }
    var getters = makeGetters(n);
    var total = 0;
    for (var i = 0; i < getters.length; i++) {
      total += getters[i]();
    }
    return total;
  },
});

addVariant('object-spread', {
  name: SWC,
  helpers: [_object_spread, _object_spread_props, ownKeys, _define_property],
  run: function withIds(items) {
    var out = [];
    for (var i = 0; i < items.length; i++) {
      out.push(_object_spread_props(_object_spread({}, items[i]), {
        id: i
      }));
    }
    return out;
  },
});

addVariant('state-spread', {
  name: SWC,
  helpers: [_object_spread, _object_spread_props, ownKeys, _define_property],
  run: function applyUpdates(state) {
    var count = 100;
    for (var i = 0; i < count; i++) {
      state = _object_spread_props(_object_spread({}, state), {
        ui: _object_spread_props(_object_spread({}, state.ui), {
          focusedCol: i % 8,
          focusedRow: i % 5
        })
      });
      state = _object_spread_props(_object_spread({}, state), {
        user: _object_spread_props(_object_spread({}, state.user), {
          settings: _object_spread_props(_object_spread({}, state.user.settings), {
            volume: 40 + i % 10
          })
        })
      });
      state = _object_spread_props(_object_spread({}, state), {
        player: _object_spread_props(_object_spread({}, state.player), {
          position: i * 0.5,
          isPlaying: i % 2 === 0
        })
      });
    }
    return state;
  },
});

var SPREAD_HELPERS = [_to_consumable_array, _array_without_holes, _iterable_to_array, _unsupported_iterable_to_array, _array_like_to_array, _non_iterable_spread];

addVariant('array-spread', {
  name: SWC,
  helpers: SPREAD_HELPERS,
  run: function appendAll(lists) {
    var total = 0;
    for (var i = 0; i < lists.length; i++) {
      var next = _to_consumable_array(lists[i]).concat([
        i
      ]);
      total += next.length;
    }
    return total;
  },
});

addVariant('call-spread', {
  name: SWC,
  helpers: SPREAD_HELPERS,
  run: function run(input) {
    function callAll(fn, argLists) {
      var total = 0;
      for (var i = 0; i < argLists.length; i++) {
        total += fn.apply(void 0, _to_consumable_array(argLists[i]));
      }
      return total;
    }
    return callAll(input.fn, input.argLists);
  },
});

addVariant('rest', {
  name: SWC,
  run: function run(list) {
    function sum() {
      for (var _len = arguments.length, nums = new Array(_len), _key = 0; _key < _len; _key++) {
        nums[_key] = arguments[_key];
      }
      var total = 0;
      for (var i = 0; i < nums.length; i++) {
        total += nums[i];
      }
      return total;
    }
    var total = 0;
    for (var i = 0; i + 2 < list.length; i += 3) {
      total += sum(list[i], list[i + 1], list[i + 2]);
    }
    return total;
  },
});

addVariant('default-params', {
  name: SWC,
  run: function run(list) {
    function scale(n) {
      var by = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 2, offset = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : 0;
      return n * by + offset;
    }
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      total += i % 2 ? scale(list[i]) : scale(list[i], 3, 1);
    }
    return total;
  },
});

var CLASS_HELPERS = [_class_call_check, _create_class, _defineProperties];

function swcDefinePoint() {
  var Point = /*#__PURE__*/ function() {
    "use strict";
    function Point(x, y) {
      _class_call_check(this, Point);
      this.x = x;
      this.y = y;
    }
    _create_class(Point, [
      {
        key: "length",
        value: function length() {
          return Math.sqrt(this.x * this.x + this.y * this.y);
        }
      }
    ]);
    return Point;
  }();
  return Point;
}
var SwcPoint = swcDefinePoint();

addVariant('class', {
  name: SWC,
  helpers: [swcDefinePoint].concat(CLASS_HELPERS),
  run: function run(count) {
    var total = 0;
    for (var i = 0; i < count; i++) {
      total += new SwcPoint(i, i + 1).length();
    }
    return total;
  },
});

function swcDefineCounter() {
  var Counter = /*#__PURE__*/ function() {
    "use strict";
    function Counter() {
      _class_call_check(this, Counter);
      _define_property(this, "count", 0);
      _define_property(this, "step", 1);
    }
    _create_class(Counter, [
      {
        key: "tick",
        value: function tick() {
          this.count += this.step;
          return this.count;
        }
      }
    ]);
    return Counter;
  }();
  return Counter;
}
var SwcCounter = swcDefineCounter();

addVariant('class-fields', {
  name: SWC,
  helpers: [swcDefineCounter, _define_property].concat(CLASS_HELPERS),
  run: function run(count) {
    var total = 0;
    for (var i = 0; i < count; i++) {
      total += new SwcCounter().tick();
    }
    return total;
  },
});

function swcDefineBox() {
  var _value = /*#__PURE__*/ new WeakMap();
  var Box = /*#__PURE__*/ function() {
    "use strict";
    function Box(value) {
      _class_call_check(this, Box);
      _class_private_field_init(this, _value, {
        writable: true,
        value: void 0
      });
      _class_private_field_set(this, _value, value);
    }
    _create_class(Box, [
      {
        key: "get",
        value: function get() {
          return _class_private_field_get(this, _value);
        }
      }
    ]);
    return Box;
  }();
  return Box;
}
var SwcBox = typeof WeakMap === 'function' ? swcDefineBox() : null;

addVariant('private-fields', {
  name: SWC,
  helpers: [swcDefineBox, _class_private_field_init, _check_private_redeclaration, _class_private_field_set, _class_private_field_get, _class_extract_field_descriptor, _class_apply_descriptor_get, _class_apply_descriptor_set].concat(CLASS_HELPERS),
  run: function run(count) {
    var total = 0;
    for (var i = 0; i < count; i++) {
      total += new SwcBox(i).get();
    }
    return total;
  },
});

function swcDefineTemperature() {
  var Temperature = /*#__PURE__*/ function() {
    "use strict";
    function Temperature(celsius) {
      _class_call_check(this, Temperature);
      this.celsius = celsius;
    }
    _create_class(Temperature, [
      {
        key: "fahrenheit",
        get: function get() {
          return this.celsius * 1.8 + 32;
        }
      }
    ]);
    return Temperature;
  }();
  return Temperature;
}
var SwcTemperature = swcDefineTemperature();

addVariant('getters', {
  name: SWC,
  helpers: [swcDefineTemperature].concat(CLASS_HELPERS),
  run: (function () {
    // Instances made once, as on the Babel side; read every run.
    var temps = null;
    return function run(input) {
      if (!temps) {
        temps = [];
        for (var i = 0; i < input.temps.length; i++) {
          temps.push(new SwcTemperature(i));
        }
      }
      var total = 0;
      for (var j = 0; j < temps.length; j++) {
        total += temps[j].fahrenheit;
      }
      return total;
    };
  })(),
});

addVariant('template', {
  name: SWC,
  run: function run(words) {
    function label(name, count) {
      return "".concat(name, ": ").concat(count, " items");
    }
    var total = 0;
    for (var i = 0; i < words.length; i++) {
      total += label(words[i], i).length;
    }
    return total;
  },
});

addVariant('computed-key', {
  name: SWC,
  helpers: [_define_property],
  run: function run(words) {
    function keyed(key, value) {
      var _obj;
      return _obj = {}, _define_property(_obj, key, value), _define_property(_obj, "kind", 'row'), _obj;
    }
    var out = [];
    for (var i = 0; i < words.length; i++) {
      out.push(keyed(words[i], i));
    }
    return out;
  },
});

addVariant('optional-chaining', {
  name: SWC,
  run: function run(list) {
    function depth(o) {
      var _ref;
      var _o_a;
      return (_ref = o === null || o === void 0 ? void 0 : (_o_a = o.a) === null || _o_a === void 0 ? void 0 : _o_a.b) !== null && _ref !== void 0 ? _ref : 0;
    }
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      total += depth(list[i]);
    }
    return total;
  },
});

function swcDefineAddLater() {
  function addLater(a, b) {
    return _async_to_generator(function() {
      var x, y;
      return _ts_generator(this, function(_state) {
        switch (_state.label) {
          case 0:
            return [
              4,
              a
            ];
          case 1:
            x = _state.sent();
            return [
              4,
              b
            ];
          case 2:
            y = _state.sent();
            return [
              2,
              x + y
            ];
        }
      });
    })();
  }
  return addLater;
}
var swcAddLater = swcDefineAddLater();

addVariant('async-await', {
  name: SWC,
  helpers: [swcDefineAddLater, _async_to_generator, asyncGeneratorStep, _ts_generator],
  run: function run(n, done) {
    swcAddLater(n, 2).then(done);
  },
});

function swcDefineRange() {
  function range(n) {
    var i;
    return _ts_generator(this, function(_state) {
      switch (_state.label) {
        case 0:
          i = 0;
          _state.label = 1;
        case 1:
          if (!(i < n)) return [
            3,
            4
          ];
          return [
            4,
            i
          ];
        case 2:
          _state.sent();
          _state.label = 3;
        case 3:
          i++;
          return [
            3,
            1
          ];
        case 4:
          return [
            2
          ];
      }
    });
  }
  return range;
}
var swcRange = swcDefineRange();

addVariant('generator', {
  name: SWC,
  helpers: [swcDefineRange, _ts_generator],
  run: function run(n) {
    var total = 0;
    var iterator = swcRange(n);
    var step;
    while (!(step = iterator.next()).done) {
      total += step.value;
    }
    return total;
  },
});

function swcDefinePoster() {
  var Tile = /*#__PURE__*/ function() {
    "use strict";
    function Tile(id) {
      _class_call_check(this, Tile);
      this.id = id;
    }
    _create_class(Tile, [
      {
        key: "render",
        value: function render() {
          return this.id;
        }
      }
    ]);
    return Tile;
  }();
  var Poster = /*#__PURE__*/ function(Tile) {
    "use strict";
    _inherits(Poster, Tile);
    function Poster(id, src) {
      _class_call_check(this, Poster);
      var _this;
      _this = _call_super(this, Poster, [
        id
      ]);
      _this.src = src;
      return _this;
    }
    _create_class(Poster, [
      {
        key: "render",
        value: function render() {
          return _get(_get_prototype_of(Poster.prototype), "render", this).call(this) + this.src.length;
        }
      }
    ]);
    return Poster;
  }(Tile);
  return Poster;
}
var SwcPoster = swcDefinePoster();

addVariant('class-extends', {
  name: SWC,
  helpers: [swcDefinePoster, _call_super, _get_prototype_of, _possible_constructor_return, _assert_this_initialized, _type_of, _is_native_reflect_construct, _get, _super_prop_base, _inherits, _set_prototype_of].concat(CLASS_HELPERS),
  run: function run(count) {
    var total = 0;
    for (var i = 0; i < count; i++) {
      total += new SwcPoster(i, 'poster-' + (i % 10)).render();
    }
    return total;
  },
});

function swcDefineCard() {
  var Card = function Card() {
    "use strict";
    var _this = this;
    _class_call_check(this, Card);
    _define_property(this, "isFocused", false);
    _define_property(this, "onFocus", function() {
      _this.isFocused = true;
    });
  };
  return Card;
}
var SwcCard = swcDefineCard();

addVariant('arrow-fields', {
  name: SWC,
  helpers: [swcDefineCard, _define_property, _class_call_check],
  run: function run(count) {
    var focused = 0;
    for (var i = 0; i < count; i++) {
      var card = new SwcCard();
      if (i % 2) {
        card.onFocus();
      }
      focused += card.isFocused ? 1 : 0;
    }
    return focused;
  },
});

function swcDefineSlider() {
  var _max = /*#__PURE__*/ new WeakMap(), _clamp = /*#__PURE__*/ new WeakSet();
  var Slider = /*#__PURE__*/ function() {
    "use strict";
    function Slider() {
      _class_call_check(this, Slider);
      _class_private_method_init(this, _clamp);
      _class_private_field_init(this, _max, {
        writable: true,
        value: 100
      });
    }
    _create_class(Slider, [
      {
        key: "set",
        value: function set(value) {
          return _class_private_method_get(this, _clamp, clamp).call(this, value);
        }
      }
    ]);
    return Slider;
  }();
  function clamp(value) {
    return value > _class_private_field_get(this, _max) ? _class_private_field_get(this, _max) : value;
  }
  return Slider;
}
var SwcSlider = typeof WeakSet === 'function' ? swcDefineSlider() : null;

addVariant('private-methods', {
  name: SWC,
  helpers: [swcDefineSlider, _class_private_method_init, _class_private_method_get, _class_private_field_init, _check_private_redeclaration, _class_private_field_get, _class_extract_field_descriptor, _class_apply_descriptor_get].concat(CLASS_HELPERS),
  run: function run(list) {
    var slider = new SwcSlider();
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      total += slider.set(list[i]);
    }
    return total;
  },
});

addVariant('object-rest', {
  name: SWC,
  helpers: [_object_without_properties, _object_without_properties_loose],
  run: function run(list) {
    function splitProps(props) {
      var children = props.children, onSelect = props.onSelect, rest = _object_without_properties(props, [
        "children",
        "onSelect"
      ]);
      return rest;
    }
    var out = [];
    for (var i = 0; i < list.length; i++) {
      out.push(splitProps(list[i]));
    }
    return out;
  },
});

addVariant('emitter', {
  name: SWC,
  helpers: SPREAD_HELPERS,
  run: function run(input) {
    function emit(listeners, type) {
      for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
        args[_key - 2] = arguments[_key];
      }
      listeners.forEach(function(fn) {
        return fn.apply(void 0, [
          type
        ].concat(_to_consumable_array(args)));
      });
    }
    input.total.n = 0;
    for (var i = 0; i < 200; i++) {
      emit(input.listeners, 'focus', i % 5, i % 8);
    }
    return input.total.n;
  },
});

addVariant('set-dedupe', {
  name: SWC,
  helpers: SPREAD_HELPERS,
  run: function run(list) {
    return _to_consumable_array(new Set(list));
  },
});

function SwcCoordinate(x, y) {
  this.x = x;
  this.y = y;
}

addVariant('new-spread', {
  name: SWC,
  helpers: [_construct, _is_native_reflect_construct, _set_prototype_of].concat(SPREAD_HELPERS),
  run: function run(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      var point = _construct(SwcCoordinate, _to_consumable_array(list[i]));
      total += point.x + point.y;
    }
    return total;
  },
});

addVariant('named-groups', {
  name: SWC,
  helpers: [_wrap_reg_exp, _inherits, _set_prototype_of, _get_prototype_of],
  run: function run(list) {
    function year(text) {
      var match = _wrap_reg_exp(/(\d{4})-(\d{2})/, {
        year: 1,
        month: 2
      }, "(?<year>\\d{4})-(?<month>\\d{2})").exec(text);
      return match.groups.year;
    }
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      total += +year(list[i]);
    }
    return total;
  },
});

// SWC keeps the u flag, so this line throws on engines without it (Chrome < 50, Safari < 10).
addVariant('unicode-property', {
  name: SWC,
  run: function run(words) {
    function isWord(text) {
      return RegExp("^[\\u0041-\\u005A\\u0061-\\u007A\\u00AA\\u00B5\\u00BA\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02C1\\u02C6-\\u02D1\\u02E0-\\u02E4\\u02EC\\u02EE\\u0370-\\u0374\\u0376-\\u0377\\u037A-\\u037D\\u037F\\u0386\\u0388-\\u038A\\u038C\\u038E-\\u03A1\\u03A3-\\u03F5\\u03F7-\\u0481\\u048A-\\u052F\\u0531-\\u0556\\u0559\\u0560-\\u0588\\u05D0-\\u05EA\\u05EF-\\u05F2\\u0620-\\u064A\\u066E-\\u066F\\u0671-\\u06D3\\u06D5\\u06E5-\\u06E6\\u06EE-\\u06EF\\u06FA-\\u06FC\\u06FF\\u0710\\u0712-\\u072F\\u074D-\\u07A5\\u07B1\\u07CA-\\u07EA\\u07F4-\\u07F5\\u07FA\\u0800-\\u0815\\u081A\\u0824\\u0828\\u0840-\\u0858\\u0860-\\u086A\\u0870-\\u0887\\u0889-\\u088F\\u08A0-\\u08C9\\u0904-\\u0939\\u093D\\u0950\\u0958-\\u0961\\u0971-\\u0980\\u0985-\\u098C\\u098F-\\u0990\\u0993-\\u09A8\\u09AA-\\u09B0\\u09B2\\u09B6-\\u09B9\\u09BD\\u09CE\\u09DC-\\u09DD\\u09DF-\\u09E1\\u09F0-\\u09F1\\u09FC\\u0A05-\\u0A0A\\u0A0F-\\u0A10\\u0A13-\\u0A28\\u0A2A-\\u0A30\\u0A32-\\u0A33\\u0A35-\\u0A36\\u0A38-\\u0A39\\u0A59-\\u0A5C\\u0A5E\\u0A72-\\u0A74\\u0A85-\\u0A8D\\u0A8F-\\u0A91\\u0A93-\\u0AA8\\u0AAA-\\u0AB0\\u0AB2-\\u0AB3\\u0AB5-\\u0AB9\\u0ABD\\u0AD0\\u0AE0-\\u0AE1\\u0AF9\\u0B05-\\u0B0C\\u0B0F-\\u0B10\\u0B13-\\u0B28\\u0B2A-\\u0B30\\u0B32-\\u0B33\\u0B35-\\u0B39\\u0B3D\\u0B5C-\\u0B5D\\u0B5F-\\u0B61\\u0B71\\u0B83\\u0B85-\\u0B8A\\u0B8E-\\u0B90\\u0B92-\\u0B95\\u0B99-\\u0B9A\\u0B9C\\u0B9E-\\u0B9F\\u0BA3-\\u0BA4\\u0BA8-\\u0BAA\\u0BAE-\\u0BB9\\u0BD0\\u0C05-\\u0C0C\\u0C0E-\\u0C10\\u0C12-\\u0C28\\u0C2A-\\u0C39\\u0C3D\\u0C58-\\u0C5A\\u0C5C-\\u0C5D\\u0C60-\\u0C61\\u0C80\\u0C85-\\u0C8C\\u0C8E-\\u0C90\\u0C92-\\u0CA8\\u0CAA-\\u0CB3\\u0CB5-\\u0CB9\\u0CBD\\u0CDC-\\u0CDE\\u0CE0-\\u0CE1\\u0CF1-\\u0CF2\\u0D04-\\u0D0C\\u0D0E-\\u0D10\\u0D12-\\u0D3A\\u0D3D\\u0D4E\\u0D54-\\u0D56\\u0D5F-\\u0D61\\u0D7A-\\u0D7F\\u0D85-\\u0D96\\u0D9A-\\u0DB1\\u0DB3-\\u0DBB\\u0DBD\\u0DC0-\\u0DC6\\u0E01-\\u0E30\\u0E32-\\u0E33\\u0E40-\\u0E46\\u0E81-\\u0E82\\u0E84\\u0E86-\\u0E8A\\u0E8C-\\u0EA3\\u0EA5\\u0EA7-\\u0EB0\\u0EB2-\\u0EB3\\u0EBD\\u0EC0-\\u0EC4\\u0EC6\\u0EDC-\\u0EDF\\u0F00\\u0F40-\\u0F47\\u0F49-\\u0F6C\\u0F88-\\u0F8C\\u1000-\\u102A\\u103F\\u1050-\\u1055\\u105A-\\u105D\\u1061\\u1065-\\u1066\\u106E-\\u1070\\u1075-\\u1081\\u108E\\u10A0-\\u10C5\\u10C7\\u10CD\\u10D0-\\u10FA\\u10FC-\\u1248\\u124A-\\u124D\\u1250-\\u1256\\u1258\\u125A-\\u125D\\u1260-\\u1288\\u128A-\\u128D\\u1290-\\u12B0\\u12B2-\\u12B5\\u12B8-\\u12BE\\u12C0\\u12C2-\\u12C5\\u12C8-\\u12D6\\u12D8-\\u1310\\u1312-\\u1315\\u1318-\\u135A\\u1380-\\u138F\\u13A0-\\u13F5\\u13F8-\\u13FD\\u1401-\\u166C\\u166F-\\u167F\\u1681-\\u169A\\u16A0-\\u16EA\\u16F1-\\u16F8\\u1700-\\u1711\\u171F-\\u1731\\u1740-\\u1751\\u1760-\\u176C\\u176E-\\u1770\\u1780-\\u17B3\\u17D7\\u17DC\\u1820-\\u1878\\u1880-\\u1884\\u1887-\\u18A8\\u18AA\\u18B0-\\u18F5\\u1900-\\u191E\\u1950-\\u196D\\u1970-\\u1974\\u1980-\\u19AB\\u19B0-\\u19C9\\u1A00-\\u1A16\\u1A20-\\u1A54\\u1AA7\\u1B05-\\u1B33\\u1B45-\\u1B4C\\u1B83-\\u1BA0\\u1BAE-\\u1BAF\\u1BBA-\\u1BE5\\u1C00-\\u1C23\\u1C4D-\\u1C4F\\u1C5A-\\u1C7D\\u1C80-\\u1C8A\\u1C90-\\u1CBA\\u1CBD-\\u1CBF\\u1CE9-\\u1CEC\\u1CEE-\\u1CF3\\u1CF5-\\u1CF6\\u1CFA\\u1D00-\\u1DBF\\u1E00-\\u1F15\\u1F18-\\u1F1D\\u1F20-\\u1F45\\u1F48-\\u1F4D\\u1F50-\\u1F57\\u1F59\\u1F5B\\u1F5D\\u1F5F-\\u1F7D\\u1F80-\\u1FB4\\u1FB6-\\u1FBC\\u1FBE\\u1FC2-\\u1FC4\\u1FC6-\\u1FCC\\u1FD0-\\u1FD3\\u1FD6-\\u1FDB\\u1FE0-\\u1FEC\\u1FF2-\\u1FF4\\u1FF6-\\u1FFC\\u2071\\u207F\\u2090-\\u209C\\u2102\\u2107\\u210A-\\u2113\\u2115\\u2119-\\u211D\\u2124\\u2126\\u2128\\u212A-\\u212D\\u212F-\\u2139\\u213C-\\u213F\\u2145-\\u2149\\u214E\\u2183-\\u2184\\u2C00-\\u2CE4\\u2CEB-\\u2CEE\\u2CF2-\\u2CF3\\u2D00-\\u2D25\\u2D27\\u2D2D\\u2D30-\\u2D67\\u2D6F\\u2D80-\\u2D96\\u2DA0-\\u2DA6\\u2DA8-\\u2DAE\\u2DB0-\\u2DB6\\u2DB8-\\u2DBE\\u2DC0-\\u2DC6\\u2DC8-\\u2DCE\\u2DD0-\\u2DD6\\u2DD8-\\u2DDE\\u2E2F\\u3005-\\u3006\\u3031-\\u3035\\u303B-\\u303C\\u3041-\\u3096\\u309D-\\u309F\\u30A1-\\u30FA\\u30FC-\\u30FF\\u3105-\\u312F\\u3131-\\u318E\\u31A0-\\u31BF\\u31F0-\\u31FF\\u3400-\\u4DBF\\u4E00-\\uA48C\\uA4D0-\\uA4FD\\uA500-\\uA60C\\uA610-\\uA61F\\uA62A-\\uA62B\\uA640-\\uA66E\\uA67F-\\uA69D\\uA6A0-\\uA6E5\\uA717-\\uA71F\\uA722-\\uA788\\uA78B-\\uA7DC\\uA7F1-\\uA801\\uA803-\\uA805\\uA807-\\uA80A\\uA80C-\\uA822\\uA840-\\uA873\\uA882-\\uA8B3\\uA8F2-\\uA8F7\\uA8FB\\uA8FD-\\uA8FE\\uA90A-\\uA925\\uA930-\\uA946\\uA960-\\uA97C\\uA984-\\uA9B2\\uA9CF\\uA9E0-\\uA9E4\\uA9E6-\\uA9EF\\uA9FA-\\uA9FE\\uAA00-\\uAA28\\uAA40-\\uAA42\\uAA44-\\uAA4B\\uAA60-\\uAA76\\uAA7A\\uAA7E-\\uAAAF\\uAAB1\\uAAB5-\\uAAB6\\uAAB9-\\uAABD\\uAAC0\\uAAC2\\uAADB-\\uAADD\\uAAE0-\\uAAEA\\uAAF2-\\uAAF4\\uAB01-\\uAB06\\uAB09-\\uAB0E\\uAB11-\\uAB16\\uAB20-\\uAB26\\uAB28-\\uAB2E\\uAB30-\\uAB5A\\uAB5C-\\uAB69\\uAB70-\\uABE2\\uAC00-\\uD7A3\\uD7B0-\\uD7C6\\uD7CB-\\uD7FB\\uF900-\\uFA6D\\uFA70-\\uFAD9\\uFB00-\\uFB06\\uFB13-\\uFB17\\uFB1D\\uFB1F-\\uFB28\\uFB2A-\\uFB36\\uFB38-\\uFB3C\\uFB3E\\uFB40-\\uFB41\\uFB43-\\uFB44\\uFB46-\\uFBB1\\uFBD3-\\uFD3D\\uFD50-\\uFD8F\\uFD92-\\uFDC7\\uFDF0-\\uFDFB\\uFE70-\\uFE74\\uFE76-\\uFEFC\\uFF21-\\uFF3A\\uFF41-\\uFF5A\\uFF66-\\uFFBE\\uFFC2-\\uFFC7\\uFFCA-\\uFFCF\\uFFD2-\\uFFD7\\uFFDA-\\uFFDC\\u{10000}-\\u{1000B}\\u{1000D}-\\u{10026}\\u{10028}-\\u{1003A}\\u{1003C}-\\u{1003D}\\u{1003F}-\\u{1004D}\\u{10050}-\\u{1005D}\\u{10080}-\\u{100FA}\\u{10280}-\\u{1029C}\\u{102A0}-\\u{102D0}\\u{10300}-\\u{1031F}\\u{1032D}-\\u{10340}\\u{10342}-\\u{10349}\\u{10350}-\\u{10375}\\u{10380}-\\u{1039D}\\u{103A0}-\\u{103C3}\\u{103C8}-\\u{103CF}\\u{10400}-\\u{1049D}\\u{104B0}-\\u{104D3}\\u{104D8}-\\u{104FB}\\u{10500}-\\u{10527}\\u{10530}-\\u{10563}\\u{10570}-\\u{1057A}\\u{1057C}-\\u{1058A}\\u{1058C}-\\u{10592}\\u{10594}-\\u{10595}\\u{10597}-\\u{105A1}\\u{105A3}-\\u{105B1}\\u{105B3}-\\u{105B9}\\u{105BB}-\\u{105BC}\\u{105C0}-\\u{105F3}\\u{10600}-\\u{10736}\\u{10740}-\\u{10755}\\u{10760}-\\u{10767}\\u{10780}-\\u{10785}\\u{10787}-\\u{107B0}\\u{107B2}-\\u{107BA}\\u{10800}-\\u{10805}\\u{10808}\\u{1080A}-\\u{10835}\\u{10837}-\\u{10838}\\u{1083C}\\u{1083F}-\\u{10855}\\u{10860}-\\u{10876}\\u{10880}-\\u{1089E}\\u{108E0}-\\u{108F2}\\u{108F4}-\\u{108F5}\\u{10900}-\\u{10915}\\u{10920}-\\u{10939}\\u{10940}-\\u{10959}\\u{10980}-\\u{109B7}\\u{109BE}-\\u{109BF}\\u{10A00}\\u{10A10}-\\u{10A13}\\u{10A15}-\\u{10A17}\\u{10A19}-\\u{10A35}\\u{10A60}-\\u{10A7C}\\u{10A80}-\\u{10A9C}\\u{10AC0}-\\u{10AC7}\\u{10AC9}-\\u{10AE4}\\u{10B00}-\\u{10B35}\\u{10B40}-\\u{10B55}\\u{10B60}-\\u{10B72}\\u{10B80}-\\u{10B91}\\u{10C00}-\\u{10C48}\\u{10C80}-\\u{10CB2}\\u{10CC0}-\\u{10CF2}\\u{10D00}-\\u{10D23}\\u{10D4A}-\\u{10D65}\\u{10D6F}-\\u{10D85}\\u{10E80}-\\u{10EA9}\\u{10EB0}-\\u{10EB1}\\u{10EC2}-\\u{10EC7}\\u{10F00}-\\u{10F1C}\\u{10F27}\\u{10F30}-\\u{10F45}\\u{10F70}-\\u{10F81}\\u{10FB0}-\\u{10FC4}\\u{10FE0}-\\u{10FF6}\\u{11003}-\\u{11037}\\u{11071}-\\u{11072}\\u{11075}\\u{11083}-\\u{110AF}\\u{110D0}-\\u{110E8}\\u{11103}-\\u{11126}\\u{11144}\\u{11147}\\u{11150}-\\u{11172}\\u{11176}\\u{11183}-\\u{111B2}\\u{111C1}-\\u{111C4}\\u{111DA}\\u{111DC}\\u{11200}-\\u{11211}\\u{11213}-\\u{1122B}\\u{1123F}-\\u{11240}\\u{11280}-\\u{11286}\\u{11288}\\u{1128A}-\\u{1128D}\\u{1128F}-\\u{1129D}\\u{1129F}-\\u{112A8}\\u{112B0}-\\u{112DE}\\u{11305}-\\u{1130C}\\u{1130F}-\\u{11310}\\u{11313}-\\u{11328}\\u{1132A}-\\u{11330}\\u{11332}-\\u{11333}\\u{11335}-\\u{11339}\\u{1133D}\\u{11350}\\u{1135D}-\\u{11361}\\u{11380}-\\u{11389}\\u{1138B}\\u{1138E}\\u{11390}-\\u{113B5}\\u{113B7}\\u{113D1}\\u{113D3}\\u{11400}-\\u{11434}\\u{11447}-\\u{1144A}\\u{1145F}-\\u{11461}\\u{11480}-\\u{114AF}\\u{114C4}-\\u{114C5}\\u{114C7}\\u{11580}-\\u{115AE}\\u{115D8}-\\u{115DB}\\u{11600}-\\u{1162F}\\u{11644}\\u{11680}-\\u{116AA}\\u{116B8}\\u{11700}-\\u{1171A}\\u{11740}-\\u{11746}\\u{11800}-\\u{1182B}\\u{118A0}-\\u{118DF}\\u{118FF}-\\u{11906}\\u{11909}\\u{1190C}-\\u{11913}\\u{11915}-\\u{11916}\\u{11918}-\\u{1192F}\\u{1193F}\\u{11941}\\u{119A0}-\\u{119A7}\\u{119AA}-\\u{119D0}\\u{119E1}\\u{119E3}\\u{11A00}\\u{11A0B}-\\u{11A32}\\u{11A3A}\\u{11A50}\\u{11A5C}-\\u{11A89}\\u{11A9D}\\u{11AB0}-\\u{11AF8}\\u{11BC0}-\\u{11BE0}\\u{11C00}-\\u{11C08}\\u{11C0A}-\\u{11C2E}\\u{11C40}\\u{11C72}-\\u{11C8F}\\u{11D00}-\\u{11D06}\\u{11D08}-\\u{11D09}\\u{11D0B}-\\u{11D30}\\u{11D46}\\u{11D60}-\\u{11D65}\\u{11D67}-\\u{11D68}\\u{11D6A}-\\u{11D89}\\u{11D98}\\u{11DB0}-\\u{11DDB}\\u{11EE0}-\\u{11EF2}\\u{11F02}\\u{11F04}-\\u{11F10}\\u{11F12}-\\u{11F33}\\u{11FB0}\\u{12000}-\\u{12399}\\u{12480}-\\u{12543}\\u{12F90}-\\u{12FF0}\\u{13000}-\\u{1342F}\\u{13441}-\\u{13446}\\u{13460}-\\u{143FA}\\u{14400}-\\u{14646}\\u{16100}-\\u{1611D}\\u{16800}-\\u{16A38}\\u{16A40}-\\u{16A5E}\\u{16A70}-\\u{16ABE}\\u{16AD0}-\\u{16AED}\\u{16B00}-\\u{16B2F}\\u{16B40}-\\u{16B43}\\u{16B63}-\\u{16B77}\\u{16B7D}-\\u{16B8F}\\u{16D40}-\\u{16D6C}\\u{16E40}-\\u{16E7F}\\u{16EA0}-\\u{16EB8}\\u{16EBB}-\\u{16ED3}\\u{16F00}-\\u{16F4A}\\u{16F50}\\u{16F93}-\\u{16F9F}\\u{16FE0}-\\u{16FE1}\\u{16FE3}\\u{16FF2}-\\u{16FF3}\\u{17000}-\\u{18CD5}\\u{18CFF}-\\u{18D1E}\\u{18D80}-\\u{18DF2}\\u{1AFF0}-\\u{1AFF3}\\u{1AFF5}-\\u{1AFFB}\\u{1AFFD}-\\u{1AFFE}\\u{1B000}-\\u{1B122}\\u{1B132}\\u{1B150}-\\u{1B152}\\u{1B155}\\u{1B164}-\\u{1B167}\\u{1B170}-\\u{1B2FB}\\u{1BC00}-\\u{1BC6A}\\u{1BC70}-\\u{1BC7C}\\u{1BC80}-\\u{1BC88}\\u{1BC90}-\\u{1BC99}\\u{1D400}-\\u{1D454}\\u{1D456}-\\u{1D49C}\\u{1D49E}-\\u{1D49F}\\u{1D4A2}\\u{1D4A5}-\\u{1D4A6}\\u{1D4A9}-\\u{1D4AC}\\u{1D4AE}-\\u{1D4B9}\\u{1D4BB}\\u{1D4BD}-\\u{1D4C3}\\u{1D4C5}-\\u{1D505}\\u{1D507}-\\u{1D50A}\\u{1D50D}-\\u{1D514}\\u{1D516}-\\u{1D51C}\\u{1D51E}-\\u{1D539}\\u{1D53B}-\\u{1D53E}\\u{1D540}-\\u{1D544}\\u{1D546}\\u{1D54A}-\\u{1D550}\\u{1D552}-\\u{1D6A5}\\u{1D6A8}-\\u{1D6C0}\\u{1D6C2}-\\u{1D6DA}\\u{1D6DC}-\\u{1D6FA}\\u{1D6FC}-\\u{1D714}\\u{1D716}-\\u{1D734}\\u{1D736}-\\u{1D74E}\\u{1D750}-\\u{1D76E}\\u{1D770}-\\u{1D788}\\u{1D78A}-\\u{1D7A8}\\u{1D7AA}-\\u{1D7C2}\\u{1D7C4}-\\u{1D7CB}\\u{1DF00}-\\u{1DF1E}\\u{1DF25}-\\u{1DF2A}\\u{1E030}-\\u{1E06D}\\u{1E100}-\\u{1E12C}\\u{1E137}-\\u{1E13D}\\u{1E14E}\\u{1E290}-\\u{1E2AD}\\u{1E2C0}-\\u{1E2EB}\\u{1E4D0}-\\u{1E4EB}\\u{1E5D0}-\\u{1E5ED}\\u{1E5F0}\\u{1E6C0}-\\u{1E6DE}\\u{1E6E0}-\\u{1E6E2}\\u{1E6E4}-\\u{1E6E5}\\u{1E6E7}-\\u{1E6ED}\\u{1E6F0}-\\u{1E6F4}\\u{1E6FE}-\\u{1E6FF}\\u{1E7E0}-\\u{1E7E6}\\u{1E7E8}-\\u{1E7EB}\\u{1E7ED}-\\u{1E7EE}\\u{1E7F0}-\\u{1E7FE}\\u{1E800}-\\u{1E8C4}\\u{1E900}-\\u{1E943}\\u{1E94B}\\u{1EE00}-\\u{1EE03}\\u{1EE05}-\\u{1EE1F}\\u{1EE21}-\\u{1EE22}\\u{1EE24}\\u{1EE27}\\u{1EE29}-\\u{1EE32}\\u{1EE34}-\\u{1EE37}\\u{1EE39}\\u{1EE3B}\\u{1EE42}\\u{1EE47}\\u{1EE49}\\u{1EE4B}\\u{1EE4D}-\\u{1EE4F}\\u{1EE51}-\\u{1EE52}\\u{1EE54}\\u{1EE57}\\u{1EE59}\\u{1EE5B}\\u{1EE5D}\\u{1EE5F}\\u{1EE61}-\\u{1EE62}\\u{1EE64}\\u{1EE67}-\\u{1EE6A}\\u{1EE6C}-\\u{1EE72}\\u{1EE74}-\\u{1EE77}\\u{1EE79}-\\u{1EE7C}\\u{1EE7E}\\u{1EE80}-\\u{1EE89}\\u{1EE8B}-\\u{1EE9B}\\u{1EEA1}-\\u{1EEA3}\\u{1EEA5}-\\u{1EEA9}\\u{1EEAB}-\\u{1EEBB}\\u{20000}-\\u{2A6DF}\\u{2A700}-\\u{2B81D}\\u{2B820}-\\u{2CEAD}\\u{2CEB0}-\\u{2EBE0}\\u{2EBF0}-\\u{2EE5D}\\u{2F800}-\\u{2FA1D}\\u{30000}-\\u{3134A}\\u{31350}-\\u{33479}]+$", "u").test(text);
    }
    var count = 0;
    for (var i = 0; i < words.length; i++) {
      if (isWord(words[i])) {
        count++;
      }
    }
    return count;
  },
});

addVariant('exponent', {
  name: SWC,
  run: function run(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      total += Math.pow(list[i], 2);
    }
    return total;
  },
});

addVariant('optional-call', {
  name: SWC,
  run: function run(list) {
    function notify(handlers, item) {
      var _handlers_onFocus;
      return (_handlers_onFocus = handlers.onFocus) === null || _handlers_onFocus === void 0 ? void 0 : _handlers_onFocus.call(handlers, item);
    }
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      total += notify(list[i], 1) || 0;
    }
    return total;
  },
});

addVariant('entries-destructure', {
  name: SWC,
  helpers: [_sliced_to_array, _array_with_holes, _iterable_to_array_limit, _unsupported_iterable_to_array, _array_like_to_array, _non_iterable_rest],
  run: function run(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      // Object.entries here is core-js's, as on an engine without it (Chrome < 54).
      var sums = coreJs.entries(list[i]).map(function(param) {
        var _param = _sliced_to_array(param, 2), key = _param[0], value = _param[1];
        return key.length + value;
      });
      total += sums.length + sums[0];
    }
    return total;
  },
});

addVariant('string-spread', {
  name: SWC,
  helpers: SPREAD_HELPERS,
  run: function run(words) {
    var total = 0;
    for (var i = 0; i < words.length; i++) {
      total += _to_consumable_array(words[i]).length;
    }
    return total;
  },
});

})();
/* ---- src/cases/corejs.js ---- */
/*
 * What core-js ships. The slow side calls the core-js 3.47 polyfill (rebuilt
 * call-for-call in src/core-js.js) exactly as the patched method would run on
 * an engine that lacks it: `list.includes(x)` there is `coreJs.includes.call(list, x)`.
 * The fast side is the ES5 way to write the same thing.
 */
(function () {
  registerCase({
    id: 'array-includes',
    group: 'corejs',
    title: 'list.includes(x)',
    why: 'The polyfill coerces the list, its length and the start index through five helpers before it loops.',
    write: 'if (ids.includes(id)) { found++; }',
    helpers: [coreJs.includes],
    setup: function () {
      return { list: data.numbers(200), wanted: data.numbers(60) };
    },
    slow: function run(input) {
      var found = 0;
      for (var i = 0; i < input.wanted.length; i++) {
        if (coreJs.includes.call(input.list, input.wanted[i] + (i % 2))) {
          found++;
        }
      }
      return found;
    },
    fast: function run(input) {
      var found = 0;
      for (var i = 0; i < input.wanted.length; i++) {
        if (input.list.indexOf(input.wanted[i] + (i % 2)) !== -1) {
          found++;
        }
      }
      return found;
    },
  });

  registerCase({
    id: 'array-from',
    group: 'corejs',
    title: 'Array.from(list)',
    why: 'Copies element by element through createProperty, which is Object.defineProperty with checks, per element.',
    write: 'const copy = Array.from(list);',
    helpers: [coreJs.from],
    setup: function () {
      return data.numbers(300);
    },
    slow: function run(list) {
      return coreJs.from.call(Array, list);
    },
    fast: function run(list) {
      return list.slice();
    },
  });

  registerCase({
    id: 'array-from-length',
    group: 'corejs',
    title: 'Array.from({ length: n }, (_, i) => i * 2)',
    why: 'Binds the callback, defines every element with Object.defineProperty, and below Chrome 49 checks Array is a constructor by stringifying it and running a RegExp over the source, every call.',
    write: 'const evens = Array.from({ length: n }, (_, i) => i * 2);',
    helpers: [coreJs.from],
    setup: function () {
      return 200;
    },
    slow: function run(n) {
      return coreJs.from.call(Array, { length: n }, function (_, i) {
        return i * 2;
      });
    },
    fast: function run(n) {
      var evens = [];
      for (var i = 0; i < n; i++) {
        evens.push(i * 2);
      }
      return evens;
    },
  });

  registerCase({
    id: 'object-assign',
    group: 'corejs',
    title: 'Object.assign({}, item)',
    why: 'Gathers keys and symbols, then checks each key is enumerable with an uncurried call before copying.',
    write: 'const copy = Object.assign({}, items[i]);',
    helpers: [coreJs.assign],
    setup: function () {
      return data.items(150);
    },
    slow: function run(items) {
      var out = [];
      for (var i = 0; i < items.length; i++) {
        out.push(coreJs.assign({}, items[i]));
      }
      return out;
    },
    fast: function run(items) {
      var out = [];
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var copy = {};
        for (var key in item) {
          if (Object.prototype.hasOwnProperty.call(item, key)) {
            copy[key] = item[key];
          }
        }
        out.push(copy);
      }
      return out;
    },
  });

  registerCase({
    id: 'object-entries',
    group: 'corejs',
    title: 'Object.entries(obj) in a loop',
    why: 'Builds a [key, value] array per property, through uncurried push and propertyIsEnumerable calls.',
    write: 'for (const [key, value] of Object.entries(item)) { ... }',
    helpers: [coreJs.entries],
    setup: function () {
      return data.items(100);
    },
    slow: function run(items) {
      var total = 0;
      for (var i = 0; i < items.length; i++) {
        var entries = coreJs.entries(items[i]);
        for (var j = 0; j < entries.length; j++) {
          total += entries[j][0].length + (typeof entries[j][1] === 'number' ? entries[j][1] : 1);
        }
      }
      return total;
    },
    fast: function run(items) {
      var total = 0;
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var keys = Object.keys(item);
        for (var j = 0; j < keys.length; j++) {
          var value = item[keys[j]];
          total += keys[j].length + (typeof value === 'number' ? value : 1);
        }
      }
      return total;
    },
  });

  registerCase({
    id: 'object-values',
    group: 'corejs',
    title: 'Object.values(obj)',
    why: 'Same path as entries without the pairs: coercion, key list, an enumerable check and a push per key.',
    write: 'const values = Object.values(item);',
    helpers: [coreJs.values],
    setup: function () {
      return data.items(150);
    },
    slow: function run(items) {
      var total = 0;
      for (var i = 0; i < items.length; i++) {
        total += coreJs.values(items[i]).length;
      }
      return total;
    },
    fast: function run(items) {
      var total = 0;
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var keys = Object.keys(item);
        var values = [];
        for (var j = 0; j < keys.length; j++) {
          values.push(item[keys[j]]);
        }
        total += values.length;
      }
      return total;
    },
  });

  registerCase({
    id: 'pad-start',
    group: 'corejs',
    title: "String(n).padStart(2, '0')",
    why: 'Two-digit padding runs toString, toLength, a repeat loop and a slice through uncurried calls.',
    write: "const mm = String(minutes).padStart(2, '0');",
    helpers: [coreJs.padStart, coreJs.repeat],
    setup: function () {
      return data.numbers(500);
    },
    slow: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += coreJs.padStart.call(String(list[i] % 60), 2, '0').length;
      }
      return total;
    },
    fast: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var n = list[i] % 60;
        total += (n < 10 ? '0' + n : '' + n).length;
      }
      return total;
    },
  });

  registerCase({
    id: 'starts-with',
    group: 'corejs',
    title: "url.startsWith('http')",
    why: 'Checks the argument is not a RegExp (a Symbol.match lookup and classof), then slices and compares.',
    write: "if (url.startsWith('http')) { ... }",
    helpers: [coreJs.startsWith],
    setup: function () {
      var urls = [];
      for (var i = 0; i < 400; i++) {
        urls.push((i % 3 ? 'https://example.com/' : '/local/') + i);
      }
      return urls;
    },
    slow: function run(urls) {
      var count = 0;
      for (var i = 0; i < urls.length; i++) {
        if (coreJs.startsWith.call(urls[i], 'http')) {
          count++;
        }
      }
      return count;
    },
    fast: function run(urls) {
      var count = 0;
      for (var i = 0; i < urls.length; i++) {
        if (urls[i].lastIndexOf('http', 0) === 0) {
          count++;
        }
      }
      return count;
    },
  });

  registerCase({
    id: 'string-includes',
    group: 'corejs',
    title: "title.includes('a')",
    why: 'The same RegExp guard and coercions as startsWith, wrapped around a plain indexOf.',
    write: "if (title.includes('ec')) { ... }",
    helpers: [coreJs.stringIncludes],
    setup: function () {
      return data.words(400);
    },
    slow: function run(words) {
      var count = 0;
      for (var i = 0; i < words.length; i++) {
        if (coreJs.stringIncludes.call(words[i], 'ec')) {
          count++;
        }
      }
      return count;
    },
    fast: function run(words) {
      var count = 0;
      for (var i = 0; i < words.length; i++) {
        if (words[i].indexOf('ec') !== -1) {
          count++;
        }
      }
      return count;
    },
  });

  registerCase({
    id: 'array-find',
    group: 'corejs',
    title: 'list.find(fn)',
    why: 'Coerces the list, binds the callback and calls it through a generic iteration engine.',
    write: 'const hit = items.find((item) => item.views === wanted);',
    helpers: [coreJs.find],
    setup: function () {
      return data.items(200);
    },
    slow: function run(items) {
      var total = 0;
      for (var w = 0; w < 20; w++) {
        var wanted = w * 130;
        var hit = coreJs.find.call(items, function (item) {
          return item.views === wanted;
        });
        total += hit ? hit.year : 0;
      }
      return total;
    },
    fast: function run(items) {
      var total = 0;
      for (var w = 0; w < 20; w++) {
        var wanted = w * 130;
        var hit;
        for (var i = 0; i < items.length; i++) {
          if (items[i].views === wanted) {
            hit = items[i];
            break;
          }
        }
        total += hit ? hit.year : 0;
        hit = undefined;
      }
      return total;
    },
  });

  registerCase({
    id: 'array-find-index',
    group: 'corejs',
    title: 'list.findIndex(fn)',
    why: 'The same iteration engine as find, returning the index.',
    write: 'const at = items.findIndex((item) => item.views === wanted);',
    helpers: [coreJs.findIndex],
    setup: function () {
      return data.items(200);
    },
    slow: function run(items) {
      var total = 0;
      for (var w = 0; w < 20; w++) {
        var wanted = w * 130;
        total += coreJs.findIndex.call(items, function (item) {
          return item.views === wanted;
        });
      }
      return total;
    },
    fast: function run(items) {
      var total = 0;
      for (var w = 0; w < 20; w++) {
        var wanted = w * 130;
        var at = -1;
        for (var i = 0; i < items.length; i++) {
          if (items[i].views === wanted) {
            at = i;
            break;
          }
        }
        total += at;
      }
      return total;
    },
  });

  registerCase({
    id: 'array-fill',
    group: 'corejs',
    title: 'new Array(n).fill(0)',
    why: 'Coerces the array, length and both bounds before a simple loop.',
    write: 'const row = new Array(256).fill(0);',
    helpers: [coreJs.fill],
    setup: function () {
      return 256;
    },
    slow: function run(n) {
      var total = 0;
      for (var r = 0; r < 20; r++) {
        total += coreJs.fill.call(new Array(n), r).length;
      }
      return total;
    },
    fast: function run(n) {
      var total = 0;
      for (var r = 0; r < 20; r++) {
        var row = [];
        for (var i = 0; i < n; i++) {
          row.push(r);
        }
        total += row.length;
      }
      return total;
    },
  });

  registerCase({
    id: 'array-flat',
    group: 'corejs',
    title: 'rows.flat()',
    why: 'A recursive flatten with species lookup, isArray and a safe-integer check per element.',
    write: 'const all = rows.flat();',
    helpers: [coreJs.flat],
    setup: function () {
      var rows = [];
      for (var i = 0; i < 40; i++) {
        rows.push(data.numbers(10));
      }
      return rows;
    },
    slow: function run(rows) {
      return coreJs.flat.call(rows);
    },
    fast: function run(rows) {
      var all = [];
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        for (var j = 0; j < row.length; j++) {
          all.push(row[j]);
        }
      }
      return all;
    },
  });

  registerCase({
    id: 'from-entries',
    group: 'corejs',
    title: 'Object.fromEntries(pairs)',
    why: 'Iterates through a generic iterate() with a Result object, and defines each key with Object.defineProperty.',
    write: 'const lookup = Object.fromEntries(pairs);',
    helpers: [coreJs.fromEntries],
    setup: function () {
      var words = data.words(150);
      var pairs = [];
      for (var i = 0; i < words.length; i++) {
        pairs.push([words[i], i]);
      }
      return pairs;
    },
    slow: function run(pairs) {
      return coreJs.fromEntries(pairs);
    },
    fast: function run(pairs) {
      var lookup = {};
      for (var i = 0; i < pairs.length; i++) {
        lookup[pairs[i][0]] = pairs[i][1];
      }
      return lookup;
    },
  });

  registerCase({
    id: 'string-repeat',
    group: 'corejs',
    title: "'-'.repeat(n)",
    why: 'Coercion and a range check around a doubling loop; for short repeats the overhead dominates.',
    write: "const bar = '-'.repeat(width);",
    helpers: [coreJs.repeat],
    setup: function () {
      return data.numbers(300);
    },
    slow: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += coreJs.repeat.call('-', list[i] % 12).length;
      }
      return total;
    },
    fast: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var bar = '';
        for (var n = list[i] % 12; n > 0; n--) {
          bar += '-';
        }
        total += bar.length;
      }
      return total;
    },
  });

  registerCase({
    id: 'math-trunc',
    group: 'corejs',
    title: 'Math.trunc(x)',
    why: 'The polyfill picks floor or ceil and calls it; for 32-bit values `x | 0` is one instruction.',
    write: 'const whole = Math.trunc(x);',
    helpers: [coreJs.trunc],
    setup: function () {
      var list = data.floats(1000);
      for (var i = 0; i < list.length; i += 2) {
        list[i] = -list[i];
      }
      return list;
    },
    slow: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += coreJs.trunc(list[i]);
      }
      return total;
    },
    fast: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += list[i] | 0;
      }
      return total;
    },
  });

  registerCase({
    id: 'is-integer',
    group: 'corejs',
    title: 'Number.isInteger(x)',
    why: 'isObject, isFinite and Math.floor per call where one typeof and % do.',
    write: 'if (Number.isInteger(x)) { ... }',
    helpers: [coreJs.isInteger],
    setup: function () {
      var list = data.floats(1000);
      for (var i = 0; i < list.length; i += 3) {
        list[i] = Math.round(list[i]);
      }
      return list;
    },
    slow: function run(list) {
      var count = 0;
      for (var i = 0; i < list.length; i++) {
        if (coreJs.isInteger(list[i])) {
          count++;
        }
      }
      return count;
    },
    fast: function run(list) {
      var count = 0;
      for (var i = 0; i < list.length; i++) {
        var x = list[i];
        if (typeof x === 'number' && x % 1 === 0) {
          count++;
        }
      }
      return count;
    },
  });
})();

/* ---- src/cases/engine.js ---- */
/*
 * Engine pitfalls: no transpiler involved, just shapes of code that old engines
 * (V8's Crankshaft before Chrome 60, older JavaScriptCore) run slowly. Where
 * both sides would otherwise share a function, each gets its own copy, so one
 * side's type feedback (inline caches) can't leak into the other's.
 */
(function () {
  function sumRoots(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      total += Math.sqrt(list[i]) * 1.5 + list[i] / 3;
    }
    return total;
  }

  registerCase({
    id: 'try-in-function',
    group: 'engine',
    title: 'Work inside a function that has try',
    why: 'Crankshaft never optimises a function containing try, so its loops always run unoptimised; keep try in a thin wrapper.',
    setup: function () {
      return data.floats(2000);
    },
    slow: function sumRootsGuarded(list) {
      try {
        var total = 0;
        for (var i = 0; i < list.length; i++) {
          total += Math.sqrt(list[i]) * 1.5 + list[i] / 3;
        }
        return total;
      } catch (error) {
        return -1;
      }
    },
    fast: function sumRootsGuarded(list) {
      try {
        return sumRoots(list);
      } catch (error) {
        return -1;
      }
    },
    fastHelpers: [sumRoots],
  });

  // Throws on a bad item, so a whole list can be tried in one go.
  function sumRootsStrict(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      var value = list[i];
      if (value < 0) {
        throw new RangeError('negative item ' + i);
      }
      total += Math.sqrt(value) * 1.5 + value / 3;
    }
    return total;
  }

  // The rare path: only after a bad item, skip each one that throws.
  function sumRootsSkipping(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) {
      try {
        total += sumRootsStrict([list[i]]);
      } catch (error) {
        // A bad item adds nothing; the rest still count.
      }
    }
    return total;
  }

  registerCase({
    id: 'try-in-loop',
    group: 'engine',
    title: 'try/catch around each item in a loop',
    why: 'The usual way to skip bad items; Crankshaft never optimises the function, so every item runs unoptimised. Try the whole list once and only go item by item after a throw.',
    setup: function () {
      return data.floats(2000);
    },
    slow: function sumRootsEach(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        try {
          var value = list[i];
          if (value < 0) {
            throw new RangeError('negative item ' + i);
          }
          total += Math.sqrt(value) * 1.5 + value / 3;
        } catch (error) {
          // A bad item adds nothing; the rest still count.
        }
      }
      return total;
    },
    fast: function sumRootsEach(list) {
      try {
        return sumRootsStrict(list);
      } catch (error) {
        return sumRootsSkipping(list);
      }
    },
    fastHelpers: [sumRootsStrict, sumRootsSkipping],
  });

  registerCase({
    id: 'arguments-slice',
    group: 'engine',
    title: 'Array.prototype.slice.call(arguments)',
    why: 'Leaking `arguments` forces a real arguments object per call and stops old V8 optimising the function.',
    setup: function () {
      return data.numbers(900);
    },
    slow: function run(list) {
      function average() {
        var args = Array.prototype.slice.call(arguments);
        return (args[0] + args[1] + args[2]) / 3;
      }
      var total = 0;
      for (var i = 0; i + 2 < list.length; i += 3) {
        total += average(list[i], list[i + 1], list[i + 2]);
      }
      return total;
    },
    fast: function run(list) {
      function average(a, b, c) {
        return (a + b + c) / 3;
      }
      var total = 0;
      for (var i = 0; i + 2 < list.length; i += 3) {
        total += average(list[i], list[i + 1], list[i + 2]);
      }
      return total;
    },
  });

  var counterForBind = {
    step: 3,
    add: function (n) {
      return n + this.step;
    },
  };

  registerCase({
    id: 'bind',
    group: 'engine',
    title: 'Calling a function made with bind()',
    why: 'Crankshaft (Chrome before 60) calls bound functions through a slow generic path; newer V8 inlines them, so the result flips by version.',
    setup: function () {
      return {
        bound: counterForBind.add.bind(counterForBind),
        wrapped: function (n) {
          return counterForBind.add(n);
        },
        list: data.numbers(1000),
      };
    },
    slow: function run(input) {
      var total = 0;
      for (var i = 0; i < input.list.length; i++) {
        total += input.bound(input.list[i]);
      }
      return total;
    },
    fast: function run(input) {
      var total = 0;
      for (var i = 0; i < input.list.length; i++) {
        total += input.wrapped(input.list[i]);
      }
      return total;
    },
  });

  registerCase({
    id: 'call-apply',
    group: 'engine',
    title: 'fn.call(null, a, b) instead of fn(a, b)',
    why: 'call adds a builtin hop per call; some old engines keep it, Crankshaft mostly optimises it away.',
    setup: function () {
      return data.numbers(1000);
    },
    slow: function run(list) {
      function mix(a, b) {
        return a * 3 + b;
      }
      var total = 0;
      for (var i = 1; i < list.length; i++) {
        total += mix.call(null, list[i], list[i - 1]);
      }
      return total;
    },
    fast: function run(list) {
      function mix(a, b) {
        return a * 3 + b;
      }
      var total = 0;
      for (var i = 1; i < list.length; i++) {
        total += mix(list[i], list[i - 1]);
      }
      return total;
    },
  });

  registerCase({
    id: 'throw-for-control',
    group: 'engine',
    title: 'Throwing errors as control flow',
    why: 'new Error captures a stack trace, and the catch sits in a function old V8 will not optimise.',
    setup: function () {
      var list = [];
      for (var i = 0; i < 300; i++) {
        list.push(i % 10 === 0 ? 'n/a' : String(i));
      }
      return list;
    },
    slow: function run(list) {
      function parseScore(text) {
        if (text === 'n/a') {
          throw new Error('no score');
        }
        return +text;
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        try {
          total += parseScore(list[i]);
        } catch (error) {
          total -= 1;
        }
      }
      return total;
    },
    fast: function run(list) {
      function parseScore(text) {
        return text === 'n/a' ? -1 : +text;
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var score = parseScore(list[i]);
        total += score === -1 ? -1 : score;
      }
      return total;
    },
  });

  registerCase({
    id: 'delete',
    group: 'engine',
    title: 'delete obj.key',
    why: 'Deleting a property drops the object into slow dictionary mode for every later access.',
    setup: function () {
      return 300;
    },
    slow: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        var row = { a: i, b: 2, c: 3, d: 4 };
        delete row.b;
        total += row.a + row.c + row.d + (row.b === undefined ? 1 : 0);
      }
      return total;
    },
    fast: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        var row = { a: i, b: 2, c: 3, d: 4 };
        row.b = undefined;
        total += row.a + row.c + row.d + (row.b === undefined ? 1 : 0);
      }
      return total;
    },
  });

  registerCase({
    id: 'megamorphic',
    group: 'engine',
    title: 'One function reading five object shapes',
    why: 'Past four shapes an inline cache goes megamorphic and every read takes the slow generic lookup.',
    setup: function () {
      var mixed = [];
      var uniform = [];
      for (var i = 0; i < 1000; i++) {
        var k = i % 5;
        mixed.push(k === 0 ? { x: i } : k === 1 ? { a: 0, x: i } : k === 2 ? { b: 0, x: i } : k === 3 ? { c: 0, d: 0, x: i } : { e: 0, x: i, f: 0 });
        uniform.push({ x: i });
      }
      return { mixed: mixed, uniform: uniform };
    },
    slow: function run(input) {
      function getX(o) {
        return o.x;
      }
      var total = 0;
      for (var i = 0; i < input.mixed.length; i++) {
        total += getX(input.mixed[i]);
      }
      return total;
    },
    fast: function run(input) {
      function getX(o) {
        return o.x;
      }
      var total = 0;
      for (var i = 0; i < input.uniform.length; i++) {
        total += getX(input.uniform[i]);
      }
      return total;
    },
  });

  // One constructor for every tile: one hidden class, set up once.
  function Tile(width, height, label) {
    this.width = width;
    this.height = height;
    this.label = label;
  }

  registerCase({
    id: 'late-properties',
    group: 'engine',
    title: 'Adding properties after construction, in varying order',
    why: 'Each order makes a new hidden class, so code reading them sees many shapes.',
    setup: function () {
      return 400;
    },
    slow: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        var tile = {};
        if (i % 2) {
          tile.width = 10;
          tile.height = 20;
        } else {
          tile.height = 20;
          tile.width = 10;
        }
        if (i % 3) {
          tile.label = 'x';
        }
        total += tile.width + tile.height;
      }
      return total;
    },
    fast: function run(count) {
      var total = 0;
      for (var i = 0; i < count; i++) {
        var tile = new Tile(10, 20, i % 3 ? 'x' : undefined);
        total += tile.width + tile.height;
      }
      return total;
    },
    fastHelpers: [Tile],
  });

  registerCase({
    id: 'accessor-property',
    group: 'engine',
    title: 'Getter property (defineProperty get) vs a plain property',
    why: 'An accessor is a function call per read that old engines will not inline.',
    setup: function () {
      var withGetter = [];
      var plain = [];
      for (var i = 0; i < 500; i++) {
        var o = { _v: i };
        Object.defineProperty(o, 'v', {
          get: function () {
            return this._v;
          },
        });
        withGetter.push(o);
        plain.push({ v: i });
      }
      return { withGetter: withGetter, plain: plain };
    },
    slow: function run(input) {
      var total = 0;
      for (var i = 0; i < input.withGetter.length; i++) {
        total += input.withGetter[i].v;
      }
      return total;
    },
    fast: function run(input) {
      var total = 0;
      for (var i = 0; i < input.plain.length; i++) {
        total += input.plain[i].v;
      }
      return total;
    },
  });

  registerCase({
    id: 'holey-array',
    group: 'engine',
    title: 'new Array(n) filled by index',
    why: 'Often called slow: a preallocated array is "holey", so reads check for holes. But push grows the array as it goes, reallocating, so the preallocated one can win.',
    setup: function () {
      return 1000;
    },
    slow: function run(n) {
      var list = new Array(n);
      for (var i = 0; i < n; i++) {
        list[i] = i;
      }
      var total = 0;
      for (var j = 0; j < n; j++) {
        total += list[j];
      }
      return total;
    },
    fast: function run(n) {
      var list = [];
      for (var i = 0; i < n; i++) {
        list.push(i);
      }
      var total = 0;
      for (var j = 0; j < n; j++) {
        total += list[j];
      }
      return total;
    },
  });

  registerCase({
    id: 'mixed-array',
    group: 'engine',
    title: 'An array of numbers with one object in it',
    why: 'One non-number turns the whole array into generic elements: numbers get boxed and reads get slower.',
    setup: function () {
      var mixed = data.numbers(1000);
      var pure = data.numbers(1000);
      mixed[500] = { n: 0 };
      pure[500] = 0;
      return { mixed: mixed, pure: pure };
    },
    slow: function run(input) {
      var list = input.mixed;
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var v = list[i];
        total += typeof v === 'number' ? v : 0;
      }
      return total;
    },
    fast: function run(input) {
      var list = input.pure;
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var v = list[i];
        total += typeof v === 'number' ? v : 0;
      }
      return total;
    },
  });

  registerCase({
    id: 'for-in',
    group: 'engine',
    title: 'for…in over an object',
    why: 'Often called slow (it walks the prototype chain). Old V8 serves it from an enum cache, while Object.keys builds a new array every time, so it can win.',
    setup: function () {
      return data.items(200);
    },
    slow: function run(items) {
      var total = 0;
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        for (var key in item) {
          if (typeof item[key] === 'number') {
            total += item[key];
          }
        }
      }
      return total;
    },
    fast: function run(items) {
      var total = 0;
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var keys = Object.keys(item);
        for (var k = 0; k < keys.length; k++) {
          var value = item[keys[k]];
          if (typeof value === 'number') {
            total += value;
          }
        }
      }
      return total;
    },
  });

  registerCase({
    id: 'array-methods',
    group: 'engine',
    title: 'filter().map().reduce() vs one loop',
    why: 'Three passes, two temporary arrays and a callback call per item that old engines do not inline.',
    setup: function () {
      return data.items(500);
    },
    slow: function run(items) {
      return items
        .filter(function (item) {
          return item.isNew;
        })
        .map(function (item) {
          return item.views * 2;
        })
        .reduce(function (sum, views) {
          return sum + views;
        }, 0);
    },
    fast: function run(items) {
      var sum = 0;
      for (var i = 0; i < items.length; i++) {
        if (items[i].isNew) {
          sum += items[i].views * 2;
        }
      }
      return sum;
    },
  });

  registerCase({
    id: 'closure-per-pass',
    group: 'engine',
    title: 'A new function created every pass of a loop',
    why: 'Each pass allocates a closure (and its context) that becomes garbage straight away.',
    setup: function () {
      return data.numbers(1000);
    },
    slow: function run(list) {
      function apply(fn, value) {
        return fn(value);
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        var factor = i % 4;
        total += apply(function (v) {
          return v * factor;
        }, list[i]);
      }
      return total;
    },
    fast: function run(list) {
      function times(v, factor) {
        return v * factor;
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += times(list[i], i % 4);
      }
      return total;
    },
  });

  registerCase({
    id: 'shift-queue',
    group: 'engine',
    title: 'queue.shift() as a queue',
    why: 'shift moves every remaining element down by one, so draining a queue is quadratic.',
    setup: function () {
      return data.numbers(2000);
    },
    slow: function run(list) {
      var queue = list.slice();
      var total = 0;
      while (queue.length > 0) {
        total += queue.shift();
      }
      return total;
    },
    fast: function run(list) {
      var queue = list.slice();
      var total = 0;
      for (var head = 0; head < queue.length; head++) {
        total += queue[head];
      }
      return total;
    },
  });

  registerCase({
    id: 'math-max-apply',
    group: 'engine',
    title: 'Math.max.apply(null, list)',
    why: 'Spreads the whole list onto the stack as arguments; a loop just compares.',
    setup: function () {
      return data.numbers(2000);
    },
    slow: function run(list) {
      return Math.max.apply(null, list);
    },
    fast: function run(list) {
      var best = -Infinity;
      for (var i = 0; i < list.length; i++) {
        if (list[i] > best) {
          best = list[i];
        }
      }
      return best;
    },
  });

  registerCase({
    id: 'concat-in-loop',
    group: 'engine',
    title: 'list = list.concat([x]) in a loop',
    why: 'Every concat copies the whole array: quadratic work and garbage.',
    setup: function () {
      return 300;
    },
    slow: function run(n) {
      var list = [];
      for (var i = 0; i < n; i++) {
        list = list.concat([i]);
      }
      return list.length;
    },
    fast: function run(n) {
      var list = [];
      for (var i = 0; i < n; i++) {
        list.push(i);
      }
      return list.length;
    },
  });

  registerCase({
    id: 'typed-array',
    group: 'engine',
    title: 'Plain array of doubles vs Float64Array',
    why: 'A plain array of fractions stores each number boxed or in a double array the engine must check; a typed array is raw memory.',
    needs: 'Float64Array',
    setup: function () {
      var plain = data.floats(2000);
      var typed = new Float64Array(plain.length);
      for (var i = 0; i < plain.length; i++) {
        typed[i] = plain[i];
      }
      return { plain: plain, typed: typed };
    },
    slow: function run(input) {
      var list = input.plain;
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += list[i] * 0.5;
      }
      return total;
    },
    fast: function run(input) {
      var list = input.typed;
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += list[i] * 0.5;
      }
      return total;
    },
  });

  registerCase({
    id: 'string-concat',
    group: 'engine',
    title: 'Building a string with += vs join',
    why: 'Engines differ: += builds rope strings that must be flattened later, join sizes once. Measured both ways here.',
    setup: function () {
      return data.words(600);
    },
    slow: function run(words) {
      var html = '';
      for (var i = 0; i < words.length; i++) {
        html += '<li>' + words[i] + '</li>';
      }
      return html.length;
    },
    fast: function run(words) {
      var parts = [];
      for (var i = 0; i < words.length; i++) {
        parts.push('<li>', words[i], '</li>');
      }
      return parts.join('').length;
    },
  });

  registerCase({
    id: 'parse-int',
    group: 'engine',
    title: 'parseInt(text, 10) vs +text',
    why: 'Usually swapped for unary + to skip the builtin call, but parseInt hands back a small integer, while + may make a heap number. Engines differ.',
    setup: function () {
      var list = data.numbers(1000);
      var texts = [];
      for (var i = 0; i < list.length; i++) {
        texts.push(String(list[i]));
      }
      return texts;
    },
    slow: function run(texts) {
      var total = 0;
      for (var i = 0; i < texts.length; i++) {
        total += parseInt(texts[i], 10);
      }
      return total;
    },
    fast: function run(texts) {
      var total = 0;
      for (var i = 0; i < texts.length; i++) {
        total += +texts[i];
      }
      return total;
    },
  });

  registerCase({
    id: 'math-floor',
    group: 'engine',
    title: 'Math.floor(x) vs x | 0 (positive values)',
    why: 'Math.floor is a call that returns a double; | 0 is an integer instruction (valid below 2^31).',
    setup: function () {
      return data.floats(2000);
    },
    slow: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += Math.floor(list[i]);
      }
      return total;
    },
    fast: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += list[i] | 0;
      }
      return total;
    },
  });

  registerCase({
    id: 'number-to-string',
    group: 'engine',
    title: "String(n) vs '' + n",
    why: 'String() is a call through the builtin; concatenation with an empty string is handled inline.',
    setup: function () {
      return data.numbers(1000);
    },
    slow: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += String(list[i]).length;
      }
      return total;
    },
    fast: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += ('' + list[i]).length;
      }
      return total;
    },
  });

  var ITEM_PATTERN = /^[a-z]+-(\d+)$/;

  registerCase({
    id: 'regexp-in-loop',
    group: 'engine',
    title: 'new RegExp(...) inside a loop',
    why: 'Each pass compiles the pattern again; hoisted, it compiles once.',
    setup: function () {
      return data.words(300);
    },
    slow: function run(words) {
      var count = 0;
      for (var i = 0; i < words.length; i++) {
        if (new RegExp('^[a-z]+-(\\d+)$').test(words[i])) {
          count++;
        }
      }
      return count;
    },
    fast: function run(words) {
      var count = 0;
      for (var i = 0; i < words.length; i++) {
        if (ITEM_PATTERN.test(words[i])) {
          count++;
        }
      }
      return count;
    },
  });

  var HAS_EC = /ec/;

  registerCase({
    id: 'regexp-vs-indexof',
    group: 'engine',
    title: '/ec/.test(s) vs s.indexOf(ec)',
    why: 'A regex runs the matching engine for what a substring search does directly.',
    setup: function () {
      return data.words(800);
    },
    slow: function run(words) {
      var count = 0;
      for (var i = 0; i < words.length; i++) {
        if (HAS_EC.test(words[i])) {
          count++;
        }
      }
      return count;
    },
    fast: function run(words) {
      var count = 0;
      for (var i = 0; i < words.length; i++) {
        if (words[i].indexOf('ec') !== -1) {
          count++;
        }
      }
      return count;
    },
  });

  registerCase({
    id: 'json-clone',
    group: 'engine',
    title: 'JSON.parse(JSON.stringify(x)) to clone',
    why: 'Serialises to a string and parses it back; a direct copy skips both.',
    setup: function () {
      return data.items(150);
    },
    slow: function run(items) {
      return JSON.parse(JSON.stringify(items));
    },
    fast: function run(items) {
      var out = [];
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        out.push({ title: item.title, year: item.year, rating: item.rating, kind: item.kind, isNew: item.isNew, views: item.views });
      }
      return out;
    },
  });

  var KINDS = ['movie', 'series', 'episode', 'season', 'person', 'studio', 'genre', 'album', 'song', 'trailer', 'clip', 'live'];
  var KIND_RANK = {
    movie: 1,
    series: 2,
    episode: 3,
    season: 4,
    person: 5,
    studio: 6,
    genre: 7,
    album: 8,
    song: 9,
    trailer: 10,
    clip: 11,
    live: 12,
  };

  registerCase({
    id: 'switch-strings',
    group: 'engine',
    title: 'switch over 12 strings vs an object lookup',
    why: 'Old engines test string cases one by one; a lookup object is one hashed read.',
    setup: function () {
      var list = [];
      for (var i = 0; i < 1000; i++) {
        list.push(KINDS[(i * 7) % KINDS.length]);
      }
      return list;
    },
    slow: function run(list) {
      function rank(kind) {
        switch (kind) {
          case 'movie':
            return 1;
          case 'series':
            return 2;
          case 'episode':
            return 3;
          case 'season':
            return 4;
          case 'person':
            return 5;
          case 'studio':
            return 6;
          case 'genre':
            return 7;
          case 'album':
            return 8;
          case 'song':
            return 9;
          case 'trailer':
            return 10;
          case 'clip':
            return 11;
          case 'live':
            return 12;
          default:
            return 0;
        }
      }
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += rank(list[i]);
      }
      return total;
    },
    fast: function run(list) {
      var total = 0;
      for (var i = 0; i < list.length; i++) {
        total += KIND_RANK[list[i]] || 0;
      }
      return total;
    },
  });
})();

/* ---- src/cases/dom.js ---- */
/*
 * DOM work, done in #lab: off-screen but laid out, so reads that force layout
 * really do. Each side leaves the DOM as it found it, so runs repeat cleanly.
 */
(function () {
  function makeCards(container, count) {
    var nodes = [];
    for (var i = 0; i < count; i++) {
      var card = document.createElement('div');
      card.className = 'card';
      card.style.height = '10px';
      card.setAttribute('data-id', 'card-' + i);
      card.appendChild(document.createTextNode('Card ' + i));
      container.appendChild(card);
      nodes.push(card);
    }
    return nodes;
  }

  registerCase({
    id: 'layout-thrash',
    group: 'dom',
    title: 'Reading layout between writes',
    why: 'Each offsetHeight after a style write forces a full layout; reading everything first needs one.',
    isDom: true,
    setup: function (container) {
      return { nodes: makeCards(container, 100), pass: 0 };
    },
    slow: function run(input) {
      input.pass++;
      var width = input.pass % 2 ? '300px' : '301px';
      var total = 0;
      for (var i = 0; i < input.nodes.length; i++) {
        total += input.nodes[i].offsetHeight;
        input.nodes[i].style.width = width;
      }
      return total;
    },
    fast: function run(input) {
      input.pass++;
      var width = input.pass % 2 ? '300px' : '301px';
      var total = 0;
      for (var i = 0; i < input.nodes.length; i++) {
        total += input.nodes[i].offsetHeight;
      }
      for (var j = 0; j < input.nodes.length; j++) {
        input.nodes[j].style.width = width;
      }
      return total;
    },
  });

  registerCase({
    id: 'inner-text',
    group: 'dom',
    title: 'innerText vs textContent',
    why: 'innerText needs up-to-date layout and styles to work out visible text; textContent just reads the nodes.',
    isDom: true,
    isSupported: function () {
      return 'innerText' in document.createElement('div');
    },
    setup: function (container) {
      return makeCards(container, 100);
    },
    slow: function run(nodes) {
      var total = 0;
      for (var i = 0; i < nodes.length; i++) {
        total += nodes[i].innerText.length;
      }
      return total;
    },
    fast: function run(nodes) {
      var total = 0;
      for (var i = 0; i < nodes.length; i++) {
        total += nodes[i].textContent.length;
      }
      return total;
    },
  });

  registerCase({
    id: 'computed-style',
    group: 'dom',
    title: 'getComputedStyle per element vs once',
    why: 'Each call builds a live style object and may recalculate styles; when the value is shared, read it once.',
    isDom: true,
    setup: function (container) {
      return makeCards(container, 100);
    },
    slow: function run(nodes) {
      var total = 0;
      for (var i = 0; i < nodes.length; i++) {
        total += parseFloat(window.getComputedStyle(nodes[i]).fontSize);
      }
      return total;
    },
    fast: function run(nodes) {
      var size = parseFloat(window.getComputedStyle(nodes[0]).fontSize);
      var total = 0;
      for (var i = 0; i < nodes.length; i++) {
        total += size;
      }
      return total;
    },
  });

  var cardTemplate = document.createElement('div');
  cardTemplate.className = 'card';
  cardTemplate.appendChild(document.createElement('span'));
  cardTemplate.appendChild(document.createElement('span'));

  registerCase({
    id: 'create-vs-clone',
    group: 'dom',
    title: 'createElement per node vs cloneNode of a template',
    why: 'Building each node and its children by hand costs a call per node; cloning copies the subtree natively.',
    isDom: true,
    setup: function () {
      return data.words(100);
    },
    slow: function run(words) {
      var list = document.createElement('div');
      for (var i = 0; i < words.length; i++) {
        var card = document.createElement('div');
        card.className = 'card';
        var title = document.createElement('span');
        title.textContent = words[i];
        var meta = document.createElement('span');
        meta.textContent = String(i);
        card.appendChild(title);
        card.appendChild(meta);
        list.appendChild(card);
      }
      return list.textContent.length + list.childNodes.length;
    },
    fast: function run(words) {
      var list = document.createElement('div');
      for (var i = 0; i < words.length; i++) {
        var card = cardTemplate.cloneNode(true);
        card.firstChild.textContent = words[i];
        card.lastChild.textContent = String(i);
        list.appendChild(card);
      }
      return list.textContent.length + list.childNodes.length;
    },
  });

  registerCase({
    id: 'inner-html',
    group: 'dom',
    title: 'innerHTML string vs cloning a template',
    why: 'innerHTML runs the HTML parser over the whole string (and needs escaping); cloning skips the parser.',
    isDom: true,
    setup: function () {
      return data.words(100);
    },
    slow: function run(words) {
      var html = '';
      for (var i = 0; i < words.length; i++) {
        html += '<div class="card"><span>' + words[i] + '</span><span>' + i + '</span></div>';
      }
      var list = document.createElement('div');
      list.innerHTML = html;
      return list.textContent.length + list.childNodes.length;
    },
    fast: function run(words) {
      var list = document.createElement('div');
      for (var i = 0; i < words.length; i++) {
        var card = cardTemplate.cloneNode(true);
        card.firstChild.textContent = words[i];
        card.lastChild.textContent = String(i);
        list.appendChild(card);
      }
      return list.textContent.length + list.childNodes.length;
    },
  });

  registerCase({
    id: 'fragment',
    group: 'dom',
    title: 'appendChild into the page one by one vs a DocumentFragment',
    why: 'Each insertion into a live, laid-out tree invalidates it; a fragment is inserted once.',
    isDom: true,
    setup: function (container) {
      var host = document.createElement('div');
      container.appendChild(host);
      return { host: host, words: data.words(150) };
    },
    slow: function run(input) {
      for (var i = 0; i < input.words.length; i++) {
        var row = document.createElement('div');
        row.textContent = input.words[i];
        input.host.appendChild(row);
      }
      var height = input.host.offsetHeight > 0 ? input.host.childNodes.length : -1;
      input.host.textContent = '';
      return height;
    },
    fast: function run(input) {
      var fragment = document.createDocumentFragment();
      for (var i = 0; i < input.words.length; i++) {
        var row = document.createElement('div');
        row.textContent = input.words[i];
        fragment.appendChild(row);
      }
      input.host.appendChild(fragment);
      var height = input.host.offsetHeight > 0 ? input.host.childNodes.length : -1;
      input.host.textContent = '';
      return height;
    },
  });

  registerCase({
    id: 'query-selector-all',
    group: 'dom',
    title: "querySelectorAll('.card') vs getElementsByClassName",
    why: 'querySelectorAll parses the selector and builds a static list every call; the class lookup is cached and live.',
    isDom: true,
    setup: function (container) {
      makeCards(container, 300);
      return container;
    },
    slow: function run(container) {
      var total = 0;
      for (var r = 0; r < 10; r++) {
        total += container.querySelectorAll('.card').length;
      }
      return total;
    },
    fast: function run(container) {
      var total = 0;
      for (var r = 0; r < 10; r++) {
        total += container.getElementsByClassName('card').length;
      }
      return total;
    },
  });

  registerCase({
    id: 'class-list',
    group: 'dom',
    title: 'classList.add/remove vs setting className',
    why: 'classList is a DOMTokenList round trip per call; when the full class is known, one assignment does it.',
    isDom: true,
    isSupported: function () {
      return 'classList' in document.createElement('div');
    },
    setup: function (container) {
      return makeCards(container, 200);
    },
    slow: function run(nodes) {
      var count = 0;
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].classList.add('is-focused');
        count += nodes[i].className.length;
        nodes[i].classList.remove('is-focused');
      }
      return count;
    },
    fast: function run(nodes) {
      var count = 0;
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].className = 'card is-focused';
        count += nodes[i].className.length;
        nodes[i].className = 'card';
      }
      return count;
    },
  });

  registerCase({
    id: 'style-attribute',
    group: 'dom',
    title: "setAttribute('style', ...) vs style properties",
    why: 'Setting the attribute reparses the whole declaration list; a property sets one value.',
    isDom: true,
    setup: function (container) {
      var nodes = makeCards(container, 200);
      return { nodes: nodes, pass: 0 };
    },
    slow: function run(input) {
      input.pass++;
      var total = 0;
      for (var i = 0; i < input.nodes.length; i++) {
        var x = (i + input.pass) % 50;
        input.nodes[i].setAttribute('style', 'height: 10px; left: ' + x + 'px; top: ' + i + 'px');
        total++;
      }
      return total;
    },
    fast: function run(input) {
      input.pass++;
      var total = 0;
      for (var i = 0; i < input.nodes.length; i++) {
        var x = (i + input.pass) % 50;
        var style = input.nodes[i].style;
        style.left = x + 'px';
        style.top = i + 'px';
        total++;
      }
      return total;
    },
  });

  registerCase({
    id: 'dataset',
    group: 'dom',
    title: 'el.dataset.id vs getAttribute(data-id)',
    why: 'dataset builds a DOMStringMap and converts the name each time; getAttribute reads it straight off.',
    isDom: true,
    isSupported: function () {
      return 'dataset' in document.createElement('div');
    },
    setup: function (container) {
      return makeCards(container, 300);
    },
    slow: function run(nodes) {
      var total = 0;
      for (var i = 0; i < nodes.length; i++) {
        total += nodes[i].dataset.id.length;
      }
      return total;
    },
    fast: function run(nodes) {
      var total = 0;
      for (var i = 0; i < nodes.length; i++) {
        total += nodes[i].getAttribute('data-id').length;
      }
      return total;
    },
  });

  function onCardClick() {}

  registerCase({
    id: 'event-delegation',
    group: 'dom',
    title: 'A listener per item vs one delegated listener',
    why: 'Hundreds of listeners cost time to add and remove and memory to keep; one on the parent covers them all.',
    isDom: true,
    setup: function (container) {
      return { container: container, nodes: makeCards(container, 200) };
    },
    slow: function run(input) {
      var nodes = input.nodes;
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].addEventListener('click', onCardClick, false);
      }
      for (var j = 0; j < nodes.length; j++) {
        nodes[j].removeEventListener('click', onCardClick, false);
      }
      return nodes.length;
    },
    fast: function run(input) {
      input.container.addEventListener('click', onCardClick, false);
      input.container.removeEventListener('click', onCardClick, false);
      return input.nodes.length;
    },
  });
})();

/* ---- src/harness/run-comparison.js ---- */
/*
 * Times one comparison: every version, each reported against the fastest one on
 * this device.
 *   1. Run each version once on the shared input. A version that throws or
 *      returns a different result than the lean ES5 version is reported, not timed.
 *   2. Warm up every version, so calibration sees optimised code.
 *   3. Calibrate each version on its own (twice, the first pass can stop on code
 *      still warming up): double its calls per run until a run takes TARGET_RUN_MS.
 *      Each step averages CALIBRATION_RUNS runs. A fast version gets many calls,
 *      a slow one few, so every version is timed over a span the clock can measure.
 *   4. Time `runs` runs of each version, rotating which goes first, and report
 *      the average time per call.
 * Every result lands in SlowThings.sink so no engine can drop the work.
 */
// The name shown for each case's lean ES5 version (the `fast` function).
var LEAN_NAME = 'Lean ES5';
var TARGET_RUN_MS = 2;
var CALIBRATION_RUNS = 3;
var MAX_CALLS_PER_RUN = 1000000;
// The timed loop hands the page back this often, so a slow case keeps the screen and the remote alive.
var YIELD_AFTER_MS = 50;
// DOM cases cost milliseconds a call on a TV, so they take fewer runs: their gaps are wide enough
// to read from 10, and 100 made the DOM section alone take minutes on an LG TV (21 Dec 2026).
var DOM_RUNS = 10;
var DOM_WARMUP = 3;
// Without a fine timer (Safari 7.1), runs are timed this many at a time.
var BATCH_WITHOUT_HIGH_RES = 10;

function callSide(side, input, calls, isAsync, done) {
  if (!isAsync) {
    var result;
    for (var i = 0; i < calls; i++) {
      result = side(input);
    }
    SlowThings.sink = result;
    done(result);
    return;
  }
  var remaining = calls;
  var next = function (value) {
    SlowThings.sink = value;
    remaining--;
    if (remaining > 0) {
      side(input, next);
    } else {
      done(value);
    }
  };
  side(input, next);
}

// Time `count` runs of one side back to back; reports milliseconds per run.
function timeRuns(side, input, calls, count, isAsync, done) {
  var start = now();
  var left = count;
  var step = function () {
    left--;
    if (left > 0) {
      callSide(side, input, calls, isAsync, step);
    } else {
      done((now() - start) / count);
    }
  };
  callSide(side, input, calls, isAsync, step);
}

// Time each side in turn (`count` runs each, side i making calls[i] calls per run);
// reports an array of ms per run, in order.
function timeEach(sides, input, calls, count, isAsync, done) {
  var times = [];
  var next = function (index) {
    if (index >= sides.length) {
      done(times);
      return;
    }
    timeRuns(sides[index], input, calls[index], count, isAsync, function (ms) {
      times.push(ms);
      next(index + 1);
    });
  };
  next(0);
}

function runComparison(definition, settings, done) {
  var isAsync = !!definition.isAsync;
  var runs = definition.isDom ? Math.min(settings.runs, DOM_RUNS) : settings.runs;
  var warmup = definition.isDom ? Math.min(settings.warmup, DOM_WARMUP) : settings.warmup;
  var input;
  var result = { id: definition.id, isOk: false, variants: [] };
  var fail = function (message, isUnsupported) {
    result.error = message;
    result.isUnsupported = !!isUnsupported;
    done(result);
  };
  if (definition.needs && typeof window[definition.needs] === 'undefined') {
    fail('needs ' + definition.needs, true);
    return;
  }
  if (definition.isSupported && !definition.isSupported()) {
    fail('not in this browser', true);
    return;
  }
  try {
    input = definition.setup(settings.container);
  } catch (error) {
    fail('setup threw: ' + error.message);
    return;
  }

  // Which versions run correctly here: each must match the lean ES5 version's result.
  var check = function (afterCheck) {
    var expected;
    try {
      callSide(definition.fast, input, 1, isAsync, function (fastResult) {
        expected = fastResult;
        checkVariant(0);
      });
    } catch (error) {
      fail('the lean ES5 version threw: ' + error.message);
      return;
    }
    function checkVariant(index) {
      if (index >= definition.variants.length) {
        afterCheck();
        return;
      }
      var variant = definition.variants[index];
      var entry = { name: variant.name, isOk: false };
      result.variants.push(entry);
      try {
        callSide(variant.run, input, 1, isAsync, function (value) {
          if (deepEqual(value, expected)) {
            entry.isOk = true;
          } else {
            entry.error = 'returned a different result';
          }
          checkVariant(index + 1);
        });
      } catch (error) {
        // An engine without a feature this output needs lands here: the score says so instead of a time.
        entry.error = 'throws here: ' + error.message;
        checkVariant(index + 1);
      }
    }
  };

  var sides = [];
  var entries = [];

  var fill = function (value) {
    var list = [];
    for (var i = 0; i < sides.length; i++) {
      list.push(value);
    }
    return list;
  };

  var warmUp = function (count, afterWarmUp) {
    timeEach(sides, input, fill(1), count, isAsync, function () {
      setTimeout(afterWarmUp, 0);
    });
  };

  // Doubles the calls of every version still under TARGET_RUN_MS, until none is.
  var calibrate = function (calls, afterCalibrate) {
    timeEach(sides, input, calls, CALIBRATION_RUNS, isAsync, function (times) {
      var isGrowing = false;
      var next = [];
      for (var i = 0; i < calls.length; i++) {
        var canGrow = times[i] < TARGET_RUN_MS && calls[i] < MAX_CALLS_PER_RUN;
        next.push(canGrow ? calls[i] * 2 : calls[i]);
        isGrowing = isGrowing || canGrow;
      }
      if (!isGrowing) {
        afterCalibrate(calls);
        return;
      }
      setTimeout(function () {
        calibrate(next, afterCalibrate);
      }, 0);
    });
  };

  var measure = function (calls) {
    var batch = hasHighResTimer ? 1 : BATCH_WITHOUT_HIGH_RES;
    var totals = [];
    for (var t = 0; t < sides.length; t++) {
      totals.push(0);
    }
    var rounds = Math.ceil(runs / batch);
    var round = 0;

    var finish = function () {
      // Time per call: each version made its own number of calls per run.
      var fastMs = totals[0] / rounds / calls[0];
      result.isOk = true;
      result.calls = calls;
      result.runs = rounds * batch;
      result.fastMs = fastMs;
      // Compare with whichever version was fastest on this device: on a modern engine that
      // need not be the lean ES5 one.
      var fastestMs = fastMs;
      result.fastestName = LEAN_NAME;
      for (var i = 0; i < entries.length; i++) {
        entries[i].ms = totals[i + 1] / rounds / calls[i + 1];
        if (entries[i].ms < fastestMs) {
          fastestMs = entries[i].ms;
          result.fastestName = entries[i].name;
        }
      }
      result.fastestMs = fastestMs;
      var compare = function (target, ms) {
        target.ratio = fastestMs > 0 ? ms / fastestMs : 1;
        target.diffPct = (target.ratio - 1) * 100;
      };
      for (var j = 0; j < entries.length; j++) {
        compare(entries[j], entries[j].ms);
      }
      result.fast = { name: LEAN_NAME, ms: fastMs };
      compare(result.fast, fastMs);
      done(result);
    };

    var lastYield = now();
    // One round: every side once, starting from a different side each round.
    var next = function () {
      if (round >= rounds) {
        finish();
        return;
      }
      var order = [];
      for (var k = 0; k < sides.length; k++) {
        order.push((k + round) % sides.length);
      }
      var rotated = [];
      var rotatedCalls = [];
      for (var j = 0; j < order.length; j++) {
        rotated.push(sides[order[j]]);
        rotatedCalls.push(calls[order[j]]);
      }
      timeEach(rotated, input, rotatedCalls, batch, isAsync, function (times) {
        for (var m = 0; m < order.length; m++) {
          totals[order[m]] += times[m];
        }
        round++;
        if (now() - lastYield >= YIELD_AFTER_MS) {
          lastYield = now();
          setTimeout(next, 0);
        } else {
          next();
        }
      });
    };
    next();
  };

  check(function () {
    sides.push(definition.fast);
    for (var i = 0; i < definition.variants.length; i++) {
      if (result.variants[i].isOk) {
        sides.push(definition.variants[i].run);
        entries.push(result.variants[i]);
      }
    }
    if (entries.length === 0) {
      fail('no shipped version runs correctly here');
      return;
    }
    warmUp(Math.max(warmup, 1), function () {
      calibrate(fill(1), function (firstCalls) {
        calibrate(firstCalls, measure);
      });
    });
  });
}

/* ---- src/harness/highlight.js ---- */
/*
 * A small JavaScript highlighter for the code panels: keywords, strings,
 * numbers, comments, and helper calls (names starting with _ or ownKeys and
 * friends) picked out, so the transpiler's runtime calls stand out. Builds DOM
 * nodes, not HTML strings, so nothing in the code is ever parsed as markup.
 * Regex literals are left plain: telling them from division needs a parser.
 */
var HIGHLIGHT_KEYWORDS = {};
(function () {
  var words = ('var let const function return if else for while do switch case default break continue new this typeof instanceof in of ' +
    'class extends super try catch finally throw yield async await void delete null undefined true false get set static').split(' ');
  for (var i = 0; i < words.length; i++) {
    HIGHLIGHT_KEYWORDS[words[i]] = true;
  }
})();

var HIGHLIGHT_HELPERS = { ownKeys: true, asyncGeneratorStep: true, coreJs: true };

// One alternative per token kind, tried in this order at each position.
var HIGHLIGHT_TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\[\s\S])*`)|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b|\b0x[0-9a-fA-F]+\b)|([A-Za-z_$][\w$]*)/g;

function highlightInto(code, text) {
  var last = 0;
  var match;
  var plain = '';
  var flush = function () {
    if (plain) {
      code.appendChild(document.createTextNode(plain));
      plain = '';
    }
  };
  var span = function (className, value) {
    flush();
    var node = document.createElement('span');
    node.className = className;
    node.appendChild(document.createTextNode(value));
    code.appendChild(node);
  };
  HIGHLIGHT_TOKEN.lastIndex = 0;
  while ((match = HIGHLIGHT_TOKEN.exec(text))) {
    plain += text.slice(last, match.index);
    last = HIGHLIGHT_TOKEN.lastIndex;
    if (match[1]) {
      span('tok-comment', match[1]);
    } else if (match[2]) {
      span('tok-string', match[2]);
    } else if (match[3]) {
      span('tok-number', match[3]);
    } else if (HIGHLIGHT_KEYWORDS[match[4]] === true) {
      span('tok-keyword', match[4]);
    } else if (match[4].charAt(0) === '_' || HIGHLIGHT_HELPERS[match[4]] === true) {
      span('tok-helper', match[4]);
    } else {
      plain += match[4];
    }
  }
  plain += text.slice(last);
  flush();
}

/* ---- src/harness/render.js ---- */
/*
 * One section per comparison: the modern syntax, what each tool ships (side by
 * side) and the lean ES5 version;
 * under each, its time and how much slower it is than the fastest. Code shown is the
 * real source of the function that runs (its toString), so what you read is
 * what is timed. Helpers sit in a collapsed <details> under each version.
 */
var GROUP_TITLES = {
  babel: 'What Babel 7.29 and SWC 1.16 ship',
  corejs: 'What core-js 3.47 ships',
  engine: 'Engine pitfalls (Crankshaft, old JavaScriptCore)',
  dom: 'DOM',
};

function el(tag, className, text) {
  var node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.appendChild(document.createTextNode(text));
  }
  return node;
}

// A function's toString keeps the indentation it had in the source file; drop
// the indentation its lines share, so the shown code starts at the margin.
function dedent(text) {
  var lines = String(text).split('\n');
  var shared = Infinity;
  for (var i = 1; i < lines.length; i++) {
    var match = /^( *)\S/.exec(lines[i]);
    if (match && match[1].length < shared) {
      shared = match[1].length;
    }
  }
  if (shared === Infinity || shared === 0) {
    return lines.join('\n');
  }
  for (var j = 1; j < lines.length; j++) {
    lines[j] = lines[j].slice(Math.min(shared, /^ */.exec(lines[j])[0].length));
  }
  return lines.join('\n');
}

function codeBlock(text) {
  var pre = el('pre');
  var code = el('code');
  highlightInto(code, dedent(text));
  pre.appendChild(code);
  return pre;
}

function codeColumn(label, code, helpers) {
  var column = el('div', 'column');
  column.appendChild(el('div', 'column-label', label));
  column.appendChild(codeBlock(code));
  // Last in the column, so the results line up across columns whether or not a column has helpers.
  column.result = el('div', 'result', '\u00a0');
  if (helpers && helpers.length) {
    var details = el('details');
    details.appendChild(el('summary', '', '+ ' + helpers.length + (helpers.length === 1 ? ' helper' : ' helpers') + ' it calls'));
    var text = '';
    for (var i = 0; i < helpers.length; i++) {
      text += (i ? '\n\n' : '') + String(helpers[i]);
    }
    details.appendChild(codeBlock(text));
    column.appendChild(details);
  }
  column.appendChild(column.result);
  return column;
}

function renderCase(definition) {
  var section = el('div', 'case');
  // Focusable by script only, so the remote can stop on each card.
  section.setAttribute('tabindex', '-1');
  section.appendChild(el('h3', '', definition.title));
  section.appendChild(el('p', 'why', definition.why));

  var isTranspiled = definition.group === 'babel' || definition.group === 'corejs';
  var columns = el('div', 'columns');
  if (definition.write) {
    columns.appendChild(codeColumn('Modern syntax', definition.write, null));
  }
  // One result slot per timed version, in the order run-comparison reports them, then the lean ES5 version.
  var results = [];
  for (var i = 0; i < definition.variants.length; i++) {
    var variant = definition.variants[i];
    var label = isTranspiled ? variant.name + ' ships' : variant.name;
    var column = codeColumn(label, String(variant.run), variant.helpers);
    columns.appendChild(column);
    results.push(column.result);
  }
  var fastColumn = codeColumn(LEAN_NAME, String(definition.fast), definition.fastHelpers);
  columns.appendChild(fastColumn);
  results.push(fastColumn.result);
  section.appendChild(columns);

  var status = el('div', 'score-status', 'Not run yet.');
  section.appendChild(status);
  return { section: section, status: status, results: results };
}

function renderCases(root, cases) {
  var views = {};
  var lastGroup = '';
  for (var i = 0; i < cases.length; i++) {
    var definition = cases[i];
    if (definition.group !== lastGroup) {
      lastGroup = definition.group;
      root.appendChild(el('h2', '', GROUP_TITLES[definition.group] || definition.group));
    }
    var view = renderCase(definition);
    root.appendChild(view.section);
    views[definition.id] = view;
  }
  return views;
}

// Time per call, in the unit that keeps it readable: ms, µs or ns.
function formatTime(ms) {
  var value = ms;
  var unit = ' ms';
  if (ms < 0.001) {
    value = ms * 1e6;
    unit = ' ns';
  } else if (ms < 1) {
    value = ms * 1e3;
    unit = ' µs';
  }
  var text = value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2);
  return text + unit;
}

function formatPercent(pct) {
  var text = String(Math.abs(Math.round(pct)));
  // Thousands separators by hand: toLocaleString differs between old engines.
  return text.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function formatRatio(ratio) {
  return ratio >= 10 ? String(Math.round(ratio)) : ratio.toFixed(1);
}

function setResult(slot, lines, className) {
  slot.className = 'result ' + className;
  slot.innerHTML = '';
  for (var i = 0; i < lines.length; i++) {
    slot.appendChild(el('div', i ? 'result-verdict' : 'result-ms', lines[i]));
  }
}

function showRunning(view) {
  // A second run clears the first run's results.
  for (var i = 0; i < view.results.length; i++) {
    setResult(view.results[i], ['\u00a0'], '');
  }
  view.status.className = 'score-status';
  view.section.className = 'case running';
  view.status.firstChild.nodeValue = 'Running...';
}

function showResult(view, result) {
  view.section.className = 'case';
  if (!result.isOk) {
    view.status.firstChild.nodeValue = (result.isUnsupported ? 'Not available here: ' : 'Could not run: ') + result.error;
    view.status.className = 'score-status ' + (result.isUnsupported ? 'unsupported' : 'failed');
    return;
  }
  view.status.firstChild.nodeValue =
    'Average time per call over ' + result.runs + ' runs of each version. Each version is compared with the fastest here.';
  var verdictFor = function (entry, name) {
    if (name === result.fastestName) {
      return { text: 'fastest', className: 'fastest' };
    }
    // Under 2× a percentage reads better ("+12% slower"); past it, how many times.
    if (entry.ratio < 2) {
      return { text: '+' + formatPercent(entry.diffPct) + '% slower than the fastest', className: entry.diffPct >= 10 ? 'slower' : 'even' };
    }
    return { text: formatRatio(entry.ratio) + '× slower than the fastest', className: 'slower' };
  };
  for (var j = 0; j < result.variants.length; j++) {
    var entry = result.variants[j];
    if (!entry.isOk) {
      setResult(view.results[j], [entry.error], 'failed');
      continue;
    }
    var verdict = verdictFor(entry, entry.name);
    setResult(view.results[j], [formatTime(entry.ms) + ' per call', verdict.text], verdict.className);
  }
  var fastVerdict = verdictFor(result.fast, LEAN_NAME);
  setResult(view.results[view.results.length - 1], [formatTime(result.fastMs) + ' per call', fastVerdict.text], fastVerdict.className);
}

/* ---- src/harness/main.js ---- */
/*
 * Page wiring: query settings, the Run button, the run loop over every case,
 * and remote-control focus (Up/Down move between the button and each card, Enter opens helpers).
 *
 *   ?runs=100&warmup=10   timed and warm-up runs per side
 *   ?only=id,id           a subset
 *   ?autorun=1            start on load (automated runs read window.__slowThings)
 */
(function () {
  var getParam = function (name) {
    var match = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return match ? decodeURIComponent(match[1]) : null;
  };
  var settings = {
    runs: Number(getParam('runs')) || 100,
    warmup: getParam('warmup') !== null ? Number(getParam('warmup')) : 10,
    container: document.getElementById('lab'),
  };
  var only = getParam('only');
  var cases = SlowThings.cases;
  if (only) {
    var wanted = ',' + only + ',';
    cases = cases.filter(function (definition) {
      return wanted.indexOf(',' + definition.id + ',') !== -1;
    });
  }

  var views = renderCases(document.getElementById('results'), cases);
  var button = document.getElementById('run');
  var status = document.getElementById('status');
  var report = {
    userAgent: navigator.userAgent,
    hasHighResTimer: hasHighResTimer,
    runs: settings.runs,
    warmup: settings.warmup,
    isDone: false,
    results: [],
  };
  // Two names for the same object: _results is the short one to type in a console.
  window.__slowThings = report;
  window._results = report;

  // A run shows each case as it starts, until the viewer presses Up or Down.
  var isFollowingRun = false;
  var runAll = function () {
    isFollowingRun = true;
    button.disabled = true;
    report.results = [];
    report.isDone = false;
    var index = 0;
    var started = now();
    var next = function () {
      if (index >= cases.length) {
        button.disabled = false;
        button.firstChild.nodeValue = 'Run again';
        status.firstChild.nodeValue = 'Done: ' + cases.length + ' comparisons in ' + Math.round((now() - started) / 1000) + ' s.';
        report.isDone = true;
        return;
      }
      var definition = cases[index];
      status.firstChild.nodeValue = 'Running ' + (index + 1) + ' of ' + cases.length + ': ' + definition.title;
      showRunning(views[definition.id]);
      // The DOM lab is emptied between cases so one case's nodes never slow the next.
      settings.container.innerHTML = '';
      if (isFollowingRun && !getParam('autorun')) {
        moveTo(views[definition.id].section);
      }
      runComparison(definition, settings, function (result) {
        report.results.push(result);
        showResult(views[definition.id], result);
        index++;
        setTimeout(next, 0);
      });
    };
    setTimeout(next, 0);
  };
  button.onclick = runAll;

  // Remote: the stops are the Run button, then each case card, and every card is one screen tall.
  // Down shows the rest of a code block cut off at the bottom of its card (all of the card's blocks
  // scroll together, so the columns stay side by side), then moves to the next card. Up does the
  // same in reverse. Enter on a card opens or closes its helper code.
  var getStops = function () {
    var stops = [button];
    var cases = document.querySelectorAll('.case');
    for (var i = 0; i < cases.length; i++) {
      stops.push(cases[i]);
    }
    return stops;
  };
  var findCurrent = function (stops) {
    for (var i = 0; i < stops.length; i++) {
      if (stops[i] === document.activeElement) {
        return i;
      }
    }
    // Nothing focused (after a mouse click, or the Run button disabled under focus): the first card on screen.
    for (var j = 1; j < stops.length; j++) {
      if (stops[j].getBoundingClientRect().bottom > 0) {
        return j;
      }
    }
    return 0;
  };
  var PAGE = 0.8;
  var nextFrame = window.requestAnimationFrame || window.webkitRequestAnimationFrame || function (callback) {
    return setTimeout(callback, 16);
  };
  // Scrolls the card's code blocks by most of a block; false when none of them can move that way.
  var scrollCode = function (stop, direction) {
    var blocks = stop.getElementsByTagName('pre');
    var hasMoved = false;
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      var before = block.scrollTop;
      block.scrollTop = before + direction * Math.round(block.clientHeight * PAGE);
      hasMoved = hasMoved || block.scrollTop !== before;
    }
    return hasMoved;
  };
  var moveTo = function (stop) {
    var top = stop === button ? 0 : stop.getBoundingClientRect().top + window.pageYOffset;
    stop.focus();
    // Scrolled in the next frame, as the spackle site's tv.js does. LG TV (Chrome 38, BrowserStack,
    // 21 Dec 2026): the page scrolls card by card in the browser; inside a webview it doesn't follow
    // focus at all (not looked into yet).
    nextFrame(function () {
      window.scrollTo(0, Math.round(top));
    });
  };
  document.addEventListener('keydown', function (event) {
    var code = event.keyCode;
    var stops = getStops();
    var current = findCurrent(stops);
    var stop = stops[current];
    if (code === 13 && stop !== button) {
      var details = stop.getElementsByTagName('details');
      for (var d = 0; d < details.length; d++) {
        if (details[d].open) {
          details[d].removeAttribute('open');
        } else {
          details[d].setAttribute('open', '');
        }
      }
      event.preventDefault();
      return;
    }
    if (code !== 38 && code !== 40) {
      return;
    }
    event.preventDefault();
    // The viewer has taken the remote: a run stops moving the screen to each case it starts.
    isFollowingRun = false;
    var direction = code === 40 ? 1 : -1;
    if (stop !== button && scrollCode(stop, direction)) {
      return;
    }
    var target = current + direction;
    if (target >= 0 && target < stops.length) {
      moveTo(stops[target]);
    }
  });

  button.focus();
  if (getParam('autorun')) {
    runAll();
  }
})();

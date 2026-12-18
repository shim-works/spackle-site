(function() {
    // ../abort-controller/node_modules/abortcontroller-polyfill/dist/abortcontroller-polyfill-only.js
    (function(factory) {
        typeof define === "function" && define.amd ? define(factory) : factory();
    })(function() {
        "use strict";
        function _arrayLikeToArray(r, a) {
            (null == a || a > r.length) && (a = r.length);
            for(var e = 0, n = Array(a); e < a; e++)n[e] = r[e];
            return n;
        }
        function _assertThisInitialized(e) {
            if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
        }
        function _callSuper(t, o, e) {
            return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e));
        }
        function _classCallCheck(a, n) {
            if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function");
        }
        function _defineProperties(e, r) {
            for(var t = 0; t < r.length; t++){
                var o = r[t];
                o.enumerable = o.enumerable || false, o.configurable = true, "value" in o && (o.writable = true), Object.defineProperty(e, _toPropertyKey(o.key), o);
            }
        }
        function _createClass(e, r, t) {
            return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", {
                writable: false
            }), e;
        }
        function _createForOfIteratorHelper(r, e) {
            var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
            if (!t) {
                if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) {
                    t && (r = t);
                    var n = 0, F = function F() {};
                    return {
                        s: F,
                        n: function n1() {
                            return n >= r.length ? {
                                done: true
                            } : {
                                done: false,
                                value: r[n++]
                            };
                        },
                        e: function e(r2) {
                            throw r2;
                        },
                        f: F
                    };
                }
                throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
            }
            var o, a = true, u = false;
            return {
                s: function s() {
                    t = t.call(r);
                },
                n: function n() {
                    var r2 = t.next();
                    return a = r2.done, r2;
                },
                e: function e(r2) {
                    u = true, o = r2;
                },
                f: function f() {
                    try {
                        a || null == t.return || t.return();
                    } finally{
                        if (u) throw o;
                    }
                }
            };
        }
        function _get() {
            return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function(e, t, r) {
                var p = _superPropBase(e, t);
                if (p) {
                    var n = Object.getOwnPropertyDescriptor(p, t);
                    return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value;
                }
            }, _get.apply(null, arguments);
        }
        function _getPrototypeOf(t) {
            return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(t2) {
                return t2.__proto__ || Object.getPrototypeOf(t2);
            }, _getPrototypeOf(t);
        }
        function _inherits(t, e) {
            if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
            t.prototype = Object.create(e && e.prototype, {
                constructor: {
                    value: t,
                    writable: true,
                    configurable: true
                }
            }), Object.defineProperty(t, "prototype", {
                writable: false
            }), e && _setPrototypeOf(t, e);
        }
        function _isNativeReflectConstruct() {
            try {
                var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {}));
            } catch (t2) {}
            return (_isNativeReflectConstruct = function _isNativeReflectConstruct() {
                return !!t;
            })();
        }
        function _possibleConstructorReturn(t, e) {
            if (e && ("object" == typeof e || "function" == typeof e)) return e;
            if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined");
            return _assertThisInitialized(t);
        }
        function _setPrototypeOf(t, e) {
            return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(t2, e2) {
                return t2.__proto__ = e2, t2;
            }, _setPrototypeOf(t, e);
        }
        function _superPropBase(t, o) {
            for(; !({}).hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t)););
            return t;
        }
        function _superPropGet(t, o, e, r) {
            var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e);
            return 2 & r && "function" == typeof p ? function(t2) {
                return p.apply(e, t2);
            } : p;
        }
        function _toPrimitive(t, r) {
            if ("object" != typeof t || !t) return t;
            var e = t[Symbol.toPrimitive];
            if (void 0 !== e) {
                var i = e.call(t, r || "default");
                if ("object" != typeof i) return i;
                throw new TypeError("@@toPrimitive must return a primitive value.");
            }
            return ("string" === r ? String : Number)(t);
        }
        function _toPropertyKey(t) {
            var i = _toPrimitive(t, "string");
            return "symbol" == typeof i ? i : i + "";
        }
        function _unsupportedIterableToArray(r, a) {
            if (r) {
                if ("string" == typeof r) return _arrayLikeToArray(r, a);
                var t = ({}).toString.call(r).slice(8, -1);
                return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
            }
        }
        (function(self2) {
            return {
                NativeAbortSignal: self2.AbortSignal,
                NativeAbortController: self2.AbortController
            };
        })(typeof self !== "undefined" ? self : global);
        function createAbortEvent(reason) {
            var event;
            try {
                event = new Event("abort");
            } catch (e) {
                if (typeof document !== "undefined") {
                    if (!document.createEvent) {
                        event = document.createEventObject();
                        event.type = "abort";
                    } else {
                        event = document.createEvent("Event");
                        event.initEvent("abort", false, false);
                    }
                } else {
                    event = {
                        type: "abort",
                        bubbles: false,
                        cancelable: false
                    };
                }
            }
            event.reason = reason;
            return event;
        }
        function normalizeAbortReason(reason) {
            if (reason === void 0) {
                if (typeof document === "undefined") {
                    reason = new Error("This operation was aborted");
                    reason.name = "AbortError";
                } else {
                    try {
                        reason = new DOMException("signal is aborted without reason");
                        Object.defineProperty(reason, "name", {
                            value: "AbortError"
                        });
                    } catch (err) {
                        reason = new Error("This operation was aborted");
                        reason.name = "AbortError";
                    }
                }
            }
            return reason;
        }
        var Emitter = /* @__PURE__ */ function() {
            function Emitter2() {
                _classCallCheck(this, Emitter2);
                Object.defineProperty(this, "listeners", {
                    value: {},
                    writable: true,
                    configurable: true
                });
            }
            return _createClass(Emitter2, [
                {
                    key: "addEventListener",
                    value: function addEventListener(type, callback, options) {
                        if (!(type in this.listeners)) {
                            this.listeners[type] = [];
                        }
                        this.listeners[type].push({
                            callback: callback,
                            options: options
                        });
                    }
                },
                {
                    key: "removeEventListener",
                    value: function removeEventListener(type, callback) {
                        if (!(type in this.listeners)) {
                            return;
                        }
                        var stack = this.listeners[type];
                        for(var i = 0, l = stack.length; i < l; i++){
                            if (stack[i].callback === callback) {
                                stack.splice(i, 1);
                                return;
                            }
                        }
                    }
                },
                {
                    key: "dispatchEvent",
                    value: function dispatchEvent(event) {
                        var _this = this;
                        if (!(event.type in this.listeners)) {
                            return;
                        }
                        var stack = this.listeners[event.type];
                        var stackToCall = stack.slice();
                        var _loop = function _loop2() {
                            var listener = stackToCall[i];
                            try {
                                listener.callback.call(_this, event);
                            } catch (e) {
                                Promise.resolve().then(function() {
                                    throw e;
                                });
                            }
                            if (listener.options && listener.options.once) {
                                _this.removeEventListener(event.type, listener.callback);
                            }
                        };
                        for(var i = 0, l = stackToCall.length; i < l; i++){
                            _loop();
                        }
                        return !event.defaultPrevented;
                    }
                }
            ]);
        }();
        var AbortSignal = /* @__PURE__ */ function(_Emitter) {
            function AbortSignal2() {
                var _this2;
                _classCallCheck(this, AbortSignal2);
                _this2 = _callSuper(this, AbortSignal2);
                if (!_this2.listeners) {
                    Emitter.call(_this2);
                }
                Object.defineProperty(_this2, "aborted", {
                    value: false,
                    writable: true,
                    configurable: true
                });
                Object.defineProperty(_this2, "onabort", {
                    value: null,
                    writable: true,
                    configurable: true
                });
                Object.defineProperty(_this2, "reason", {
                    value: void 0,
                    writable: true,
                    configurable: true
                });
                return _this2;
            }
            _inherits(AbortSignal2, _Emitter);
            return _createClass(AbortSignal2, [
                {
                    key: "toString",
                    value: function toString() {
                        return "[object AbortSignal]";
                    }
                },
                {
                    key: "dispatchEvent",
                    value: function dispatchEvent(event) {
                        if (event.type === "abort") {
                            this.aborted = true;
                            if (typeof this.onabort === "function") {
                                this.onabort.call(this, event);
                            }
                        }
                        _superPropGet(AbortSignal2, "dispatchEvent", this, 3)([
                            event
                        ]);
                    }
                },
                {
                    key: "throwIfAborted",
                    value: function throwIfAborted() {
                        var aborted = this.aborted, _this$reason = this.reason, reason = _this$reason === void 0 ? "Aborted" : _this$reason;
                        if (!aborted) return;
                        throw reason;
                    }
                }
            ], [
                {
                    key: "timeout",
                    value: function timeout(time) {
                        var controller = new AbortController1();
                        setTimeout(function() {
                            return controller.abort(new DOMException("This signal is timeout in ".concat(time, "ms"), "TimeoutError"));
                        }, time);
                        return controller.signal;
                    }
                },
                {
                    key: "any",
                    value: function any(iterable) {
                        var controller = new AbortController1();
                        function abort() {
                            controller.abort(this.reason);
                            clean();
                        }
                        function clean() {
                            var _iterator = _createForOfIteratorHelper(iterable), _step;
                            try {
                                for(_iterator.s(); !(_step = _iterator.n()).done;){
                                    var signal2 = _step.value;
                                    signal2.removeEventListener("abort", abort);
                                }
                            } catch (err) {
                                _iterator.e(err);
                            } finally{
                                _iterator.f();
                            }
                        }
                        var _iterator2 = _createForOfIteratorHelper(iterable), _step2;
                        try {
                            for(_iterator2.s(); !(_step2 = _iterator2.n()).done;){
                                var signal = _step2.value;
                                if (signal.aborted) {
                                    controller.abort(signal.reason);
                                    break;
                                } else signal.addEventListener("abort", abort);
                            }
                        } catch (err) {
                            _iterator2.e(err);
                        } finally{
                            _iterator2.f();
                        }
                        return controller.signal;
                    }
                }
            ]);
        }(Emitter);
        var AbortController1 = /* @__PURE__ */ function() {
            function AbortController2() {
                _classCallCheck(this, AbortController2);
                Object.defineProperty(this, "signal", {
                    value: new AbortSignal(),
                    writable: true,
                    configurable: true
                });
            }
            return _createClass(AbortController2, [
                {
                    key: "abort",
                    value: function abort(reason) {
                        var signalReason = normalizeAbortReason(reason);
                        var event = createAbortEvent(signalReason);
                        this.signal.reason = signalReason;
                        this.signal.dispatchEvent(event);
                    }
                },
                {
                    key: "toString",
                    value: function toString() {
                        return "[object AbortController]";
                    }
                }
            ]);
        }();
        if (typeof Symbol !== "undefined" && Symbol.toStringTag) {
            AbortController1.prototype[Symbol.toStringTag] = "AbortController";
            AbortSignal.prototype[Symbol.toStringTag] = "AbortSignal";
        }
        function polyfillNeeded(self2) {
            if (self2.__FORCE_INSTALL_ABORTCONTROLLER_POLYFILL) {
                console.log("__FORCE_INSTALL_ABORTCONTROLLER_POLYFILL=true is set, will force install polyfill");
                return true;
            }
            return typeof self2.Request === "function" && !self2.Request.prototype.hasOwnProperty("signal") || !self2.AbortController;
        }
        (function(self2) {
            if (!polyfillNeeded(self2)) {
                return;
            }
            self2.AbortController = AbortController1;
            self2.AbortSignal = AbortSignal;
        })(typeof self !== "undefined" ? self : global);
    });
})();
;
(function() {
    // node_modules/whatwg-fetch/fetch.js
    var g = typeof globalThis !== "undefined" && globalThis || typeof self !== "undefined" && self || // eslint-disable-next-line no-undef
    typeof global !== "undefined" && global || {};
    var support = {
        searchParams: "URLSearchParams" in g,
        iterable: "Symbol" in g && "iterator" in Symbol,
        blob: "FileReader" in g && "Blob" in g && function() {
            try {
                new Blob();
                return true;
            } catch (e) {
                return false;
            }
        }(),
        formData: "FormData" in g,
        arrayBuffer: "ArrayBuffer" in g
    };
    function isDataView(obj) {
        return obj && DataView.prototype.isPrototypeOf(obj);
    }
    if (support.arrayBuffer) {
        viewClasses = [
            "[object Int8Array]",
            "[object Uint8Array]",
            "[object Uint8ClampedArray]",
            "[object Int16Array]",
            "[object Uint16Array]",
            "[object Int32Array]",
            "[object Uint32Array]",
            "[object Float32Array]",
            "[object Float64Array]"
        ];
        isArrayBufferView = ArrayBuffer.isView || function(obj) {
            return obj && viewClasses.indexOf(Object.prototype.toString.call(obj)) > -1;
        };
    }
    var viewClasses;
    var isArrayBufferView;
    function normalizeName(name) {
        if (typeof name !== "string") {
            name = String(name);
        }
        if (/[^a-z0-9\-#$%&'*+.^_`|~!]/i.test(name) || name === "") {
            throw new TypeError('Invalid character in header field name: "' + name + '"');
        }
        return name.toLowerCase();
    }
    function normalizeValue(value) {
        if (typeof value !== "string") {
            value = String(value);
        }
        return value;
    }
    function iteratorFor(items) {
        var iterator = {
            next: function next() {
                var value = items.shift();
                return {
                    done: value === void 0,
                    value: value
                };
            }
        };
        if (support.iterable) {
            iterator[Symbol.iterator] = function() {
                return iterator;
            };
        }
        return iterator;
    }
    function Headers(headers) {
        this.map = {};
        if (headers instanceof Headers) {
            headers.forEach(function(value, name) {
                this.append(name, value);
            }, this);
        } else if (Array.isArray(headers)) {
            headers.forEach(function(header) {
                if (header.length != 2) {
                    throw new TypeError("Headers constructor: expected name/value pair to be length 2, found" + header.length);
                }
                this.append(header[0], header[1]);
            }, this);
        } else if (headers) {
            Object.getOwnPropertyNames(headers).forEach(function(name) {
                this.append(name, headers[name]);
            }, this);
        }
    }
    Headers.prototype.append = function(name, value) {
        name = normalizeName(name);
        value = normalizeValue(value);
        var oldValue = this.map[name];
        this.map[name] = oldValue ? oldValue + ", " + value : value;
    };
    Headers.prototype["delete"] = function(name) {
        delete this.map[normalizeName(name)];
    };
    Headers.prototype.get = function(name) {
        name = normalizeName(name);
        return this.has(name) ? this.map[name] : null;
    };
    Headers.prototype.has = function(name) {
        return this.map.hasOwnProperty(normalizeName(name));
    };
    Headers.prototype.set = function(name, value) {
        this.map[normalizeName(name)] = normalizeValue(value);
    };
    Headers.prototype.forEach = function(callback, thisArg) {
        for(var name in this.map){
            if (this.map.hasOwnProperty(name)) {
                callback.call(thisArg, this.map[name], name, this);
            }
        }
    };
    Headers.prototype.keys = function() {
        var items = [];
        this.forEach(function(value, name) {
            items.push(name);
        });
        return iteratorFor(items);
    };
    Headers.prototype.values = function() {
        var items = [];
        this.forEach(function(value) {
            items.push(value);
        });
        return iteratorFor(items);
    };
    Headers.prototype.entries = function() {
        var items = [];
        this.forEach(function(value, name) {
            items.push([
                name,
                value
            ]);
        });
        return iteratorFor(items);
    };
    if (support.iterable) {
        Headers.prototype[Symbol.iterator] = Headers.prototype.entries;
    }
    function consumed(body) {
        if (body._noBody) return;
        if (body.bodyUsed) {
            return Promise.reject(new TypeError("Already read"));
        }
        body.bodyUsed = true;
    }
    function fileReaderReady(reader) {
        return new Promise(function(resolve, reject) {
            reader.onload = function() {
                resolve(reader.result);
            };
            reader.onerror = function() {
                reject(reader.error);
            };
        });
    }
    function readBlobAsArrayBuffer(blob) {
        var reader = new FileReader();
        var promise = fileReaderReady(reader);
        reader.readAsArrayBuffer(blob);
        return promise;
    }
    function readBlobAsText(blob) {
        var reader = new FileReader();
        var promise = fileReaderReady(reader);
        var match = /charset=([A-Za-z0-9_-]+)/.exec(blob.type);
        var encoding = match ? match[1] : "utf-8";
        reader.readAsText(blob, encoding);
        return promise;
    }
    function readArrayBufferAsText(buf) {
        var view = new Uint8Array(buf);
        var chars = new Array(view.length);
        for(var i = 0; i < view.length; i++){
            chars[i] = String.fromCharCode(view[i]);
        }
        return chars.join("");
    }
    function bufferClone(buf) {
        if (buf.slice) {
            return buf.slice(0);
        } else {
            var view = new Uint8Array(buf.byteLength);
            view.set(new Uint8Array(buf));
            return view.buffer;
        }
    }
    function Body() {
        this.bodyUsed = false;
        this._initBody = function(body) {
            this.bodyUsed = this.bodyUsed;
            this._bodyInit = body;
            if (!body) {
                this._noBody = true;
                this._bodyText = "";
            } else if (typeof body === "string") {
                this._bodyText = body;
            } else if (support.blob && Blob.prototype.isPrototypeOf(body)) {
                this._bodyBlob = body;
            } else if (support.formData && FormData.prototype.isPrototypeOf(body)) {
                this._bodyFormData = body;
            } else if (support.searchParams && URLSearchParams.prototype.isPrototypeOf(body)) {
                this._bodyText = body.toString();
            } else if (support.arrayBuffer && support.blob && isDataView(body)) {
                this._bodyArrayBuffer = bufferClone(body.buffer);
                this._bodyInit = new Blob([
                    this._bodyArrayBuffer
                ]);
            } else if (support.arrayBuffer && (ArrayBuffer.prototype.isPrototypeOf(body) || isArrayBufferView(body))) {
                this._bodyArrayBuffer = bufferClone(body);
            } else {
                this._bodyText = body = Object.prototype.toString.call(body);
            }
            if (!this.headers.get("content-type")) {
                if (typeof body === "string") {
                    this.headers.set("content-type", "text/plain;charset=UTF-8");
                } else if (this._bodyBlob && this._bodyBlob.type) {
                    this.headers.set("content-type", this._bodyBlob.type);
                } else if (support.searchParams && URLSearchParams.prototype.isPrototypeOf(body)) {
                    this.headers.set("content-type", "application/x-www-form-urlencoded;charset=UTF-8");
                }
            }
        };
        if (support.blob) {
            this.blob = function() {
                var rejected = consumed(this);
                if (rejected) {
                    return rejected;
                }
                if (this._bodyBlob) {
                    return Promise.resolve(this._bodyBlob);
                } else if (this._bodyArrayBuffer) {
                    return Promise.resolve(new Blob([
                        this._bodyArrayBuffer
                    ]));
                } else if (this._bodyFormData) {
                    throw new Error("could not read FormData body as blob");
                } else {
                    return Promise.resolve(new Blob([
                        this._bodyText
                    ]));
                }
            };
        }
        this.arrayBuffer = function() {
            if (this._bodyArrayBuffer) {
                var isConsumed = consumed(this);
                if (isConsumed) {
                    return isConsumed;
                } else if (ArrayBuffer.isView(this._bodyArrayBuffer)) {
                    return Promise.resolve(this._bodyArrayBuffer.buffer.slice(this._bodyArrayBuffer.byteOffset, this._bodyArrayBuffer.byteOffset + this._bodyArrayBuffer.byteLength));
                } else {
                    return Promise.resolve(this._bodyArrayBuffer);
                }
            } else if (support.blob) {
                return this.blob().then(readBlobAsArrayBuffer);
            } else {
                throw new Error("could not read as ArrayBuffer");
            }
        };
        this.text = function() {
            var rejected = consumed(this);
            if (rejected) {
                return rejected;
            }
            if (this._bodyBlob) {
                return readBlobAsText(this._bodyBlob);
            } else if (this._bodyArrayBuffer) {
                return Promise.resolve(readArrayBufferAsText(this._bodyArrayBuffer));
            } else if (this._bodyFormData) {
                throw new Error("could not read FormData body as text");
            } else {
                return Promise.resolve(this._bodyText);
            }
        };
        if (support.formData) {
            this.formData = function() {
                return this.text().then(decode);
            };
        }
        this.json = function() {
            return this.text().then(JSON.parse);
        };
        return this;
    }
    var methods = [
        "CONNECT",
        "DELETE",
        "GET",
        "HEAD",
        "OPTIONS",
        "PATCH",
        "POST",
        "PUT",
        "TRACE"
    ];
    function normalizeMethod(method) {
        var upcased = method.toUpperCase();
        return methods.indexOf(upcased) > -1 ? upcased : method;
    }
    function Request(input, options) {
        if (!(this instanceof Request)) {
            throw new TypeError('Please use the "new" operator, this DOM object constructor cannot be called as a function.');
        }
        options = options || {};
        var body = options.body;
        if (input instanceof Request) {
            if (input.bodyUsed) {
                throw new TypeError("Already read");
            }
            this.url = input.url;
            this.credentials = input.credentials;
            if (!options.headers) {
                this.headers = new Headers(input.headers);
            }
            this.method = input.method;
            this.mode = input.mode;
            this.signal = input.signal;
            if (!body && input._bodyInit != null) {
                body = input._bodyInit;
                input.bodyUsed = true;
            }
        } else {
            this.url = String(input);
        }
        this.credentials = options.credentials || this.credentials || "same-origin";
        if (options.headers || !this.headers) {
            this.headers = new Headers(options.headers);
        }
        this.method = normalizeMethod(options.method || this.method || "GET");
        this.mode = options.mode || this.mode || null;
        this.signal = options.signal || this.signal || function() {
            if ("AbortController" in g) {
                var ctrl = new AbortController();
                return ctrl.signal;
            }
        }();
        this.referrer = null;
        if ((this.method === "GET" || this.method === "HEAD") && body) {
            throw new TypeError("Body not allowed for GET or HEAD requests");
        }
        this._initBody(body);
        if (this.method === "GET" || this.method === "HEAD") {
            if (options.cache === "no-store" || options.cache === "no-cache") {
                var reParamSearch = /([?&])_=[^&]*/;
                if (reParamSearch.test(this.url)) {
                    this.url = this.url.replace(reParamSearch, "$1_=" + (/* @__PURE__ */ new Date()).getTime());
                } else {
                    var reQueryString = /\?/;
                    this.url += (reQueryString.test(this.url) ? "&" : "?") + "_=" + (/* @__PURE__ */ new Date()).getTime();
                }
            }
        }
    }
    Request.prototype.clone = function() {
        return new Request(this, {
            body: this._bodyInit
        });
    };
    function decode(body) {
        var form = new FormData();
        body.trim().split("&").forEach(function(bytes) {
            if (bytes) {
                var split = bytes.split("=");
                var name = split.shift().replace(/\+/g, " ");
                var value = split.join("=").replace(/\+/g, " ");
                form.append(decodeURIComponent(name), decodeURIComponent(value));
            }
        });
        return form;
    }
    function parseHeaders(rawHeaders) {
        var headers = new Headers();
        var preProcessedHeaders = rawHeaders.replace(/\r?\n[\t ]+/g, " ");
        preProcessedHeaders.split("\r").map(function(header) {
            return header.indexOf("\n") === 0 ? header.substr(1, header.length) : header;
        }).forEach(function(line) {
            var parts = line.split(":");
            var key = parts.shift().trim();
            if (key) {
                var value = parts.join(":").trim();
                try {
                    headers.append(key, value);
                } catch (error) {
                    console.warn("Response " + error.message);
                }
            }
        });
        return headers;
    }
    Body.call(Request.prototype);
    function Response(bodyInit, options) {
        if (!(this instanceof Response)) {
            throw new TypeError('Please use the "new" operator, this DOM object constructor cannot be called as a function.');
        }
        if (!options) {
            options = {};
        }
        this.type = "default";
        this.status = options.status === void 0 ? 200 : options.status;
        if (this.status < 200 || this.status > 599) {
            throw new RangeError("Failed to construct 'Response': The status provided (0) is outside the range [200, 599].");
        }
        this.ok = this.status >= 200 && this.status < 300;
        this.statusText = options.statusText === void 0 ? "" : "" + options.statusText;
        this.headers = new Headers(options.headers);
        this.url = options.url || "";
        this._initBody(bodyInit);
    }
    Body.call(Response.prototype);
    Response.prototype.clone = function() {
        return new Response(this._bodyInit, {
            status: this.status,
            statusText: this.statusText,
            headers: new Headers(this.headers),
            url: this.url
        });
    };
    Response.error = function() {
        var response = new Response(null, {
            status: 200,
            statusText: ""
        });
        response.ok = false;
        response.status = 0;
        response.type = "error";
        return response;
    };
    var redirectStatuses = [
        301,
        302,
        303,
        307,
        308
    ];
    Response.redirect = function(url, status) {
        if (redirectStatuses.indexOf(status) === -1) {
            throw new RangeError("Invalid status code");
        }
        return new Response(null, {
            status: status,
            headers: {
                location: url
            }
        });
    };
    var DOMException1 = g.DOMException;
    try {
        new DOMException1();
    } catch (err) {
        DOMException1 = function DOMException1(message, name) {
            this.message = message;
            this.name = name;
            var error = Error(message);
            this.stack = error.stack;
        };
        DOMException1.prototype = Object.create(Error.prototype);
        DOMException1.prototype.constructor = DOMException1;
    }
    function fetch(input, init) {
        return new Promise(function(resolve, reject) {
            var request = new Request(input, init);
            if (request.signal && request.signal.aborted) {
                return reject(new DOMException1("Aborted", "AbortError"));
            }
            var xhr = new XMLHttpRequest();
            function abortXhr() {
                xhr.abort();
            }
            xhr.onload = function() {
                var options = {
                    statusText: xhr.statusText,
                    headers: parseHeaders(xhr.getAllResponseHeaders() || "")
                };
                if (request.url.indexOf("file://") === 0 && (xhr.status < 200 || xhr.status > 599)) {
                    options.status = 200;
                } else {
                    options.status = xhr.status;
                }
                options.url = "responseURL" in xhr ? xhr.responseURL : options.headers.get("X-Request-URL");
                var body = "response" in xhr ? xhr.response : xhr.responseText;
                setTimeout(function() {
                    resolve(new Response(body, options));
                }, 0);
            };
            xhr.onerror = function() {
                setTimeout(function() {
                    reject(new TypeError("Network request failed"));
                }, 0);
            };
            xhr.ontimeout = function() {
                setTimeout(function() {
                    reject(new TypeError("Network request timed out"));
                }, 0);
            };
            xhr.onabort = function() {
                setTimeout(function() {
                    reject(new DOMException1("Aborted", "AbortError"));
                }, 0);
            };
            function fixUrl(url) {
                try {
                    return url === "" && g.location.href ? g.location.href : url;
                } catch (e) {
                    return url;
                }
            }
            xhr.open(request.method, fixUrl(request.url), true);
            if (request.credentials === "include") {
                xhr.withCredentials = true;
            } else if (request.credentials === "omit") {
                xhr.withCredentials = false;
            }
            if ("responseType" in xhr) {
                if (support.blob) {
                    xhr.responseType = "blob";
                } else if (support.arrayBuffer) {
                    xhr.responseType = "arraybuffer";
                }
            }
            if (init && typeof init.headers === "object" && !(init.headers instanceof Headers || g.Headers && init.headers instanceof g.Headers)) {
                var names = [];
                Object.getOwnPropertyNames(init.headers).forEach(function(name) {
                    names.push(normalizeName(name));
                    xhr.setRequestHeader(name, normalizeValue(init.headers[name]));
                });
                request.headers.forEach(function(value, name) {
                    if (names.indexOf(name) === -1) {
                        xhr.setRequestHeader(name, value);
                    }
                });
            } else {
                request.headers.forEach(function(value, name) {
                    xhr.setRequestHeader(name, value);
                });
            }
            if (request.signal) {
                request.signal.addEventListener("abort", abortXhr);
                xhr.onreadystatechange = function() {
                    if (xhr.readyState === 4) {
                        request.signal.removeEventListener("abort", abortXhr);
                    }
                };
            }
            xhr.send(typeof request._bodyInit === "undefined" ? null : request._bodyInit);
        });
    }
    fetch.polyfill = true;
    if (!g.fetch) {
        g.fetch = fetch;
        g.Headers = Headers;
        g.Request = Request;
        g.Response = Response;
    }
})();

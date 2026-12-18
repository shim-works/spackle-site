"use strict";
var shimAbort = function() {
    var __defProp = Object.defineProperty;
    var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames = Object.getOwnPropertyNames;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    var __export = function __export(target, all) {
        for(var name in all)__defProp(target, name, {
            get: all[name],
            enumerable: true
        });
    };
    var __copyProps = function __copyProps(to, from, except, desc) {
        if (from && typeof from === "object" || typeof from === "function") {
            var _loop = function _loop(_i, __getOwnPropNames1) {
                var key = __getOwnPropNames1[_i];
                if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
                    get: function get() {
                        return from[key];
                    },
                    enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
                });
            };
            for(var _i = 0, __getOwnPropNames1 = __getOwnPropNames(from); _i < __getOwnPropNames1.length; _i++)_loop(_i, __getOwnPropNames1);
        }
        return to;
    };
    var __toCommonJS = function __toCommonJS(mod) {
        return __copyProps(__defProp({}, "__esModule", {
            value: true
        }), mod);
    };
    // src/index.ts
    var src_exports = {};
    __export(src_exports, {
        AbortController: function AbortController1() {
            return AbortController;
        },
        AbortSignal: function AbortSignal1() {
            return AbortSignal;
        }
    });
    // src/mark.ts
    var mark = function mark(fn) {
        try {
            Object.defineProperty(fn, "__polyfilled", {
                value: true
            });
        } catch (e) {}
    };
    // src/define.ts
    var define = function define(owner, key, value) {
        try {
            Object.defineProperty(owner, key, {
                value: value,
                writable: true,
                enumerable: false,
                configurable: true
            });
        } catch (e) {
            var assignError = null;
            try {
                owner[key] = value;
            } catch (error) {
                assignError = error;
            }
            if (owner[key] !== value) {
                console.warn("@shim-works: could not install " + String(key) + ", its owner is locked", e, assignError);
                return;
            }
        }
        try {
            Object.defineProperty(value, "name", {
                value: key,
                configurable: true
            });
        } catch (e) {}
        mark(value);
    };
    // src/define-getter.ts
    var defineGetter = function defineGetter(owner, key, getter) {
        mark(getter);
        try {
            Object.defineProperty(getter, "name", {
                value: "get " + key,
                configurable: true
            });
        } catch (e) {}
        try {
            Object.defineProperty(owner, key, {
                configurable: true,
                enumerable: false,
                get: getter
            });
        } catch (e) {
            console.warn("@shim-works: could not install " + String(key) + ", its owner is locked", e);
        }
    };
    // src/abort.ts
    var hasSymbol = typeof Symbol === "function";
    var REASON = hasSymbol ? /* @__PURE__ */ Symbol("reason") : "_reason";
    var LISTENERS = hasSymbol ? /* @__PURE__ */ Symbol("listeners") : "_listeners";
    var ONABORT = hasSymbol ? /* @__PURE__ */ Symbol("onabort") : "_onabort";
    var DEPENDENTS = hasSymbol ? /* @__PURE__ */ Symbol("dependents") : "_dependents";
    var SOURCES = hasSymbol ? /* @__PURE__ */ Symbol("sources") : "_sources";
    var SIGNAL = hasSymbol ? /* @__PURE__ */ Symbol("signal") : "_signal";
    var REMOVERS = hasSymbol ? /* @__PURE__ */ Symbol("removers") : "_removers";
    var CAPTURE = 1;
    var ONCE = 2;
    var HAS_REMOVER = 4;
    var DEFAULT_REASON = {};
    var canConstructDOMException = false;
    try {
        canConstructDOMException = new DOMException("", "AbortError").name === "AbortError";
    } catch (e) {
        canConstructDOMException = false;
    }
    var canRetargetEvent = false;
    try {
        var probe = new Event("abort");
        var target = {};
        Object.defineProperty(probe, "target", {
            value: target,
            configurable: true
        });
        Object.defineProperty(probe, "currentTarget", {
            value: target,
            configurable: true
        });
        canRetargetEvent = probe.target === target && probe.currentTarget === target;
    } catch (e) {
        canRetargetEvent = false;
    }
    function PlainEvent(type, target) {
        this.type = type;
        this.target = target;
        this.currentTarget = target;
        this.srcElement = target;
        this.timeStamp = Date.now();
        this._isStopped = false;
    }
    var hasEvent = typeof Event === "function";
    var plainEventPrototype = hasEvent ? Object.create(Event.prototype) : {};
    PlainEvent.prototype = plainEventPrototype;
    var plainConstants = {
        constructor: PlainEvent,
        type: "",
        target: null,
        currentTarget: null,
        srcElement: null,
        timeStamp: 0,
        eventPhase: 2,
        bubbles: false,
        cancelable: false,
        composed: false,
        defaultPrevented: false,
        isTrusted: false,
        cancelBubble: false,
        returnValue: true,
        preventDefault: function preventDefault() {},
        stopPropagation: function stopPropagation() {
            Object.defineProperty(this, "cancelBubble", {
                value: true,
                writable: true,
                configurable: true
            });
        },
        stopImmediatePropagation: function stopImmediatePropagation() {
            this._isStopped = true;
        },
        composedPath: function composedPath() {
            return [
                this.currentTarget
            ];
        }
    };
    for(var name in plainConstants){
        Object.defineProperty(plainEventPrototype, name, {
            value: plainConstants[name],
            writable: true,
            configurable: true
        });
    }
    if (hasEvent) {
        var fresh = new Event("abort");
        var names = Object.getOwnPropertyNames(Event.prototype);
        for(var i = 0; i < names.length; i++){
            var descriptor = Object.getOwnPropertyDescriptor(Event.prototype, names[i]);
            var isUnshadowedGetter = descriptor !== void 0 && descriptor.get !== void 0 && !plainEventPrototype.hasOwnProperty(names[i]);
            if (isUnshadowedGetter) {
                Object.defineProperty(plainEventPrototype, names[i], {
                    value: fresh[names[i]],
                    writable: true,
                    configurable: true
                });
            }
        }
    }
    function AbortSignal() {
        throw new TypeError("Illegal constructor");
    }
    function Signal() {
        this[REASON] = void 0;
        this[LISTENERS] = null;
        this[ONABORT] = void 0;
        this[DEPENDENTS] = null;
        this[SOURCES] = null;
    }
    Signal.prototype = AbortSignal.prototype;
    var signalPrototype = AbortSignal.prototype;
    var abortSignal = function abortSignal(signal, reason) {
        if (signal[REASON] !== void 0) {
            return;
        }
        signal[REASON] = reason === void 0 ? DEFAULT_REASON : reason;
        var dependents = signal[DEPENDENTS];
        var fire = null;
        if (dependents !== null) {
            signal[DEPENDENTS] = null;
            var shared = signal.reason;
            for(var i = 0; i < dependents.length; i++){
                var dependent = dependents[i];
                if (dependent !== null && dependent[REASON] === void 0) {
                    dependent[REASON] = shared;
                    if (fire === null) {
                        fire = [];
                    }
                    fire.push(dependent);
                }
            }
        }
        var count = fire === null ? 1 : fire.length + 1;
        for(var n = 0; n < count; n++){
            var target = n === 0 ? signal : fire[n - 1];
            var sources = target[SOURCES];
            if (sources !== null) {
                target[SOURCES] = null;
                for(var i1 = 0; i1 < sources.length; i1 += 2){
                    var list = sources[i1][DEPENDENTS];
                    var at = sources[i1 + 1];
                    if (list !== null && list[at] === target) {
                        list[at] = null;
                    }
                }
            }
        }
        for(var n1 = 0; n1 < count; n1++){
            var target1 = n1 === 0 ? signal : fire[n1 - 1];
            target1.dispatchEvent(new PlainEvent("abort", target1));
        }
    };
    Object.defineProperty(signalPrototype, "aborted", {
        configurable: true,
        enumerable: true,
        get: function get() {
            return this[REASON] !== void 0;
        }
    });
    Object.defineProperty(signalPrototype, "reason", {
        configurable: true,
        enumerable: true,
        get: function get() {
            if (this[REASON] === DEFAULT_REASON) {
                if (canConstructDOMException) {
                    this[REASON] = new DOMException("signal is aborted without reason", "AbortError");
                } else {
                    var limit = Error.stackTraceLimit;
                    Error.stackTraceLimit = 0;
                    var error = new Error("signal is aborted without reason");
                    Error.stackTraceLimit = limit;
                    error.name = "AbortError";
                    error.code = 20;
                    this[REASON] = error;
                }
            }
            return this[REASON];
        }
    });
    function callOnabort(event) {
        var handler = this[ONABORT];
        if (typeof handler === "function") {
            handler.call(this, event);
        }
    }
    Object.defineProperty(signalPrototype, "onabort", {
        configurable: true,
        enumerable: true,
        get: function get() {
            return this[ONABORT] === void 0 ? null : this[ONABORT];
        },
        set: function set(value) {
            var isCallable = typeof value === "function" || typeof value === "object" && value !== null;
            var handler = isCallable ? value : null;
            if (this[ONABORT] === void 0 && handler !== null) {
                this.addEventListener("abort", callOnabort);
            }
            if (this[ONABORT] !== void 0 || handler !== null) {
                this[ONABORT] = handler;
            }
        }
    });
    signalPrototype.throwIfAborted = function() {
        if (this[REASON] !== void 0) {
            throw this.reason;
        }
    };
    signalPrototype.addEventListener = function(type, callback, options) {
        if (callback === null || callback === void 0) {
            return;
        }
        var flags = 0;
        var removeOn = null;
        if (options === true) {
            flags = CAPTURE;
        } else if (typeof options === "object" && options !== null) {
            if (options.capture) {
                flags = CAPTURE;
            }
            if (options.once) {
                flags = flags | ONCE;
            }
            if (options.signal !== void 0 && options.signal !== null) {
                removeOn = options.signal;
                if (removeOn.aborted) {
                    return;
                }
                flags = flags | HAS_REMOVER;
            }
        }
        var name = "" + type;
        var list = this[LISTENERS];
        if (list === null) {
            this[LISTENERS] = [
                name,
                callback,
                flags
            ];
        } else {
            var i = 0;
            for(; i < list.length && list[i] !== void 0; i += 3){
                var isSameListener = list[i] === name && list[i + 1] === callback && (list[i + 2] & CAPTURE) === (flags & CAPTURE);
                if (isSameListener) {
                    return;
                }
            }
            if (i < list.length) {
                list[i] = name;
                list[i + 1] = callback;
                list[i + 2] = flags;
            } else {
                list.push(name, callback, flags);
            }
        }
        if (removeOn !== null) {
            var target = this;
            var isCapture = (flags & CAPTURE) !== 0;
            var remover = function remover() {
                target.removeEventListener(name, callback, isCapture);
            };
            var removers = this[REMOVERS];
            if (removers === void 0) {
                removers = this[REMOVERS] = [];
            }
            removers.push(name, callback, flags & CAPTURE, removeOn, remover);
            removeOn.addEventListener("abort", remover);
        }
    };
    signalPrototype.removeEventListener = function(type, callback, options) {
        var list = this[LISTENERS];
        if (list === null) {
            return;
        }
        var isObjectOptions = typeof options === "object" && options !== null;
        var isCapture = options === true || isObjectOptions && !!options.capture;
        var capture = isCapture ? CAPTURE : 0;
        var name = "" + type;
        for(var at = 0; at < list.length && list[at] !== void 0; at += 3){
            var isSameListener = list[at] === name && list[at + 1] === callback && (list[at + 2] & CAPTURE) === capture;
            if (isSameListener) {
                var flags = list[at + 2];
                var i = at + 3;
                for(; i < list.length && list[i] !== void 0; i++){
                    list[i - 3] = list[i];
                }
                list[i - 3] = void 0;
                list[i - 2] = void 0;
                list[i - 1] = void 0;
                if ((flags & HAS_REMOVER) !== 0) {
                    var removers = this[REMOVERS];
                    for(var r = 0; r < removers.length; r += 5){
                        var isSameRemover = removers[r] === name && removers[r + 1] === callback && removers[r + 2] === capture;
                        if (isSameRemover) {
                            removers[r + 3].removeEventListener("abort", removers[r + 4]);
                            for(var k = r + 5; k < removers.length; k++){
                                removers[k - 5] = removers[k];
                            }
                            removers.length = removers.length - 5;
                            break;
                        }
                    }
                }
                return;
            }
        }
    };
    signalPrototype.dispatchEvent = function(event) {
        var list = this[LISTENERS];
        var isPlainEvent = event._isStopped !== void 0;
        if (!isPlainEvent && event.target !== this && canRetargetEvent) {
            Object.defineProperty(event, "target", {
                value: this,
                configurable: true
            });
            Object.defineProperty(event, "currentTarget", {
                value: this,
                configurable: true
            });
            Object.defineProperty(event, "srcElement", {
                value: this,
                configurable: true
            });
            Object.defineProperty(event, "eventPhase", {
                value: 2,
                configurable: true
            });
        }
        if (list === null || list[0] === void 0) {
            return !event.defaultPrevented;
        }
        if (list.length === 3 || list[3] === void 0) {
            if (list[0] === event.type) {
                var callback = list[1];
                var flags = list[2];
                var isOnce = (flags & ONCE) !== 0;
                var hasRemover = (flags & HAS_REMOVER) !== 0;
                if (isOnce && hasRemover) {
                    this.removeEventListener(list[0], callback, (flags & CAPTURE) !== 0);
                } else if (isOnce) {
                    list[0] = void 0;
                    list[1] = void 0;
                    list[2] = void 0;
                }
                try {
                    if (typeof callback === "function") {
                        callback.call(this, event);
                    } else if (typeof callback.handleEvent === "function") {
                        callback.handleEvent(event);
                    }
                } catch (error) {
                    setTimeout(function(thrown) {
                        throw thrown;
                    }, 0, error);
                }
            }
            return !event.defaultPrevented;
        }
        var snapshot = list.slice();
        var type = event.type;
        var isStopped = false;
        var ownStop = event.stopImmediatePropagation;
        if (!isPlainEvent && canRetargetEvent) {
            try {
                Object.defineProperty(event, "stopImmediatePropagation", {
                    configurable: true,
                    value: function value() {
                        isStopped = true;
                        ownStop.call(this);
                    }
                });
            } catch (e) {
                console.warn("@shim-works: stopImmediatePropagation is read-only here, so it will not stop other abort listeners", e);
            }
        }
        for(var phase = CAPTURE; phase >= 0 && !isStopped; phase--){
            for(var i = 0; i < snapshot.length && snapshot[i] !== void 0 && !isStopped; i += 3){
                var flags1 = snapshot[i + 2];
                var isOtherType = snapshot[i] !== type;
                var isOtherPhase = (flags1 & CAPTURE) !== phase;
                if (isOtherType || isOtherPhase) {
                    continue;
                }
                var callback1 = snapshot[i + 1];
                var live = -1;
                for(var j = 0; j < list.length && list[j] !== void 0; j += 3){
                    var isSameListener = list[j] === type && list[j + 1] === callback1 && list[j + 2] === flags1;
                    if (isSameListener) {
                        live = j;
                        break;
                    }
                }
                if (live === -1) {
                    continue;
                }
                var isOnce1 = (flags1 & ONCE) !== 0;
                var hasRemover1 = (flags1 & HAS_REMOVER) !== 0;
                if (isOnce1 && hasRemover1) {
                    this.removeEventListener(type, callback1, (flags1 & CAPTURE) !== 0);
                } else if (isOnce1) {
                    var k = live + 3;
                    for(; k < list.length && list[k] !== void 0; k++){
                        list[k - 3] = list[k];
                    }
                    list[k - 3] = void 0;
                    list[k - 2] = void 0;
                    list[k - 1] = void 0;
                }
                try {
                    if (typeof callback1 === "function") {
                        callback1.call(this, event);
                    } else if (typeof callback1.handleEvent === "function") {
                        callback1.handleEvent(event);
                    }
                } catch (error) {
                    setTimeout(function(thrown) {
                        throw thrown;
                    }, 0, error);
                }
                if (event._isStopped === true) {
                    isStopped = true;
                }
            }
        }
        return !event.defaultPrevented;
    };
    AbortSignal.abort = function(reason) {
        var signal = new Signal();
        signal[REASON] = reason === void 0 ? DEFAULT_REASON : reason;
        return signal;
    };
    var onTimeout = function onTimeout(signal) {
        if (canConstructDOMException) {
            abortSignal(signal, new DOMException("signal timed out", "TimeoutError"));
            return;
        }
        var error = new Error("signal timed out");
        error.name = "TimeoutError";
        error.code = 23;
        abortSignal(signal, error);
    };
    AbortSignal.timeout = function(milliseconds) {
        var ms = Number(milliseconds);
        var isOutOfRange = isNaN(ms) || ms < 0 || ms === Infinity;
        if (isOutOfRange) {
            throw new TypeError("Failed to execute 'timeout' on 'AbortSignal': Value is outside the 'unsigned long long' value range.");
        }
        var signal = new Signal();
        setTimeout(onTimeout, ms, signal);
        return signal;
    };
    AbortSignal.any = function(signals) {
        var list = [];
        var isMissing = signals === null || signals === void 0;
        var isArrayLike = !isMissing && typeof signals.length === "number";
        if (isArrayLike) {
            for(var i = 0; i < signals.length; i++){
                list.push(signals[i]);
            }
        } else {
            var isIterable = !isMissing && hasSymbol && typeof signals[Symbol.iterator] === "function";
            if (!isIterable) {
                throw new TypeError("Failed to execute 'any' on 'AbortSignal': The provided value cannot be converted to a sequence.");
            }
            var iterator = signals[Symbol.iterator]();
            for(var step = iterator.next(); !step.done; step = iterator.next()){
                list.push(step.value);
            }
        }
        var result = new Signal();
        for(var i1 = 0; i1 < list.length; i1++){
            if (list[i1].aborted) {
                result[REASON] = list[i1].reason;
                return result;
            }
        }
        var sources = [];
        result[SOURCES] = sources;
        var foreign = null;
        for(var i2 = 0; i2 < list.length; i2++){
            var given = list[i2];
            if (!(given instanceof Signal)) {
                if (foreign === null) {
                    foreign = [];
                }
                foreign.push(given);
                continue;
            }
            var own = given[SOURCES];
            var count = own === null ? 1 : own.length / 2;
            for(var j = 0; j < count; j++){
                var source = own === null ? given : own[j * 2];
                if (sources.indexOf(source) !== -1) {
                    continue;
                }
                var dependents = source[DEPENDENTS];
                if (dependents === null) {
                    source[DEPENDENTS] = [
                        result
                    ];
                    sources.push(source, 0);
                    continue;
                }
                var length = dependents.length;
                var isPowerOfTwo = (length & length - 1) === 0;
                if (length >= 16 && isPowerOfTwo) {
                    var write = 0;
                    for(var read = 0; read < length; read++){
                        var moved = dependents[read];
                        if (moved === null) {
                            continue;
                        }
                        if (write !== read) {
                            dependents[write] = moved;
                            var pairs = moved[SOURCES];
                            for(var k = 0; k < pairs.length; k += 2){
                                if (pairs[k] === source) {
                                    pairs[k + 1] = write;
                                }
                            }
                        }
                        write++;
                    }
                    dependents.length = write;
                }
                dependents.push(result);
                sources.push(source, dependents.length - 1);
            }
        }
        if (foreign !== null) {
            var follow = function follow1() {
                for(var i = 0; i < foreign.length; i++){
                    foreign[i].removeEventListener("abort", follow);
                }
                abortSignal(result, this.reason);
            };
            for(var i3 = 0; i3 < foreign.length; i3++){
                foreign[i3].addEventListener("abort", follow);
            }
        }
        return result;
    };
    function AbortController() {
        this[SIGNAL] = new Signal();
    }
    var controllerPrototype = AbortController.prototype;
    Object.defineProperty(controllerPrototype, "signal", {
        configurable: true,
        enumerable: true,
        get: function get() {
            return this[SIGNAL];
        }
    });
    controllerPrototype.abort = function(reason) {
        abortSignal(this[SIGNAL], reason);
    };
    if (hasSymbol && Symbol.toStringTag) {
        Object.defineProperty(signalPrototype, Symbol.toStringTag, {
            value: "AbortSignal",
            configurable: true
        });
        Object.defineProperty(controllerPrototype, Symbol.toStringTag, {
            value: "AbortController",
            configurable: true
        });
    }
    // src/index.ts
    var scope = typeof self !== "undefined" ? self : globalThis;
    var NativeController = scope.AbortController;
    var NativeSignal = scope.AbortSignal;
    var hasNativePair = typeof NativeController === "function" && typeof NativeSignal === "function";
    if (!hasNativePair) {
        define(scope, "AbortController", AbortController);
        define(scope, "AbortSignal", AbortSignal);
        var nativeFetch = scope.fetch;
        var isNativeFetch = typeof nativeFetch === "function" && nativeFetch.polyfill !== true;
        if (isNativeFetch) {
            var NativeRequest = scope.Request;
            var isRequestWithoutSignal = typeof NativeRequest === "function" && !("signal" in NativeRequest.prototype);
            if (isRequestWithoutSignal) {
                var SignalRequest = function Request(input, init) {
                    var signal;
                    var plainInit = init;
                    var hasInitSignal = !!init && init.signal !== void 0;
                    if (hasInitSignal) {
                        signal = init.signal;
                        plainInit = {};
                        for(var name in init){
                            if (name !== "signal") {
                                plainInit[name] = init[name];
                            }
                        }
                    } else if (input instanceof NativeRequest) {
                        signal = input.signal;
                    }
                    if (signal === void 0 || signal === null) {
                        signal = new AbortController().signal;
                    }
                    var request = new NativeRequest(input, plainInit);
                    Object.defineProperty(request, "signal", {
                        value: signal,
                        configurable: true
                    });
                    return request;
                };
                SignalRequest.prototype = NativeRequest.prototype;
                define(scope, "Request", SignalRequest);
                var nativeClone = NativeRequest.prototype.clone;
                define(NativeRequest.prototype, "clone", function() {
                    var copy = nativeClone.call(this);
                    if (this.signal !== void 0) {
                        Object.defineProperty(copy, "signal", {
                            value: this.signal,
                            configurable: true
                        });
                    }
                    return copy;
                });
            }
            define(scope, "fetch", function(input, init) {
                var signal;
                var plainInit = init;
                var hasInitSignal = !!init && init.signal !== void 0;
                if (hasInitSignal) {
                    signal = init.signal;
                    plainInit = {};
                    for(var name in init){
                        if (name !== "signal") {
                            plainInit[name] = init[name];
                        }
                    }
                } else if (input !== null && typeof input === "object") {
                    signal = input.signal;
                }
                if (signal === void 0 || signal === null) {
                    return nativeFetch.call(scope, input, init);
                }
                if (signal.aborted) {
                    return Promise.resolve(signal.reason).then(function(reason) {
                        throw reason;
                    });
                }
                return new Promise(function(resolve, reject) {
                    var onAbort = function onAbort() {
                        reject(signal.reason);
                    };
                    signal.addEventListener("abort", onAbort);
                    nativeFetch.call(scope, input, plainInit).then(function(response) {
                        signal.removeEventListener("abort", onAbort);
                        resolve(response);
                    }, function(error) {
                        signal.removeEventListener("abort", onAbort);
                        reject(error);
                    });
                });
            });
        }
    } else {
        var statics = NativeSignal;
        if (!("reason" in NativeSignal.prototype)) {
            var REASON2 = typeof Symbol === "function" ? /* @__PURE__ */ Symbol("reason") : "_reason";
            var nativeAbort = NativeController.prototype.abort;
            define(NativeController.prototype, "abort", function(reason) {
                var signal = this.signal;
                if (!signal.aborted) {
                    if (reason === void 0) {
                        signal[REASON2] = new DOMException("signal is aborted without reason", "AbortError");
                    } else {
                        signal[REASON2] = reason;
                    }
                }
                nativeAbort.call(this);
            });
            var SOURCE = typeof Symbol === "function" ? /* @__PURE__ */ Symbol("source") : "_source";
            defineGetter(NativeSignal.prototype, "reason", function() {
                var reason = this[REASON2];
                if (reason !== void 0 || !this.aborted) {
                    return reason;
                }
                var source = this[SOURCE];
                if (source !== void 0) {
                    this[REASON2] = source.reason;
                } else {
                    this[REASON2] = new DOMException("signal is aborted without reason", "AbortError");
                }
                return this[REASON2];
            });
            var NativeRequest1 = scope.Request;
            var hasRequestSignal = typeof NativeRequest1 === "function" && "signal" in NativeRequest1.prototype;
            if (hasRequestSignal) {
                var SourceRequest = function Request(input, init) {
                    var request = new NativeRequest1(input, init);
                    var source = null;
                    var hasInitSignal = !!init && init.signal !== void 0;
                    if (hasInitSignal) {
                        source = init.signal;
                    } else if (input instanceof NativeRequest1) {
                        source = input.signal;
                    }
                    if (source !== null) {
                        request.signal[SOURCE] = source;
                    }
                    return request;
                };
                SourceRequest.prototype = NativeRequest1.prototype;
                define(scope, "Request", SourceRequest);
                var nativeClone1 = NativeRequest1.prototype.clone;
                define(NativeRequest1.prototype, "clone", function() {
                    var copy = nativeClone1.call(this);
                    copy.signal[SOURCE] = this.signal;
                    return copy;
                });
            }
            var nativeFetch1 = scope.fetch;
            var isNativeFetch1 = typeof nativeFetch1 === "function" && nativeFetch1.polyfill !== true;
            if (isNativeFetch1) {
                var rejectWithReason = function rejectWithReason(error) {
                    var isAbort = this.aborted && error !== null && typeof error === "object" && error.name === "AbortError";
                    if (isAbort) {
                        throw this.reason;
                    }
                    throw error;
                };
                define(scope, "fetch", function(input, init) {
                    var pending = nativeFetch1.call(scope, input, init);
                    var signal = null;
                    var hasInitSignal = !!init && init.signal !== void 0;
                    if (hasInitSignal) {
                        signal = init.signal;
                    } else if (input !== null && typeof input === "object" && input.signal !== void 0) {
                        signal = input.signal;
                    }
                    if (signal === null) {
                        return pending;
                    }
                    return pending.then(void 0, rejectWithReason.bind(signal));
                });
            }
        }
        if (typeof statics.abort !== "function") {
            define(statics, "abort", function(reason) {
                var controller = new NativeController();
                controller.abort(reason);
                return controller.signal;
            });
        }
        if (typeof NativeSignal.prototype.throwIfAborted !== "function") {
            define(NativeSignal.prototype, "throwIfAborted", function() {
                if (!this.aborted) {
                    return;
                }
                if (this.reason !== void 0) {
                    throw this.reason;
                }
                throw new DOMException("signal is aborted without reason", "AbortError");
            });
        }
        if (typeof statics.timeout !== "function") {
            define(statics, "timeout", function(milliseconds) {
                var ms = Number(milliseconds);
                var isOutOfRange = isNaN(ms) || ms < 0 || ms === Infinity;
                if (isOutOfRange) {
                    var message = "Failed to execute 'timeout' on 'AbortSignal': Value is outside the 'unsigned long long' value range.";
                    throw new TypeError(message);
                }
                var controller = new NativeController();
                setTimeout(function() {
                    controller.abort(new DOMException("signal timed out", "TimeoutError"));
                }, ms);
                return controller.signal;
            });
        }
        if (typeof statics.any !== "function") {
            define(statics, "any", function(signals) {
                var list = [];
                var isMissing = signals === null || signals === void 0;
                var isArrayLike = !isMissing && typeof signals.length === "number";
                if (isArrayLike) {
                    for(var i = 0; i < signals.length; i++){
                        list.push(signals[i]);
                    }
                } else {
                    var hasSymbol2 = typeof Symbol === "function";
                    var isIterable = !isMissing && hasSymbol2 && typeof signals[Symbol.iterator] === "function";
                    if (!isIterable) {
                        throw new TypeError("Failed to execute 'any' on 'AbortSignal': The provided value cannot be converted to a sequence.");
                    }
                    var iterator = signals[Symbol.iterator]();
                    for(var step = iterator.next(); !step.done; step = iterator.next()){
                        list.push(step.value);
                    }
                }
                var controller = new NativeController();
                for(var i1 = 0; i1 < list.length; i1++){
                    if (list[i1].aborted) {
                        controller.abort(list[i1].reason);
                        return controller.signal;
                    }
                }
                var follow = function follow1() {
                    for(var i = 0; i < list.length; i++){
                        list[i].removeEventListener("abort", follow);
                    }
                    controller.abort(this.reason);
                };
                for(var i2 = 0; i2 < list.length; i2++){
                    list[i2].addEventListener("abort", follow);
                }
                return controller.signal;
            });
        }
    }
    var EventTargetConstructor = scope.EventTarget;
    var canProbeListeners = typeof EventTargetConstructor === "function" && scope instanceof EventTargetConstructor;
    if (canProbeListeners) {
        var isSignalOptionRead = false;
        var isCaptureOptionRead = false;
        var probeOptions = {};
        Object.defineProperty(probeOptions, "signal", {
            get: function get() {
                isSignalOptionRead = true;
                return void 0;
            }
        });
        Object.defineProperty(probeOptions, "capture", {
            get: function get() {
                isCaptureOptionRead = true;
                return false;
            }
        });
        var probeListener = function probeListener() {
            return void 0;
        };
        var targetPrototype = EventTargetConstructor.prototype;
        var nativeAdd = targetPrototype.addEventListener;
        var nativeRemove = targetPrototype.removeEventListener;
        nativeAdd.call(scope, "shim-works-probe", probeListener, probeOptions);
        nativeRemove.call(scope, "shim-works-probe", probeListener, probeOptions);
        if (!isSignalOptionRead) {
            var SIGNALLED = typeof Symbol === "function" ? /* @__PURE__ */ Symbol("signalled") : "_signalled";
            var removeOnAbort = function removeOnAbort() {
                var target = this.target;
                nativeRemove.call(target, this.type, this.listener, this.capture);
                var removers = target[SIGNALLED];
                var last = removers.pop();
                if (this.index < removers.length) {
                    removers[this.index] = last;
                    last.index = this.index;
                }
            };
            define(targetPrototype, "addEventListener", function(type, listener, options) {
                var isOptionsObject = options !== null && typeof options === "object";
                if (!isOptionsObject) {
                    nativeAdd.call(this, type, listener, options);
                    return;
                }
                var capture = !!options.capture;
                var nativeOptions = isCaptureOptionRead ? options : capture;
                var signal = options.signal;
                if (signal === void 0) {
                    nativeAdd.call(this, type, listener, nativeOptions);
                    return;
                }
                var isSignal = signal !== null && typeof signal === "object" && typeof signal.addEventListener === "function";
                if (!isSignal) {
                    throw new TypeError("Failed to execute 'addEventListener' on 'EventTarget': Failed to read the 'signal' property from 'AddEventListenerOptions': Failed to convert value to 'AbortSignal'.");
                }
                var hasListener = listener !== null && listener !== void 0;
                if (signal.aborted || !hasListener) {
                    return;
                }
                nativeAdd.call(this, type, listener, nativeOptions);
                var removers = this[SIGNALLED];
                if (removers === void 0) {
                    removers = [];
                    this[SIGNALLED] = removers;
                }
                var remover = {
                    handleEvent: removeOnAbort,
                    target: this,
                    type: type,
                    listener: listener,
                    capture: capture,
                    signal: signal,
                    index: removers.length
                };
                removers.push(remover);
                signal.addEventListener("abort", remover);
            });
            define(targetPrototype, "removeEventListener", function(type, listener, options) {
                var isOptionsObject = options !== null && typeof options === "object";
                var capture = !!options;
                var nativeOptions = options;
                if (isOptionsObject) {
                    capture = !!options.capture;
                    if (!isCaptureOptionRead) {
                        nativeOptions = capture;
                    }
                }
                nativeRemove.call(this, type, listener, nativeOptions);
                var removers = this[SIGNALLED];
                if (removers === void 0) {
                    return;
                }
                for(var i = 0; i < removers.length; i++){
                    var remover = removers[i];
                    var isSame = remover.type === type && remover.listener === listener && remover.capture === capture;
                    if (isSame) {
                        remover.signal.removeEventListener("abort", remover);
                        var last = removers.pop();
                        if (i < removers.length) {
                            removers[i] = last;
                            last.index = i;
                        }
                        return;
                    }
                }
            });
        }
    }
    return __toCommonJS(src_exports);
}();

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
;
"use strict";
var shimFetch = function() {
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
        Headers: function Headers1() {
            return Headers;
        },
        Request: function Request1() {
            return Request;
        },
        Response: function Response1() {
            return Response;
        },
        fetch: function fetch1() {
            return fetch;
        }
    });
    // src/headers.ts
    var TOKEN_SYMBOLS = "!#$%&'*+-.^_`|~";
    var SAFELISTED = ",cache-control,content-language,content-length,content-type,expires,last-modified,pragma,";
    function Headers(init) {
        this._xhr = null;
        this._keys = null;
        this._map = null;
        if (init === void 0) {
            return;
        }
        var isObject = typeof init === "object" || typeof init === "function";
        if (init === null || !isObject) {
            throw new TypeError("Headers: init must be an object");
        }
        if (init instanceof Headers) {
            var names = init._names();
            for(var i = 0; i < names.length; i++){
                this.append(names[i], init.get(names[i]));
            }
        } else if (Array.isArray(init)) {
            for(var i1 = 0; i1 < init.length; i1++){
                var pair = init[i1];
                if (pair.length !== 2) {
                    throw new TypeError("Headers: each pair needs a name and a value");
                }
                this.append(pair[0], pair[1]);
            }
        } else {
            for(var name in init){
                if (Object.prototype.hasOwnProperty.call(init, name)) {
                    this.append(name, init[name]);
                }
            }
        }
    }
    var headersPrototype = Headers.prototype;
    headersPrototype.get = function(name) {
        if (this._xhr !== null) {
            var lower = String(name).toLowerCase();
            var isSafelisted = SAFELISTED.indexOf("," + lower + ",") !== -1;
            if (!isSafelisted && this._names().indexOf(lower) === -1) {
                return null;
            }
            return this._xhr.getResponseHeader(name);
        }
        var key = String(name).toLowerCase();
        if (key === "") {
            throw new TypeError("Headers: empty name");
        }
        for(var i = 0; i < key.length; i++){
            var code = key.charCodeAt(i);
            var isLetter = code >= 97 && code <= 122;
            var isDigit = code >= 48 && code <= 57;
            var isTokenChar = isLetter || isDigit || TOKEN_SYMBOLS.indexOf(key.charAt(i)) !== -1;
            if (!isTokenChar) {
                throw new TypeError("Headers: invalid name " + name);
            }
        }
        var map = this._map;
        if (map !== null && key in map) {
            return map[key];
        }
        return null;
    };
    headersPrototype.has = function(name) {
        return this.get(name) !== null;
    };
    headersPrototype.append = function(name, value) {
        if (this._xhr !== null) {
            throw new TypeError("Headers: immutable");
        }
        var previous = this.get(name);
        var text = String(value);
        for(var i = 0; i < text.length; i++){
            var code = text.charCodeAt(i);
            var isLineBreakOrNul = code === 0 || code === 10 || code === 13;
            if (isLineBreakOrNul || code > 255) {
                throw new TypeError("Headers: invalid value for " + name);
            }
        }
        if (this._map === null) {
            this._map = /* @__PURE__ */ Object.create(null);
        }
        this._map[String(name).toLowerCase()] = previous === null ? text : previous + ", " + text;
    };
    headersPrototype.set = function(name, value) {
        this.append(name, value);
        this._map[String(name).toLowerCase()] = String(value);
    };
    headersPrototype["delete"] = function(name) {
        if (this._xhr !== null) {
            throw new TypeError("Headers: immutable");
        }
        if (this.get(name) !== null) {
            delete this._map[String(name).toLowerCase()];
        }
    };
    headersPrototype._names = function() {
        if (this._xhr === null) {
            if (this._map === null) {
                return [];
            }
            return Object.keys(this._map).sort();
        }
        if (this._keys !== null) {
            return this._keys;
        }
        var raw = this._xhr.getAllResponseHeaders() || "";
        var names = [];
        var start = 0;
        while(start < raw.length){
            var end = raw.indexOf("\n", start);
            if (end === -1) {
                end = raw.length;
            }
            var colon = raw.indexOf(":", start);
            var hasName = colon !== -1 && colon < end && colon > start;
            if (hasName) {
                var name = raw.slice(start, colon).toLowerCase();
                if (names.indexOf(name) === -1) {
                    names.push(name);
                }
            }
            start = end + 1;
        }
        this._keys = names;
        return names;
    };
    var iteratorNext = function iteratorNext() {
        if (this._at === void 0) {
            Object.defineProperty(this, "_at", {
                value: 0,
                writable: true
            });
        }
        var at = this._at;
        if (at < this.length) {
            this._at = at + 1;
            return {
                value: this[at],
                done: false
            };
        }
        return {
            value: void 0,
            done: true
        };
    };
    var steppingArrayPrototype = Object.create(Array.prototype);
    Object.defineProperty(steppingArrayPrototype, "next", {
        value: iteratorNext
    });
    headersPrototype.keys = function() {
        var names = this._names();
        var out = names;
        if (this._xhr !== null) {
            out = names.slice();
        }
        out.__proto__ = steppingArrayPrototype;
        return out;
    };
    headersPrototype.values = function() {
        var names = this._names();
        var out = [];
        for(var i = 0; i < names.length; i++){
            out.push(this.get(names[i]));
        }
        out.__proto__ = steppingArrayPrototype;
        return out;
    };
    headersPrototype.entries = function() {
        var names = this._names();
        var out = [];
        for(var i = 0; i < names.length; i++){
            out.push([
                names[i],
                this.get(names[i])
            ]);
        }
        out.__proto__ = steppingArrayPrototype;
        return out;
    };
    if (typeof Symbol === "function" && Symbol.iterator) {
        headersPrototype[Symbol.iterator] = headersPrototype.entries;
    }
    headersPrototype.forEach = function(callback, thisArg) {
        var names = this._names();
        for(var i = 0; i < names.length; i++){
            callback.call(thisArg, this.get(names[i]), names[i], this);
        }
    };
    // src/empty-body.ts
    var EMPTY_BODY = {
        responseType: "",
        responseText: "",
        response: null,
        _isShared: false
    };
    // src/create-anchor.ts
    function UrlAnchor() {
        this._url = null;
    }
    Object.defineProperty(UrlAnchor.prototype, "href", {
        get: function get() {
            return this._url.href;
        },
        set: function set(value) {
            this._url = new URL(value, self.location.href);
        }
    });
    Object.defineProperty(UrlAnchor.prototype, "protocol", {
        get: function get() {
            return this._url.protocol;
        }
    });
    var createAnchor = function createAnchor() {
        if (typeof document !== "undefined") {
            return document.createElement("a");
        }
        return new UrlAnchor();
    };
    // src/xhr-response.ts
    var anchor = null;
    function XhrResponse(xhr, requestUrl) {
        var status = xhr.status;
        var isHttpStatus = status >= 200 && status <= 599;
        if (!isHttpStatus) {
            if (anchor === null) {
                anchor = createAnchor();
            }
            anchor.href = requestUrl;
            if (anchor.protocol === "file:") {
                status = 200;
            }
        }
        this._source = xhr;
        this._requestUrl = requestUrl;
        this._headers = null;
        this.ok = status >= 200 && status < 300;
        this.status = status;
        this.statusText = xhr.statusText;
        this.bodyUsed = false;
    }
    XhrResponse.prototype = Response.prototype;
    // src/response.ts
    var anchor2 = null;
    var encoder = null;
    var decoder = null;
    var loadBlob = function loadBlob(blob, shouldReadText) {
        return new Promise(function(resolve, reject) {
            var reader = new FileReader();
            reader.onload = function() {
                return resolve(reader.result);
            };
            reader.onerror = function() {
                return reject(reader.error);
            };
            if (shouldReadText) {
                reader.readAsText(blob);
            } else {
                reader.readAsArrayBuffer(blob);
            }
        });
    };
    function Response(body, init) {
        var options = init || {};
        var status = 200;
        if (options.status !== void 0) {
            status = options.status | 0;
        }
        if (status < 200 || status > 599) {
            throw new RangeError("Response: status " + options.status + " is not 200-599");
        }
        var isNoBodyStatus = status === 204 || status === 205 || status === 304;
        if (body != null && isNoBodyStatus) {
            throw new TypeError("Response: status " + status + " cannot have a body");
        }
        var statusText = "";
        if (options.statusText !== void 0) {
            statusText = String(options.statusText);
        }
        for(var i = 0; i < statusText.length; i++){
            var code = statusText.charCodeAt(i);
            var isLineBreak = code === 10 || code === 13;
            if (isLineBreak || code > 255) {
                throw new TypeError("Response: invalid statusText");
            }
        }
        var headers = new Headers(options.headers);
        var holder;
        if (body == null) {
            holder = EMPTY_BODY;
        } else if (body instanceof ArrayBuffer) {
            holder = {
                responseType: "arraybuffer",
                responseText: "",
                response: body.slice(0),
                _isShared: false
            };
        } else if (body.buffer instanceof ArrayBuffer) {
            holder = {
                responseType: "arraybuffer",
                responseText: "",
                response: body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength),
                _isShared: false
            };
        } else if (typeof FormData !== "undefined" && body instanceof FormData) {
            holder = {
                responseType: "formdata",
                responseText: "",
                response: body,
                _isShared: false
            };
        } else if (body instanceof Blob) {
            holder = {
                responseType: "blob",
                responseText: "",
                response: body,
                _isShared: false
            };
            if (body.type !== "" && !headers.has("content-type")) {
                headers.set("content-type", body.type);
            }
        } else {
            holder = {
                responseType: "",
                responseText: String(body),
                response: null,
                _isShared: false
            };
            if (!headers.has("content-type")) {
                var isParams = typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams;
                if (isParams) {
                    headers.set("content-type", "application/x-www-form-urlencoded;charset=UTF-8");
                } else {
                    headers.set("content-type", "text/plain;charset=UTF-8");
                }
            }
        }
        this._source = holder;
        this._requestUrl = null;
        this._headers = headers;
        this.ok = status >= 200 && status < 300;
        this.status = status;
        this.statusText = statusText;
        this.bodyUsed = false;
    }
    var responsePrototype = Response.prototype;
    Object.defineProperty(responsePrototype, "url", {
        configurable: true,
        get: function get() {
            if (this._requestUrl === null) {
                return "";
            }
            return this._source.responseURL || this._requestUrl;
        }
    });
    Object.defineProperty(responsePrototype, "headers", {
        configurable: true,
        get: function get() {
            if (this._headers === null) {
                this._headers = new Headers();
                this._headers._xhr = this._source;
            }
            return this._headers;
        }
    });
    Object.defineProperty(responsePrototype, "type", {
        configurable: true,
        get: function get() {
            if (this._requestUrl === null) {
                return this.status === 0 ? "error" : "default";
            }
            var location = self.location;
            var isSameOrigin = this.url.indexOf(location.protocol + "//" + location.host + "/") === 0;
            var isData = this.url.indexOf("data:") === 0;
            if (isSameOrigin || isData) {
                return "basic";
            }
            return "cors";
        }
    });
    Object.defineProperty(responsePrototype, "redirected", {
        configurable: true,
        get: function get() {
            if (this._requestUrl === null) {
                return false;
            }
            var finalUrl = this._source.responseURL;
            if (!finalUrl) {
                return false;
            }
            if (anchor2 === null) {
                anchor2 = createAnchor();
            }
            anchor2.href = this._requestUrl;
            var askedUrl = anchor2.href;
            var hash = askedUrl.indexOf("#");
            if (hash !== -1) {
                askedUrl = askedUrl.slice(0, hash);
            }
            return askedUrl !== finalUrl;
        }
    });
    responsePrototype.text = function() {
        var source = this._source;
        var signal = source._signal;
        if (signal && signal.aborted) {
            return Promise.resolve(signal.reason).then(function(reason) {
                if (reason === void 0) {
                    reason = new Error("Aborted");
                    reason.name = "AbortError";
                }
                throw reason;
            });
        }
        if (source !== EMPTY_BODY) {
            if (this.bodyUsed) {
                return Promise.resolve().then(function() {
                    throw new TypeError("Body already read");
                });
            }
            this.bodyUsed = true;
        }
        var responseType = source.responseType;
        if (responseType === "") {
            return Promise.resolve(source.responseText);
        }
        if (responseType === "blob") {
            return loadBlob(source.response, true);
        }
        if (responseType === "formdata") {
            return Promise.resolve(new TypeError("Body: a FormData body reads only as formData()")).then(function(error) {
                throw error;
            });
        }
        var bytes = new Uint8Array(source.response);
        var NativeTextDecoder = self.TextDecoder;
        if (NativeTextDecoder) {
            if (decoder === null) {
                decoder = new NativeTextDecoder();
            }
            return Promise.resolve(decoder.decode(bytes));
        }
        var decoded = "";
        var units = [];
        var needed = 0;
        var seen = 0;
        var codePoint = 0;
        var lower = 128;
        var upper = 191;
        for(var i = 0; i < bytes.length; i++){
            var byte = bytes[i];
            if (needed === 0) {
                if (byte <= 127) {
                    units.push(byte);
                } else if (byte >= 194 && byte <= 223) {
                    needed = 1;
                    codePoint = byte & 31;
                } else if (byte >= 224 && byte <= 239) {
                    if (byte === 224) {
                        lower = 160;
                    }
                    if (byte === 237) {
                        upper = 159;
                    }
                    needed = 2;
                    codePoint = byte & 15;
                } else if (byte >= 240 && byte <= 244) {
                    if (byte === 240) {
                        lower = 144;
                    }
                    if (byte === 244) {
                        upper = 143;
                    }
                    needed = 3;
                    codePoint = byte & 7;
                } else {
                    units.push(65533);
                }
            } else if (byte < lower || byte > upper) {
                needed = 0;
                seen = 0;
                codePoint = 0;
                lower = 128;
                upper = 191;
                units.push(65533);
                i--;
            } else {
                lower = 128;
                upper = 191;
                codePoint = codePoint << 6 | byte & 63;
                seen++;
                if (seen === needed) {
                    if (codePoint > 65535) {
                        codePoint -= 65536;
                        units.push(55296 + (codePoint >> 10), 56320 + (codePoint & 1023));
                    } else {
                        units.push(codePoint);
                    }
                    needed = 0;
                    seen = 0;
                    codePoint = 0;
                }
            }
            if (units.length >= 8192) {
                decoded += String.fromCharCode.apply(null, units);
                units.length = 0;
            }
        }
        if (needed !== 0) {
            units.push(65533);
        }
        if (units.length > 0) {
            decoded += String.fromCharCode.apply(null, units);
        }
        return Promise.resolve(decoded);
    };
    responsePrototype.json = function() {
        return this.text().then(JSON.parse);
    };
    responsePrototype.arrayBuffer = function() {
        var source = this._source;
        var signal = source._signal;
        if (signal && signal.aborted) {
            return Promise.resolve(signal.reason).then(function(reason) {
                if (reason === void 0) {
                    reason = new Error("Aborted");
                    reason.name = "AbortError";
                }
                throw reason;
            });
        }
        if (source !== EMPTY_BODY) {
            if (this.bodyUsed) {
                return Promise.resolve().then(function() {
                    throw new TypeError("Body already read");
                });
            }
            this.bodyUsed = true;
        }
        var responseType = source.responseType;
        if (responseType === "arraybuffer") {
            if (source._isShared) {
                return Promise.resolve(source.response.slice(0));
            }
            return Promise.resolve(source.response);
        }
        if (responseType === "blob") {
            return loadBlob(source.response, false);
        }
        if (responseType === "formdata") {
            return Promise.resolve(new TypeError("Body: a FormData body reads only as formData()")).then(function(error) {
                throw error;
            });
        }
        var text = source.responseText;
        var NativeTextEncoder = self.TextEncoder;
        if (NativeTextEncoder) {
            if (encoder === null) {
                encoder = new NativeTextEncoder();
            }
            return Promise.resolve(encoder.encode(text).buffer);
        }
        var size = 0;
        for(var i = 0; i < text.length; i++){
            var code = text.charCodeAt(i);
            if (code < 128) {
                size += 1;
            } else if (code < 2048) {
                size += 2;
            } else {
                var isPairStart = code >= 55296 && code <= 56319;
                var isPair = isPairStart && i + 1 < text.length && (text.charCodeAt(i + 1) & 64512) === 56320;
                if (isPair) {
                    size += 4;
                    i++;
                } else {
                    size += 3;
                }
            }
        }
        var out = new Uint8Array(size);
        var at = 0;
        for(var i1 = 0; i1 < text.length; i1++){
            var code1 = text.charCodeAt(i1);
            if (code1 < 128) {
                out[at++] = code1;
            } else if (code1 < 2048) {
                out[at++] = 192 | code1 >> 6;
                out[at++] = 128 | code1 & 63;
            } else {
                var isPairStart1 = code1 >= 55296 && code1 <= 56319;
                var isPair1 = isPairStart1 && i1 + 1 < text.length && (text.charCodeAt(i1 + 1) & 64512) === 56320;
                if (isPair1) {
                    code1 = 65536 + (code1 - 55296 << 10) + (text.charCodeAt(++i1) - 56320);
                    out[at++] = 240 | code1 >> 18;
                    out[at++] = 128 | code1 >> 12 & 63;
                } else {
                    var isLoneSurrogate = code1 >= 55296 && code1 <= 57343;
                    if (isLoneSurrogate) {
                        code1 = 65533;
                    }
                    out[at++] = 224 | code1 >> 12;
                }
                out[at++] = 128 | code1 >> 6 & 63;
                out[at++] = 128 | code1 & 63;
            }
        }
        return Promise.resolve(out.buffer);
    };
    responsePrototype.blob = function() {
        var source = this._source;
        var signal = source._signal;
        if (signal && signal.aborted) {
            return Promise.resolve(signal.reason).then(function(reason) {
                if (reason === void 0) {
                    reason = new Error("Aborted");
                    reason.name = "AbortError";
                }
                throw reason;
            });
        }
        if (source !== EMPTY_BODY) {
            if (this.bodyUsed) {
                return Promise.resolve().then(function() {
                    throw new TypeError("Body already read");
                });
            }
            this.bodyUsed = true;
        }
        if (source.responseType === "formdata") {
            return Promise.resolve(new TypeError("Body: a FormData body reads only as formData()")).then(function(error) {
                throw error;
            });
        }
        var type = this.headers.get("content-type") || "";
        var content = source.response;
        if (source.responseType === "") {
            content = source.responseText;
        }
        return Promise.resolve(new Blob([
            content
        ], {
            type: type
        }));
    };
    responsePrototype.formData = function() {
        var source = this._source;
        var signal = source._signal;
        if (signal && signal.aborted) {
            return Promise.resolve(signal.reason).then(function(reason) {
                if (reason === void 0) {
                    reason = new Error("Aborted");
                    reason.name = "AbortError";
                }
                throw reason;
            });
        }
        if (source.responseType === "formdata") {
            if (this.bodyUsed) {
                return Promise.resolve().then(function() {
                    throw new TypeError("Body already read");
                });
            }
            this.bodyUsed = true;
            return Promise.resolve(source.response);
        }
        return this.text().then(function(text) {
            var form = new FormData();
            var pairs = text.split("&");
            for(var i = 0; i < pairs.length; i++){
                if (pairs[i] === "") {
                    continue;
                }
                var pair = pairs[i].split("+").join(" ");
                var equals = pair.indexOf("=");
                if (equals === -1) {
                    form.append(decodeURIComponent(pair), "");
                } else {
                    form.append(decodeURIComponent(pair.slice(0, equals)), decodeURIComponent(pair.slice(equals + 1)));
                }
            }
            return form;
        });
    };
    responsePrototype.clone = function() {
        if (this.bodyUsed) {
            throw new TypeError("Response: body already read");
        }
        var source = this._source;
        if (source !== EMPTY_BODY) {
            source._isShared = true;
        }
        if (this._requestUrl === null) {
            var copy2 = new Response(null, this);
            copy2._source = source;
            return copy2;
        }
        var copy = new XhrResponse(source, this._requestUrl);
        if (this._headers !== null) {
            copy.headers._keys = this._headers._keys;
        }
        return copy;
    };
    Response.error = function() {
        var errorResponse = new Response();
        errorResponse.ok = false;
        errorResponse.status = 0;
        errorResponse.headers._xhr = {
            getResponseHeader: function getResponseHeader() {
                return null;
            },
            getAllResponseHeaders: function getAllResponseHeaders() {
                return "";
            }
        };
        return errorResponse;
    };
    Response.redirect = function(url, status) {
        var redirectStatus = 302;
        if (status !== void 0) {
            redirectStatus = status;
        }
        var isRedirectStatus = [
            301,
            302,
            303,
            307,
            308
        ].indexOf(redirectStatus) !== -1;
        if (!isRedirectStatus) {
            throw new RangeError("Response.redirect: status " + redirectStatus + " is not a redirect");
        }
        if (anchor2 === null) {
            anchor2 = createAnchor();
        }
        anchor2.href = String(url);
        return new Response(null, {
            status: redirectStatus,
            headers: {
                location: anchor2.href
            }
        });
    };
    // src/request.ts
    var anchor3 = null;
    function Request(input, init) {
        var options = init || {};
        var source = null;
        if (input instanceof Request) {
            source = input;
        }
        var hasSource = source !== null;
        var url;
        if (hasSource) {
            url = source.url;
        } else {
            if (anchor3 === null) {
                anchor3 = createAnchor();
            }
            anchor3.href = String(input);
            url = anchor3.href;
        }
        var method = "GET";
        if (options.method !== void 0) {
            method = String(options.method);
        } else if (hasSource) {
            method = source.method;
        }
        var upperMethod = method.toUpperCase();
        var isStandardMethod = [
            "GET",
            "HEAD",
            "POST",
            "PUT",
            "DELETE",
            "OPTIONS"
        ].indexOf(upperMethod) !== -1;
        if (isStandardMethod) {
            method = upperMethod;
        }
        var body = null;
        if (options.body !== void 0) {
            body = options.body;
        } else if (hasSource) {
            body = source._body;
        }
        var isGetOrHead = method === "GET" || method === "HEAD";
        if (body != null && isGetOrHead) {
            throw new TypeError("Request: " + method + " cannot have a body");
        }
        var headersInit;
        if (options.headers !== void 0) {
            headersInit = options.headers;
        } else if (hasSource) {
            headersInit = source.headers;
        }
        var headers = new Headers(headersInit);
        var holder = EMPTY_BODY;
        if (body != null) {
            var typed = new Response(body, {
                headers: headers
            });
            headers = typed.headers;
            holder = typed._source;
        }
        var credentials = hasSource ? source.credentials : "same-origin";
        if (options.credentials) {
            credentials = options.credentials;
        }
        var mode = hasSource ? source.mode : "cors";
        if (options.mode) {
            mode = options.mode;
        }
        var cache = hasSource ? source.cache : "default";
        if (options.cache) {
            cache = options.cache;
        }
        var referrer = hasSource ? source.referrer : "about:client";
        if (options.referrer !== void 0) {
            referrer = String(options.referrer);
            if (referrer !== "" && referrer !== "about:client") {
                if (anchor3 === null) {
                    anchor3 = createAnchor();
                }
                anchor3.href = referrer;
                var origin = self.location.protocol + "//" + self.location.host + "/";
                var isSameOrigin = anchor3.href.indexOf(origin) === 0;
                referrer = isSameOrigin ? anchor3.href : "about:client";
            }
        }
        var signal = null;
        if (options.signal !== void 0) {
            signal = options.signal;
        } else if (hasSource) {
            signal = source.signal;
        }
        if (!signal) {
            var NativeAbortController = self.AbortController;
            signal = NativeAbortController ? new NativeAbortController().signal : void 0;
        }
        this.url = url;
        this.method = method;
        this.headers = headers;
        this.credentials = credentials;
        this.mode = mode;
        this.cache = cache;
        this.referrer = referrer;
        this.signal = signal;
        this._body = body;
        this._source = holder;
        this.bodyUsed = false;
    }
    var requestPrototype = Request.prototype;
    requestPrototype.clone = function() {
        if (this.bodyUsed) {
            throw new TypeError("Request: body already read");
        }
        return new Request(this);
    };
    var responsePrototype2 = Response.prototype;
    requestPrototype.text = responsePrototype2.text;
    requestPrototype.json = responsePrototype2.json;
    requestPrototype.arrayBuffer = responsePrototype2.arrayBuffer;
    requestPrototype.blob = responsePrototype2.blob;
    requestPrototype.formData = responsePrototype2.formData;
    // src/fetch.ts
    var canConstructDOMException = false;
    if (typeof DOMException === "function") {
        Promise.resolve().then(function() {
            return new DOMException("", "AbortError");
        }).then(function() {
            canConstructDOMException = true;
        }, function() {});
    }
    var onHeadersReceived = function onHeadersReceived() {
        if (this.readyState !== 2) {
            return;
        }
        this.onreadystatechange = null;
        var contentType = this.getResponseHeader("content-type");
        if (contentType === null) {
            return;
        }
        var lowerType = contentType.toLowerCase();
        var isTextLike = lowerType.indexOf("text/") === 0 || lowerType.indexOf("json") !== -1 || lowerType.indexOf("xml") !== -1 || lowerType.indexOf("javascript") !== -1 || lowerType.indexOf("x-www-form-urlencoded") !== -1;
        if (!isTextLike) {
            this.responseType = "arraybuffer";
        }
    };
    var onSettled = function onSettled(event) {
        var signal = this._signal;
        if (signal !== null) {
            signal.removeEventListener("abort", this._onAbort);
        }
        var eventType = event.type;
        if (eventType === "load") {
            this._resolve(new XhrResponse(this, this._requestUrl));
        } else if (eventType === "error") {
            this._reject(new TypeError("Network request failed"));
        } else if (signal !== null && signal.reason !== void 0) {
            this._reject(signal.reason);
        } else if (canConstructDOMException) {
            this._reject(new DOMException("Aborted", "AbortError"));
        } else {
            var error = new Error("Aborted");
            error.name = "AbortError";
            this._reject(error);
        }
    };
    var pendingUrl = null;
    var pendingInit = null;
    var startRequest = function startRequest(resolve, reject) {
        var url = pendingUrl;
        var init = pendingInit;
        pendingUrl = null;
        pendingInit = null;
        var cache = init.cache;
        var isNoCache = cache === "no-store" || cache === "no-cache";
        if (isNoCache) {
            var upperMethod = init.method === void 0 ? "GET" : String(init.method).toUpperCase();
            if (upperMethod === "GET" || upperMethod === "HEAD") {
                var stamp = "_=" + (/* @__PURE__ */ new Date()).getTime();
                var at = url.indexOf("?_=");
                if (at === -1) {
                    at = url.indexOf("&_=");
                }
                if (at === -1) {
                    var separator = url.indexOf("?") === -1 ? "?" : "&";
                    url += separator + stamp;
                } else {
                    var end = url.indexOf("&", at + 1);
                    if (end === -1) {
                        end = url.length;
                    }
                    url = url.slice(0, at + 1) + stamp + url.slice(end);
                }
            }
        }
        var xhr = new XMLHttpRequest();
        var signal = init.signal || null;
        xhr._resolve = resolve;
        xhr._reject = reject;
        xhr._requestUrl = url;
        xhr._signal = signal;
        xhr._onAbort = signal !== null ? xhr.abort.bind(xhr) : null;
        xhr.open(init.method || "GET", url, true);
        xhr.onreadystatechange = onHeadersReceived;
        xhr.onload = onSettled;
        xhr.onerror = onSettled;
        xhr.onabort = onSettled;
        if (init.credentials === "include") {
            xhr.withCredentials = true;
        }
        var headers = init.headers;
        var isHeaders = headers instanceof Headers;
        var isConstructedHeaders = isHeaders && headers._xhr === null;
        if (isConstructedHeaders) {
            var map = headers._map;
            for(var name in map){
                xhr.setRequestHeader(name, map[name]);
            }
        } else if (isHeaders || Array.isArray(headers)) {
            var headersObject = headers;
            if (!isHeaders) {
                headersObject = new Headers(headers);
            }
            var names = headersObject._names();
            for(var i = 0; i < names.length; i++){
                xhr.setRequestHeader(names[i], headersObject.get(names[i]));
            }
        } else {
            for(var name1 in headers){
                xhr.setRequestHeader(name1, headers[name1]);
            }
        }
        if (signal !== null) {
            signal.addEventListener("abort", xhr._onAbort);
        }
        xhr.send(init.body == null ? null : init.body);
    };
    var NO_INIT = {};
    var fetch = function fetch(input, options) {
        var init = options || NO_INIT;
        var url = input;
        if (input instanceof Request) {
            var request = input;
            if (options) {
                request = new Request(input, options);
            }
            url = request.url;
            init = {
                method: request.method,
                headers: request.headers,
                body: request._body,
                credentials: request.credentials,
                cache: request.cache,
                signal: request.signal
            };
        }
        var signal = init.signal;
        if (signal && signal.aborted) {
            var reason = signal.reason;
            if (reason === void 0 && canConstructDOMException) {
                reason = new DOMException("Aborted", "AbortError");
            } else if (reason === void 0) {
                reason = new Error("Aborted");
                reason.name = "AbortError";
            }
            return Promise.resolve(reason).then(function(error) {
                throw error;
            });
        }
        var method = init.method;
        var isPostOrPut = method === "POST" || method === "PUT";
        if (init.body != null && !isPostOrPut) {
            var upperMethod = method === void 0 ? "GET" : String(method).toUpperCase();
            if (upperMethod === "GET" || upperMethod === "HEAD") {
                return Promise.resolve(new TypeError("fetch: " + upperMethod + " cannot have a body")).then(function(error) {
                    throw error;
                });
            }
        }
        pendingUrl = url;
        pendingInit = init;
        return new Promise(startRequest);
    };
    fetch.polyfill = true;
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
            console.warn("@shim-works: could not install " + String(key) + ", its owner is locked", e);
            return;
        }
        try {
            Object.defineProperty(value, "name", {
                value: key,
                configurable: true
            });
        } catch (e) {}
        mark(value);
    };
    // src/is-supported.ts
    var isSupported = function isSupported() {
        return typeof self.fetch === "function";
    };
    // src/index.ts
    var hasSelf = typeof self !== "undefined";
    if (hasSelf && !isSupported()) {
        define(self, "fetch", fetch);
        define(self, "Headers", Headers);
        define(self, "Request", Request);
        define(self, "Response", Response);
    }
    return __toCommonJS(src_exports);
}();

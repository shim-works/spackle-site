function _assert_this_initialized(self1) {
    if (self1 === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
    return self1;
}
function _call_super(_this, derived, args) {
    derived = _get_prototype_of(derived);
    return _possible_constructor_return(_this, _is_native_reflect_construct() ? Reflect.construct(derived, args || [], _get_prototype_of(_this).constructor) : derived.apply(_this, args));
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
function _possible_constructor_return(self1, call) {
    if (call && (_type_of(call) === "object" || typeof call === "function")) return call;
    return _assert_this_initialized(self1);
}
function _set_prototype_of(o, p) {
    _set_prototype_of = Object.setPrototypeOf || function setPrototypeOf(o, p) {
        o.__proto__ = p;
        return o;
    };
    return _set_prototype_of(o, p);
}
function _type_of(obj) {
    "@swc/helpers - typeof";
    return obj && typeof Symbol !== "undefined" && obj.constructor === Symbol ? "symbol" : typeof obj;
}
(function() {
    var __create = Object.create;
    var __defProp = Object.defineProperty;
    var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames = Object.getOwnPropertyNames;
    var __getProtoOf = Object.getPrototypeOf;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    var __commonJS = function __commonJS(cb, mod) {
        return function __require() {
            try {
                return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = {
                    exports: {}
                }).exports, mod), mod.exports;
            } catch (e) {
                throw mod = 0, e;
            }
        };
    };
    var __copyProps = function __copyProps(to, from, except, desc) {
        if (from && typeof from === "object" || typeof from === "function") {
            var _loop = function(_i, __getOwnPropNames1) {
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
    var __toESM = function __toESM(mod, isNodeMode, target) {
        return target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(// If the importer is in node compatibility mode or this is not an ESM
        // file that has been converted to a CommonJS file using a Babel-
        // compatible transform (i.e. "__esModule" has not been set), then set
        // "default" to the CommonJS "module.exports" for node compatibility.
        isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
            value: mod,
            enumerable: true
        }) : target, mod);
    };
    // node_modules/event-target-shim/dist/event-target-shim.js
    var require_event_target_shim = __commonJS({
        "node_modules/event-target-shim/dist/event-target-shim.js": function(exports, module) {
            "use strict";
            Object.defineProperty(exports, "__esModule", {
                value: true
            });
            var privateData = /* @__PURE__ */ new WeakMap();
            var wrappers = /* @__PURE__ */ new WeakMap();
            function pd(event) {
                var retv = privateData.get(event);
                console.assert(retv != null, "'this' is expected an Event object, but got", event);
                return retv;
            }
            function setCancelFlag(data) {
                if (data.passiveListener != null) {
                    if (typeof console !== "undefined" && typeof console.error === "function") {
                        console.error("Unable to preventDefault inside passive event listener invocation.", data.passiveListener);
                    }
                    return;
                }
                if (!data.event.cancelable) {
                    return;
                }
                data.canceled = true;
                if (typeof data.event.preventDefault === "function") {
                    data.event.preventDefault();
                }
            }
            function Event(eventTarget, event) {
                privateData.set(this, {
                    eventTarget: eventTarget,
                    event: event,
                    eventPhase: 2,
                    currentTarget: eventTarget,
                    canceled: false,
                    stopped: false,
                    immediateStopped: false,
                    passiveListener: null,
                    timeStamp: event.timeStamp || Date.now()
                });
                Object.defineProperty(this, "isTrusted", {
                    value: false,
                    enumerable: true
                });
                var keys = Object.keys(event);
                for(var i = 0; i < keys.length; ++i){
                    var key = keys[i];
                    if (!(key in this)) {
                        Object.defineProperty(this, key, defineRedirectDescriptor(key));
                    }
                }
            }
            Event.prototype = {
                /**
         * The type of this event.
         * @type {string}
         */ get type () {
                    return pd(this).event.type;
                },
                /**
         * The target of this event.
         * @type {EventTarget}
         */ get target () {
                    return pd(this).eventTarget;
                },
                /**
         * The target of this event.
         * @type {EventTarget}
         */ get currentTarget () {
                    return pd(this).currentTarget;
                },
                /**
         * @returns {EventTarget[]} The composed path of this event.
         */ composedPath: function composedPath() {
                    var currentTarget = pd(this).currentTarget;
                    if (currentTarget == null) {
                        return [];
                    }
                    return [
                        currentTarget
                    ];
                },
                /**
         * Constant of NONE.
         * @type {number}
         */ get NONE () {
                    return 0;
                },
                /**
         * Constant of CAPTURING_PHASE.
         * @type {number}
         */ get CAPTURING_PHASE () {
                    return 1;
                },
                /**
         * Constant of AT_TARGET.
         * @type {number}
         */ get AT_TARGET () {
                    return 2;
                },
                /**
         * Constant of BUBBLING_PHASE.
         * @type {number}
         */ get BUBBLING_PHASE () {
                    return 3;
                },
                /**
         * The target of this event.
         * @type {number}
         */ get eventPhase () {
                    return pd(this).eventPhase;
                },
                /**
         * Stop event bubbling.
         * @returns {void}
         */ stopPropagation: function stopPropagation() {
                    var data = pd(this);
                    data.stopped = true;
                    if (typeof data.event.stopPropagation === "function") {
                        data.event.stopPropagation();
                    }
                },
                /**
         * Stop event bubbling.
         * @returns {void}
         */ stopImmediatePropagation: function stopImmediatePropagation() {
                    var data = pd(this);
                    data.stopped = true;
                    data.immediateStopped = true;
                    if (typeof data.event.stopImmediatePropagation === "function") {
                        data.event.stopImmediatePropagation();
                    }
                },
                /**
         * The flag to be bubbling.
         * @type {boolean}
         */ get bubbles () {
                    return Boolean(pd(this).event.bubbles);
                },
                /**
         * The flag to be cancelable.
         * @type {boolean}
         */ get cancelable () {
                    return Boolean(pd(this).event.cancelable);
                },
                /**
         * Cancel this event.
         * @returns {void}
         */ preventDefault: function preventDefault() {
                    setCancelFlag(pd(this));
                },
                /**
         * The flag to indicate cancellation state.
         * @type {boolean}
         */ get defaultPrevented () {
                    return pd(this).canceled;
                },
                /**
         * The flag to be composed.
         * @type {boolean}
         */ get composed () {
                    return Boolean(pd(this).event.composed);
                },
                /**
         * The unix time of this event.
         * @type {number}
         */ get timeStamp () {
                    return pd(this).timeStamp;
                },
                /**
         * The target of this event.
         * @type {EventTarget}
         * @deprecated
         */ get srcElement () {
                    return pd(this).eventTarget;
                },
                /**
         * The flag to stop event bubbling.
         * @type {boolean}
         * @deprecated
         */ get cancelBubble () {
                    return pd(this).stopped;
                },
                set cancelBubble (value){
                    if (!value) {
                        return;
                    }
                    var data = pd(this);
                    data.stopped = true;
                    if (typeof data.event.cancelBubble === "boolean") {
                        data.event.cancelBubble = true;
                    }
                },
                /**
         * The flag to indicate cancellation state.
         * @type {boolean}
         * @deprecated
         */ get returnValue () {
                    return !pd(this).canceled;
                },
                set returnValue (value){
                    if (!value) {
                        setCancelFlag(pd(this));
                    }
                },
                /**
         * Initialize this event object. But do nothing under event dispatching.
         * @param {string} type The event type.
         * @param {boolean} [bubbles=false] The flag to be possible to bubble up.
         * @param {boolean} [cancelable=false] The flag to be possible to cancel.
         * @deprecated
         */ initEvent: function initEvent() {}
            };
            Object.defineProperty(Event.prototype, "constructor", {
                value: Event,
                configurable: true,
                writable: true
            });
            if (typeof window !== "undefined" && typeof window.Event !== "undefined") {
                Object.setPrototypeOf(Event.prototype, window.Event.prototype);
                wrappers.set(window.Event.prototype, Event);
            }
            function defineRedirectDescriptor(key) {
                return {
                    get: function get() {
                        return pd(this).event[key];
                    },
                    set: function set(value) {
                        pd(this).event[key] = value;
                    },
                    configurable: true,
                    enumerable: true
                };
            }
            function defineCallDescriptor(key) {
                return {
                    value: function value() {
                        var event = pd(this).event;
                        return event[key].apply(event, arguments);
                    },
                    configurable: true,
                    enumerable: true
                };
            }
            function defineWrapper(BaseEvent, proto) {
                var keys = Object.keys(proto);
                if (keys.length === 0) {
                    return BaseEvent;
                }
                function CustomEvent(eventTarget, event) {
                    BaseEvent.call(this, eventTarget, event);
                }
                CustomEvent.prototype = Object.create(BaseEvent.prototype, {
                    constructor: {
                        value: CustomEvent,
                        configurable: true,
                        writable: true
                    }
                });
                for(var i = 0; i < keys.length; ++i){
                    var key = keys[i];
                    if (!(key in BaseEvent.prototype)) {
                        var descriptor = Object.getOwnPropertyDescriptor(proto, key);
                        var isFunc = typeof descriptor.value === "function";
                        Object.defineProperty(CustomEvent.prototype, key, isFunc ? defineCallDescriptor(key) : defineRedirectDescriptor(key));
                    }
                }
                return CustomEvent;
            }
            function getWrapper(proto) {
                if (proto == null || proto === Object.prototype) {
                    return Event;
                }
                var wrapper = wrappers.get(proto);
                if (wrapper == null) {
                    wrapper = defineWrapper(getWrapper(Object.getPrototypeOf(proto)), proto);
                    wrappers.set(proto, wrapper);
                }
                return wrapper;
            }
            function wrapEvent(eventTarget, event) {
                var Wrapper = getWrapper(Object.getPrototypeOf(event));
                return new Wrapper(eventTarget, event);
            }
            function isStopped(event) {
                return pd(event).immediateStopped;
            }
            function setEventPhase(event, eventPhase) {
                pd(event).eventPhase = eventPhase;
            }
            function setCurrentTarget(event, currentTarget) {
                pd(event).currentTarget = currentTarget;
            }
            function setPassiveListener(event, passiveListener) {
                pd(event).passiveListener = passiveListener;
            }
            var listenersMap = /* @__PURE__ */ new WeakMap();
            var CAPTURE = 1;
            var BUBBLE = 2;
            var ATTRIBUTE = 3;
            function isObject(x) {
                return x !== null && typeof x === "object";
            }
            function getListeners(eventTarget) {
                var listeners = listenersMap.get(eventTarget);
                if (listeners == null) {
                    throw new TypeError("'this' is expected an EventTarget object, but got another value.");
                }
                return listeners;
            }
            function defineEventAttributeDescriptor(eventName) {
                return {
                    get: function get() {
                        var listeners = getListeners(this);
                        var node = listeners.get(eventName);
                        while(node != null){
                            if (node.listenerType === ATTRIBUTE) {
                                return node.listener;
                            }
                            node = node.next;
                        }
                        return null;
                    },
                    set: function set(listener) {
                        if (typeof listener !== "function" && !isObject(listener)) {
                            listener = null;
                        }
                        var listeners = getListeners(this);
                        var prev = null;
                        var node = listeners.get(eventName);
                        while(node != null){
                            if (node.listenerType === ATTRIBUTE) {
                                if (prev !== null) {
                                    prev.next = node.next;
                                } else if (node.next !== null) {
                                    listeners.set(eventName, node.next);
                                } else {
                                    listeners.delete(eventName);
                                }
                            } else {
                                prev = node;
                            }
                            node = node.next;
                        }
                        if (listener !== null) {
                            var newNode = {
                                listener: listener,
                                listenerType: ATTRIBUTE,
                                passive: false,
                                once: false,
                                next: null
                            };
                            if (prev === null) {
                                listeners.set(eventName, newNode);
                            } else {
                                prev.next = newNode;
                            }
                        }
                    },
                    configurable: true,
                    enumerable: true
                };
            }
            function defineEventAttribute(eventTargetPrototype, eventName) {
                Object.defineProperty(eventTargetPrototype, "on".concat(eventName), defineEventAttributeDescriptor(eventName));
            }
            function defineCustomEventTarget(eventNames) {
                function CustomEventTarget() {
                    EventTarget.call(this);
                }
                CustomEventTarget.prototype = Object.create(EventTarget.prototype, {
                    constructor: {
                        value: CustomEventTarget,
                        configurable: true,
                        writable: true
                    }
                });
                for(var i = 0; i < eventNames.length; ++i){
                    defineEventAttribute(CustomEventTarget.prototype, eventNames[i]);
                }
                return CustomEventTarget;
            }
            function EventTarget() {
                if (this instanceof EventTarget) {
                    listenersMap.set(this, /* @__PURE__ */ new Map());
                    return;
                }
                if (arguments.length === 1 && Array.isArray(arguments[0])) {
                    return defineCustomEventTarget(arguments[0]);
                }
                if (arguments.length > 0) {
                    var types = new Array(arguments.length);
                    for(var i = 0; i < arguments.length; ++i){
                        types[i] = arguments[i];
                    }
                    return defineCustomEventTarget(types);
                }
                throw new TypeError("Cannot call a class as a function");
            }
            EventTarget.prototype = {
                /**
         * Add a given listener to this event target.
         * @param {string} eventName The event name to add.
         * @param {Function} listener The listener to add.
         * @param {boolean|{capture?:boolean,passive?:boolean,once?:boolean}} [options] The options for this listener.
         * @returns {void}
         */ addEventListener: function addEventListener(eventName, listener, options) {
                    if (listener == null) {
                        return;
                    }
                    if (typeof listener !== "function" && !isObject(listener)) {
                        throw new TypeError("'listener' should be a function or an object.");
                    }
                    var listeners = getListeners(this);
                    var optionsIsObj = isObject(options);
                    var capture = optionsIsObj ? Boolean(options.capture) : Boolean(options);
                    var listenerType = capture ? CAPTURE : BUBBLE;
                    var newNode = {
                        listener: listener,
                        listenerType: listenerType,
                        passive: optionsIsObj && Boolean(options.passive),
                        once: optionsIsObj && Boolean(options.once),
                        next: null
                    };
                    var node = listeners.get(eventName);
                    if (node === void 0) {
                        listeners.set(eventName, newNode);
                        return;
                    }
                    var prev = null;
                    while(node != null){
                        if (node.listener === listener && node.listenerType === listenerType) {
                            return;
                        }
                        prev = node;
                        node = node.next;
                    }
                    prev.next = newNode;
                },
                /**
         * Remove a given listener from this event target.
         * @param {string} eventName The event name to remove.
         * @param {Function} listener The listener to remove.
         * @param {boolean|{capture?:boolean,passive?:boolean,once?:boolean}} [options] The options for this listener.
         * @returns {void}
         */ removeEventListener: function removeEventListener(eventName, listener, options) {
                    if (listener == null) {
                        return;
                    }
                    var listeners = getListeners(this);
                    var capture = isObject(options) ? Boolean(options.capture) : Boolean(options);
                    var listenerType = capture ? CAPTURE : BUBBLE;
                    var prev = null;
                    var node = listeners.get(eventName);
                    while(node != null){
                        if (node.listener === listener && node.listenerType === listenerType) {
                            if (prev !== null) {
                                prev.next = node.next;
                            } else if (node.next !== null) {
                                listeners.set(eventName, node.next);
                            } else {
                                listeners.delete(eventName);
                            }
                            return;
                        }
                        prev = node;
                        node = node.next;
                    }
                },
                /**
         * Dispatch a given event.
         * @param {Event|{type:string}} event The event to dispatch.
         * @returns {boolean} `false` if canceled.
         */ dispatchEvent: function dispatchEvent(event) {
                    if (event == null || typeof event.type !== "string") {
                        throw new TypeError('"event.type" should be a string.');
                    }
                    var listeners = getListeners(this);
                    var eventName = event.type;
                    var node = listeners.get(eventName);
                    if (node == null) {
                        return true;
                    }
                    var wrappedEvent = wrapEvent(this, event);
                    var prev = null;
                    while(node != null){
                        if (node.once) {
                            if (prev !== null) {
                                prev.next = node.next;
                            } else if (node.next !== null) {
                                listeners.set(eventName, node.next);
                            } else {
                                listeners.delete(eventName);
                            }
                        } else {
                            prev = node;
                        }
                        setPassiveListener(wrappedEvent, node.passive ? node.listener : null);
                        if (typeof node.listener === "function") {
                            try {
                                node.listener.call(this, wrappedEvent);
                            } catch (err) {
                                if (typeof console !== "undefined" && typeof console.error === "function") {
                                    console.error(err);
                                }
                            }
                        } else if (node.listenerType !== ATTRIBUTE && typeof node.listener.handleEvent === "function") {
                            node.listener.handleEvent(wrappedEvent);
                        }
                        if (isStopped(wrappedEvent)) {
                            break;
                        }
                        node = node.next;
                    }
                    setPassiveListener(wrappedEvent, null);
                    setEventPhase(wrappedEvent, 0);
                    setCurrentTarget(wrappedEvent, null);
                    return !wrappedEvent.defaultPrevented;
                }
            };
            Object.defineProperty(EventTarget.prototype, "constructor", {
                value: EventTarget,
                configurable: true,
                writable: true
            });
            if (typeof window !== "undefined" && typeof window.EventTarget !== "undefined") {
                Object.setPrototypeOf(EventTarget.prototype, window.EventTarget.prototype);
            }
            exports.defineEventAttribute = defineEventAttribute;
            exports.EventTarget = EventTarget;
            exports.default = EventTarget;
            module.exports = EventTarget;
            module.exports.EventTarget = module.exports["default"] = EventTarget;
            module.exports.defineEventAttribute = defineEventAttribute;
        }
    });
    // node_modules/abort-controller/dist/abort-controller.js
    var require_abort_controller = __commonJS({
        "node_modules/abort-controller/dist/abort-controller.js": function(exports, module) {
            "use strict";
            Object.defineProperty(exports, "__esModule", {
                value: true
            });
            var eventTargetShim = require_event_target_shim();
            var AbortSignal2 = /*#__PURE__*/ function(_eventTargetShim_EventTarget) {
                _inherits(AbortSignal2, _eventTargetShim_EventTarget);
                function AbortSignal2() {
                    _class_call_check(this, AbortSignal2);
                    var _this;
                    _this = _call_super(this, AbortSignal2);
                    throw new TypeError("AbortSignal cannot be constructed directly");
                    return _this;
                }
                _create_class(AbortSignal2, [
                    {
                        key: "aborted",
                        get: /**
         * Returns `true` if this `AbortSignal`'s `AbortController` has signaled to abort, and `false` otherwise.
         */ function get() {
                            var aborted = abortedFlags.get(this);
                            if (typeof aborted !== "boolean") {
                                throw new TypeError("Expected 'this' to be an 'AbortSignal' object, but got ".concat(this === null ? "null" : typeof this));
                            }
                            return aborted;
                        }
                    }
                ]);
                return AbortSignal2;
            }(eventTargetShim.EventTarget);
            eventTargetShim.defineEventAttribute(AbortSignal2.prototype, "abort");
            function createAbortSignal() {
                var signal = Object.create(AbortSignal2.prototype);
                eventTargetShim.EventTarget.call(signal);
                abortedFlags.set(signal, false);
                return signal;
            }
            function abortSignal(signal) {
                if (abortedFlags.get(signal) !== false) {
                    return;
                }
                abortedFlags.set(signal, true);
                signal.dispatchEvent({
                    type: "abort"
                });
            }
            var abortedFlags = /* @__PURE__ */ new WeakMap();
            Object.defineProperties(AbortSignal2.prototype, {
                aborted: {
                    enumerable: true
                }
            });
            if (typeof Symbol === "function" && typeof Symbol.toStringTag === "symbol") {
                Object.defineProperty(AbortSignal2.prototype, Symbol.toStringTag, {
                    configurable: true,
                    value: "AbortSignal"
                });
            }
            var AbortController2 = /*#__PURE__*/ function() {
                function AbortController2() {
                    _class_call_check(this, AbortController2);
                    signals.set(this, createAbortSignal());
                }
                _create_class(AbortController2, [
                    {
                        key: "signal",
                        get: /**
         * Returns the `AbortSignal` object associated with this object.
         */ function get() {
                            return getSignal(this);
                        }
                    },
                    {
                        /**
         * Abort and signal to any observers that the associated activity is to be aborted.
         */ key: "abort",
                        value: function abort() {
                            abortSignal(getSignal(this));
                        }
                    }
                ]);
                return AbortController2;
            }();
            var signals = /* @__PURE__ */ new WeakMap();
            function getSignal(controller) {
                var signal = signals.get(controller);
                if (signal == null) {
                    throw new TypeError("Expected 'this' to be an 'AbortController' object, but got ".concat(controller === null ? "null" : typeof controller));
                }
                return signal;
            }
            Object.defineProperties(AbortController2.prototype, {
                signal: {
                    enumerable: true
                },
                abort: {
                    enumerable: true
                }
            });
            if (typeof Symbol === "function" && typeof Symbol.toStringTag === "symbol") {
                Object.defineProperty(AbortController2.prototype, Symbol.toStringTag, {
                    configurable: true,
                    value: "AbortController"
                });
            }
            exports.AbortController = AbortController2;
            exports.AbortSignal = AbortSignal2;
            exports.default = AbortController2;
            module.exports = AbortController2;
            module.exports.AbortController = module.exports["default"] = AbortController2;
            module.exports.AbortSignal = AbortSignal2;
        }
    });
    // node_modules/abort-controller/polyfill.mjs
    var ac = __toESM(require_abort_controller(), 1);
    var g = typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : /* otherwise */ void 0;
    if (g) {
        if (typeof g.AbortController === "undefined") {
            g.AbortController = ac.AbortController;
        }
        if (typeof g.AbortSignal === "undefined") {
            g.AbortSignal = ac.AbortSignal;
        }
    }
})();

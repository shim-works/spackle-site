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

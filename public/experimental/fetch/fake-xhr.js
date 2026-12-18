/*
 * A fake XMLHttpRequest serving the fixture routes (bench/fixtures.js, built
 * from fixtures/endpoints.mjs, so the bytes match the real server's).
 * ES5 by hand, Chrome 38 floor.
 *
 * Identical for every library: same lookups, same event objects, same delivery
 * path. Delivery is one shared MessageChannel and a FIFO queue, so each
 * response lands in its own task, like a real XHR, without setTimeout's clamp.
 * What a real XHR hands back for responseType 'blob' is a new Blob over bytes
 * already in blob storage: no renderer-side copy of the body. So the fake
 * builds one Blob per route up front and gives each response a slice() of it
 * (a new Blob object, no copy). Only echo, whose body differs per request,
 * builds its Blob per response.
 */
(function () {
  var ROUTES = window.FX_ROUTES;
  var ORIGIN = window.location.protocol + '//' + window.location.host;

  // Per route, built once: the raw header block and a lower-cased lookup that
  // joins repeated names with ', ' (what getResponseHeader returns).
  var RAW = {};
  var LOOKUP = {};
  var TYPE = {};
  for (var path in ROUTES) {
    var list = ROUTES[path][2];
    var raw = '';
    var lookup = {};
    for (var i = 0; i < list.length; i++) {
      var name = list[i][0].toLowerCase();
      raw += list[i][0] + ': ' + list[i][1] + '\r\n';
      lookup[name] = lookup.hasOwnProperty(name) ? lookup[name] + ', ' + list[i][1] : list[i][1];
    }
    RAW[path] = raw;
    LOOKUP[path] = lookup;
    TYPE[path] = lookup['content-type'] || '';
  }
  /*
   * Per route, built once: the body's bytes (binary routes hold one latin1 char
   * per byte; text routes are UTF-8 encoded), a Blob over them, and the text a
   * real XHR would decode them to. Responses get slice()s: a new object, no
   * renderer-side copy, as a real XHR hands out.
   */
  var BINARY = window.FX_BINARY || {};
  var BYTES = {};
  var BLOB = {};
  var TEXT = {};
  function latin1Bytes(s) {
    var out = new Uint8Array(s.length);
    for (var k = 0; k < s.length; k++) out[k] = s.charCodeAt(k) & 0xff;
    return out.buffer;
  }
  for (var b in ROUTES) {
    var body = ROUTES[b][3];
    if (BINARY[b]) {
      BYTES[b] = latin1Bytes(body);
      TEXT[b] = window.TextDecoder ? new TextDecoder().decode(new Uint8Array(BYTES[b])) : body;
    } else {
      BYTES[b] = window.TextEncoder ? new TextEncoder().encode(body).buffer : latin1Bytes(body);
      TEXT[b] = body;
    }
    BLOB[b] = new Blob([BYTES[b]], { type: TYPE[b] });
  }
  // The echo route answers with json-small's headers.
  var ECHO = '/fx/json-small';

  var queue = [];
  var channel = new MessageChannel();
  channel.port1.onmessage = function () {
    var xhr = queue.shift();
    if (xhr) xhr._deliver();
  };

  function FakeXHR() {
    this.readyState = 0;
    this.status = 0;
    this.statusText = '';
    this.responseURL = '';
    this.responseText = '';
    this.response = '';
    this.responseType = '';
    this.withCredentials = false;
    this.timeout = 0;
    this.onload = null;
    this.onerror = null;
    this.ontimeout = null;
    this.onabort = null;
    this.onreadystatechange = null;
    this._method = 'GET';
    this._path = '';
    this._sent = null;
    this._sentHeaders = {};
    this._key = '';
    this._aborted = false;
  }

  var P = FakeXHR.prototype;

  P.open = function (method, url) {
    var path = String(url);
    var q = path.indexOf('?');
    if (q !== -1) path = path.slice(0, q);
    var fx = path.indexOf('/fx/');
    this._method = String(method).toUpperCase();
    this._path = fx === -1 ? path : path.slice(fx);
    this.readyState = 1;
  };

  P.setRequestHeader = function (name, value) {
    var key = String(name).toLowerCase();
    var sent = this._sentHeaders;
    sent[key] = sent.hasOwnProperty(key) ? sent[key] + ', ' + value : String(value);
  };

  /*
   * window.FX_LATENCY: each response waits 10-1000 ms, drawn from a seeded
   * generator (mulberry32, seed 20261203), so the Nth request sent gets the
   * same delay on every run and for every library. An abort during the wait
   * fires at once, as a real XHR's does.
   */
  var seed = 20261203;
  function nextDelay() {
    seed = (seed + 0x6d2b79f5) | 0;
    var t = Math.imul ? Math.imul(seed ^ (seed >>> 15), 1 | seed) : (seed ^ (seed >>> 15)) * (1 | seed);
    t = (t + (Math.imul ? Math.imul(t ^ (t >>> 7), 61 | t) : (t ^ (t >>> 7)) * (61 | t))) ^ t;
    var unit = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return 10 + Math.floor(unit * 991);
  }

  P.send = function (body) {
    this._sent = body === undefined ? null : body;
    if (window.FX_LATENCY) {
      var xhr = this;
      this._timer = setTimeout(function () {
        xhr._timer = null;
        queue.push(xhr);
        channel.port2.postMessage(0);
      }, nextDelay());
      return;
    }
    queue.push(this);
    channel.port2.postMessage(0);
  };

  P.abort = function () {
    this._aborted = true;
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
      this.readyState = 4;
      this._fire('abort');
    }
  };

  P.getAllResponseHeaders = function () {
    return this.readyState >= 2 ? RAW[this._key] || '' : '';
  };

  P.getResponseHeader = function (name) {
    if (this.readyState < 2) return null;
    var lookup = LOOKUP[this._key];
    var key = String(name).toLowerCase();
    return lookup && lookup.hasOwnProperty(key) ? lookup[key] : null;
  };

  P._fire = function (type) {
    var event = { type: type, target: this };
    if (this.onreadystatechange) this.onreadystatechange.call(this, { type: 'readystatechange', target: this });
    var handler = this['on' + type];
    if (handler) handler.call(this, event);
  };

  /*
   * HEADERS_RECEIVED, then DONE, as a real XHR (minus LOADING, which only a
   * library still listening would see). responseType may change at 2.
   */
  P._deliver = function () {
    if (this._aborted) {
      this.readyState = 4;
      return this._fire('abort');
    }
    var path = this._path === '/fx/redirect' ? '/fx/text' : this._path;
    var body;
    var route;
    if (path === '/fx/echo') {
      route = ROUTES[ECHO];
      this._key = ECHO;
      body = JSON.stringify({ method: this._method, headers: this._sentHeaders, body: this._sent === null ? '' : String(this._sent) });
    } else {
      route = ROUTES[path];
      if (!route) {
        this.status = 0;
        this.readyState = 4;
        return this._fire('error');
      }
      this._key = path;
      body = route[3];
    }
    this.status = route[0];
    this.statusText = route[1];
    this.responseURL = ORIGIN + path;
    this.readyState = 2;
    if (this.onreadystatechange) this.onreadystatechange.call(this, { type: 'readystatechange', target: this });
    this.readyState = 4;
    var echo = path === '/fx/echo';
    if (this.responseType === 'blob') {
      this.response = echo ? new Blob([body], { type: TYPE[this._key] }) : BLOB[path].slice(0, BLOB[path].size, TYPE[path]);
    } else if (this.responseType === 'arraybuffer') {
      this.response = echo ? (window.TextEncoder ? new TextEncoder().encode(body).buffer : latin1Bytes(body)) : BYTES[path].slice(0);
    } else {
      this.responseText = this.response = echo ? body : TEXT[path];
    }
    this._fire('load');
  };

  window.FakeXHR = FakeXHR;
})();

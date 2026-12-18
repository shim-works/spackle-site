/*
 * On-device checks, spackle-verify style: run on the engine, against whatever
 * window.fetch is, over the real network (fixture routes). One row per check:
 * [name, detail, 1 = pass | 0 = fail]. ES5 by hand, Chrome 38 floor.
 *
 * Run for every library, so the rows also show where unfetch / whatwg-fetch
 * differ from ours on that engine.
 */
(function () {
  var TIMEOUT = 5000;

  function checks(fetch) {
    function text(path) { return fetch(path).then(function (r) { return r.text(); }); }
    return [
      ['json', function () {
        return fetch('/fx/json-small').then(function (r) { return r.json(); }).then(function (j) {
          return j.items.length === 4 && j.items[0].id === 'title-0' ? '' : 'wrong body';
        });
      }],
      ['text', function () {
        return text('/fx/text').then(function (t) { return t === 'hello fetch' ? '' : 'got ' + t; });
      }],
      ['status 404 resolves, ok false', function () {
        return fetch('/fx/status/404').then(function (r) {
          return r.status === 404 && r.ok === false ? '' : r.status + ' ok=' + r.ok;
        });
      }],
      ['statusText', function () {
        return fetch('/fx/text').then(function (r) { return r.statusText === 'OK' ? '' : 'got ' + r.statusText; });
      }],
      ['post: method, headers, body', function () {
        return fetch('/fx/echo', { method: 'POST', headers: { 'X-Token': 'abc' }, body: 'payload' })
          .then(function (r) { return r.json(); })
          .then(function (e) {
            return e.method === 'POST' && e.headers['x-token'] === 'abc' && e.body === 'payload' ? '' : JSON.stringify(e).slice(0, 120);
          });
      }],
      ['headers get/has case-insensitive', function () {
        return fetch('/fx/text').then(function (r) {
          var h = r.headers;
          return h.get('Content-Type') === 'text/plain; charset=utf-8' && h.has('X-REQUEST-ID') && h.get('nope') === null && !h.has('nope') ? '' : 'get=' + h.get('Content-Type');
        });
      }],
      ['headers repeated name joined', function () {
        return fetch('/fx/headers').then(function (r) {
          var v = r.headers.get('x-multi');
          return v === 'a, b' ? '' : 'got ' + v;
        });
      }],
      ['headers colon in value', function () {
        return fetch('/fx/headers').then(function (r) {
          var v = r.headers.get('x-colon');
          return v === 'a:b:c' ? '' : 'got ' + v;
        });
      }],
      ['headers keys lower-case, once each', function () {
        return fetch('/fx/headers').then(function (r) {
          var k = r.headers.keys();
          if (!Array.isArray(k)) return 'keys() is an iterator, not an array';
          var seen = {};
          for (var i = 0; i < k.length; i++) {
            if (k[i] !== k[i].toLowerCase() || !k[i] || seen[k[i]]) return 'bad key ' + k[i];
            seen[k[i]] = 1;
          }
          return seen['x-multi'] && seen['content-type'] ? '' : 'missing keys: ' + k.join(',');
        });
      }],
      ['headers entries', function () {
        return fetch('/fx/headers').then(function (r) {
          var e = r.headers.entries();
          if (!Array.isArray(e)) return 'entries() is an iterator, not an array';
          for (var i = 0; i < e.length; i++) if (e[i][1] !== r.headers.get(e[i][0])) return 'mismatch ' + e[i][0];
          return e.length ? '' : 'empty';
        });
      }],
      ['clone: both readable', function () {
        return fetch('/fx/text').then(function (r) {
          return r.clone().text().then(function (a) {
            return r.text().then(function (b) { return a === 'hello fetch' && b === a ? '' : a + ' / ' + b; });
          });
        });
      }],
      ['url after redirect', function () {
        return fetch('/fx/redirect').then(function (r) {
          var u = String(r.url);
          return u.slice(-8) === '/fx/text' ? '' : 'got ' + u;
        });
      }],
      ['bad json rejects', function () {
        return fetch('/fx/text').then(function (r) { return r.json(); }).then(
          function () { return 'resolved'; },
          function (e) { return e instanceof SyntaxError ? '' : 'rejected with ' + e; }
        );
      }],
      ['network error rejects TypeError', function () {
        return fetch('http://127.0.0.1:1/').then(
          function () { return 'resolved'; },
          function (e) { return e instanceof TypeError ? '' : 'rejected with ' + (e && e.type ? 'event ' + e.type : e); }
        );
      }],
      ['arrayBuffer: binary bytes exact', function () {
        return fetch('/fx/binary').then(function (r) {
          if (typeof r.arrayBuffer !== 'function') return 'no arrayBuffer()';
          return r.arrayBuffer().then(function (ab) {
            var u = new Uint8Array(ab);
            if (u.length !== 65536) return 'length ' + u.length;
            for (var i = 0; i < u.length; i++) if (u[i] !== i % 256) return 'byte ' + i + ' = ' + u[i];
            return '';
          });
        });
      }],
      ['arrayBuffer: utf-8 text bytes', function () {
        return fetch('/fx/utf8').then(function (r) {
          if (typeof r.arrayBuffer !== 'function') return 'no arrayBuffer()';
          return r.arrayBuffer().then(function (ab) {
            var u = new Uint8Array(ab);
            // 'h\u00e9llo \u4e16\u754c \ud83d\ude00' in UTF-8
            var want = [104, 195, 169, 108, 108, 111, 32, 228, 184, 150, 231, 149, 140, 32, 240, 159, 152, 128];
            if (u.length !== want.length) return 'length ' + u.length;
            for (var i = 0; i < want.length; i++) if (u[i] !== want[i]) return 'byte ' + i + ' = ' + u[i];
            return '';
          });
        });
      }],
      ['blob: binary size and type', function () {
        return fetch('/fx/binary').then(function (r) { return r.blob(); }).then(function (b) {
          return b.size === 65536 && b.type === 'application/octet-stream' ? '' : 'size ' + b.size + ' type ' + b.type;
        });
      }],
      ['text: utf-8 decoded', function () {
        return text('/fx/utf8').then(function (t) {
          return t === 'h\u00e9llo \u4e16\u754c \ud83d\ude00' ? '' : 'got ' + t;
        });
      }],
      ['Headers: construct, append, get', function () {
        var H = window.Headers;
        if (typeof H !== 'function') return Promise.resolve('no Headers');
        var h = new H({ 'X-A': '1' });
        h.append('x-a', '2');
        h.set('X-B', '3');
        return Promise.resolve(h.get('X-A') === '1, 2' && h.get('x-b') === '3' && !h.has('x-c') ? '' : 'got ' + h.get('x-a') + ' / ' + h.get('x-b'));
      }],
      ['response.headers instanceof Headers', function () {
        return fetch('/fx/text').then(function (r) {
          return typeof window.Headers === 'function' && r.headers instanceof window.Headers ? '' : 'not a Headers';
        });
      }],
      ['fetch(new Request(url, init))', function () {
        var Rq = window.Request;
        if (typeof Rq !== 'function') return Promise.resolve('no Request');
        return fetch(new Rq('/fx/echo', { method: 'POST', headers: { 'X-Token': 'abc' }, body: 'payload' }))
          .then(function (r) { return r.json(); })
          .then(function (e) {
            return e.method === 'POST' && e.headers['x-token'] === 'abc' && e.body === 'payload' ? '' : JSON.stringify(e).slice(0, 120);
          });
      }],
      ['new Response(body, init)', function () {
        var Rs = window.Response;
        if (typeof Rs !== 'function') return Promise.resolve('no Response');
        var r = new Rs('{"a":1}', { status: 201, headers: { 'Content-Type': 'application/json' } });
        return r.json().then(function (j) {
          return j.a === 1 && r.status === 201 && r.ok && r.headers.get('content-type') === 'application/json' ? '' : 'status ' + r.status;
        });
      }]
    ];
  }

  // Ours only: the spackle-verify marker says whose fetch is installed, not how it behaves.
  var OURS = /[?&]lib=fetch(&|$)/.test(location.search);
  var MARKER = ['installed as @shim-works/fetch', function () {
    return Promise.resolve(window.fetch && window.fetch.__polyfilled === true ? '' : 'no __polyfilled marker');
  }];

  /** Runs every check in turn; done(rows). */
  window.VERIFY = function (fetch, done) {
    var list = checks(fetch);
    if (OURS) list.push(MARKER);
    var rows = [];
    function next(i) {
      if (i >= list.length) return done(rows);
      var finished = false;
      function finish(detail) {
        if (finished) return;
        finished = true;
        rows.push([list[i][0], detail, detail === '' ? 1 : 0]);
        next(i + 1);
      }
      var timer = setTimeout(function () { finish('timed out'); }, TIMEOUT);
      var p;
      try { p = list[i][1](); } catch (e) { clearTimeout(timer); return finish('threw ' + e); }
      p.then(function (d) { clearTimeout(timer); finish(d); }, function (e) { clearTimeout(timer); finish('rejected ' + e); });
    }
    next(0);
  };
})();

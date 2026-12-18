/*
 * The shared surface all three libraries have, as a TV app uses it.
 * ES5 by hand. Each run(fetch, done) calls done(null) on success or done(err).
 * Results are read and dropped: nothing is kept across calls.
 */
(function () {
  // keys()/entries(): arrays (ours, unfetch) loop by index, as an app would, even where they
  // also have next() (ours); iterators (whatwg-fetch) by next().
  function drain(x) {
    var n = 0;
    if (Array.isArray(x)) {
      for (var i = 0; i < x.length; i++) if (x[i]) n++;
    } else {
      while (!x.next().done) n++;
    }
    return n;
  }

  function json(path) {
    return function (fetch, done) {
      fetch(path).then(function (r) { return r.json(); }).then(function () { done(null); }, done);
    };
  }

  var POST_BODY = JSON.stringify({ id: 1, items: [1, 2, 3] });

  window.WORKLOADS = [
    { name: 'json-small', run: json('/fx/json-small') },
    { name: 'json-large', run: json('/fx/json-large') },
    {
      name: 'text',
      run: function (fetch, done) {
        fetch('/fx/text').then(function (r) { return r.text(); }).then(function () { done(null); }, done);
      }
    },
    {
      name: 'post-json',
      run: function (fetch, done) {
        fetch('/fx/echo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Token': 'abc' },
          body: POST_BODY
        }).then(function (r) { return r.json(); }).then(function () { done(null); }, done);
      }
    },
    {
      name: 'headers',
      run: function (fetch, done) {
        fetch('/fx/headers').then(function (r) {
          var h = r.headers;
          h.get('content-type');
          h.has('x-multi');
          drain(h.keys());
          drain(h.entries());
          done(null);
        }, done);
      }
    },
    {
      name: 'clone',
      run: function (fetch, done) {
        fetch('/fx/text').then(function (r) {
          return r.clone().text().then(function () { return r.text(); });
        }).then(function () { done(null); }, done);
      }
    },
    {
      name: 'not-found',
      run: function (fetch, done) {
        fetch('/fx/status/404').then(function (r) {
          if (r.ok) throw new Error('404 reported ok');
          return r.text();
        }).then(function () { done(null); }, done);
      }
    }
  ];

  /*
   * The features test's set: what a modern TV app adds on top of plain GETs.
   * Old Chromium has no AbortController, so a minimal signal (aborted, reason,
   * add/removeEventListener) stands in, the same for every library. A library
   * that doesn't abort, or has no Request, fails the test, which is the finding.
   */
  function Signal() {
    this.aborted = false;
    this.reason = undefined;
    this._listeners = [];
  }
  Signal.prototype.addEventListener = function (type, listener) { this._listeners.push(listener); };
  Signal.prototype.removeEventListener = function (type, listener) {
    var i = this._listeners.indexOf(listener);
    if (i !== -1) this._listeners.splice(i, 1);
  };
  Signal.prototype.abort = function () {
    this.aborted = true;
    var listeners = this._listeners.slice();
    for (var i = 0; i < listeners.length; i++) listeners[i]({ type: 'abort' });
  };
  function aborted(done) {
    return [
      function () { done(new Error('not aborted')); },
      function (e) { done(e && e.name === 'AbortError' ? null : e || new Error('rejected without an error')); }
    ];
  }
  window.FEATURE_WORKLOADS = [
    {
      // Every request gets a controller, almost none is aborted: listener on, listener off.
      name: 'signal-unused',
      run: function (fetch, done) {
        fetch('/fx/json-small', { signal: new Signal() }).then(function (r) { return r.json(); }).then(function () { done(null); }, done);
      }
    },
    {
      // The user scrolled on: aborted after send, before the response.
      name: 'abort-in-flight',
      run: function (fetch, done) {
        var signal = new Signal();
        var settle = aborted(done);
        fetch('/fx/json-small', { signal: signal }).then(settle[0], settle[1]);
        signal.abort();
      }
    },
    {
      name: 'request-object',
      run: function (fetch, done) {
        if (typeof window.Request !== 'function') return done(new Error('no Request'));
        var request = new window.Request('/fx/echo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Token': 'abc' },
          body: POST_BODY
        });
        fetch(request).then(function (r) { return r.json(); }).then(function () { done(null); }, done);
      }
    },
    {
      name: 'cache-no-store',
      run: function (fetch, done) {
        fetch('/fx/json-small', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function () { done(null); }, done);
      }
    }
  ];

  /*
   * The combo test: a fetch library paired with an AbortController library,
   * both loaded (vendor/combo-*.js). Real controllers from the pair, as an app
   * makes them: one per request, most never aborted, some aborted in flight,
   * a Request carrying a signal, and any() against one page-wide signal.
   */
  var page = null;
  window.COMBO_WORKLOADS = [
    {
      name: 'controller-unused',
      run: function (fetch, done) {
        if (typeof window.AbortController !== 'function') return done(new Error('no AbortController: run combo-* libs'));
        var c = new window.AbortController();
        fetch('/fx/json-small', { signal: c.signal }).then(function (r) { return r.json(); }).then(function () { done(null); }, done);
      }
    },
    {
      name: 'controller-aborted',
      run: function (fetch, done) {
        var c = new window.AbortController();
        var settle = aborted(done);
        fetch('/fx/json-small', { signal: c.signal }).then(settle[0], settle[1]);
        c.abort();
      }
    },
    {
      name: 'request-with-signal',
      run: function (fetch, done) {
        var c = new window.AbortController();
        fetch(new window.Request('/fx/json-small', { signal: c.signal })).then(function (r) { return r.json(); }).then(function () { done(null); }, done);
      }
    },
    {
      name: 'any-with-page',
      run: function (fetch, done) {
        if (typeof window.AbortSignal.any !== 'function') return done(new Error('no AbortSignal.any'));
        if (page === null) page = new window.AbortController();
        var c = new window.AbortController();
        fetch('/fx/json-small', { signal: window.AbortSignal.any([page.signal, c.signal]) }).then(function (r) { return r.json(); }).then(function () { done(null); }, done);
      }
    }
  ];

  /*
   * Its own test, run on its own: an already-aborted signal. A library that
   * rejects inside the Promise executor (whatwg-fetch) freezes Chromium 41's
   * renderer here, so the job times out. Kept out of features so a frozen
   * engine can't stop a full run.
   */
  window.ABORT_BEFORE_WORKLOADS = [
    {
      name: 'abort-before',
      run: function (fetch, done) {
        var signal = new Signal();
        signal.abort();
        var settle = aborted(done);
        fetch('/fx/json-small', { signal: signal }).then(settle[0], settle[1]);
      }
    }
  ];

  // The binary test's set. A library without arrayBuffer() fails it, which is the finding.
  function needs(r, name) {
    if (typeof r[name] !== 'function') throw new Error('no ' + name + '()');
    return r[name]();
  }
  window.BINARY_WORKLOADS = [
    {
      name: 'binary-arraybuffer',
      run: function (fetch, done) {
        fetch('/fx/binary').then(function (r) { return needs(r, 'arrayBuffer'); }).then(function () { done(null); }, done);
      }
    },
    {
      name: 'binary-blob',
      run: function (fetch, done) {
        fetch('/fx/binary').then(function (r) { return needs(r, 'blob'); }).then(function () { done(null); }, done);
      }
    },
    {
      name: 'json-arraybuffer',
      run: function (fetch, done) {
        fetch('/fx/json-small').then(function (r) { return needs(r, 'arrayBuffer'); }).then(function () { done(null); }, done);
      }
    }
  ];
})();

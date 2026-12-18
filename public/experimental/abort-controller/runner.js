var BASE = '/experimental/abort-controller/';
/*
 * The frame's driver: load one library, run one test, post one result to the
 * parent (bench/agentic.js), which lines the marks up with V8's GC log.
 * ES5 by hand, Chrome 38 floor.
 *
 *   churn      fetch's pattern, the one that runs on every request: a controller,
 *              one abort listener added and removed, `aborted` read; 1 in 20
 *              aborted. 200 per pass, 2000 passes.
 *   abort      a controller with two listeners and onabort, aborted: the event,
 *              the default reason. 50 per pass, 2000 passes.
 *   any        AbortSignal.any([appSignal, request]) per request, a listener on
 *              it; half the requests aborted, half finish. 50 per pass, 2000 passes.
 *   listeners  ten listeners added to one signal and removed again. 50 per pass,
 *              2000 passes.
 *   retain-signal     20,000 listeners added with { signal: page } and removed
 *                     by hand. Anything left on `page` is a leak.
 *   retain-any        20,000 AbortSignal.any([page, request]) dropped without
 *                     aborting: what a long-lived source keeps.
 *   retain-listeners  20,000 listeners added to `page` and removed: should keep nothing.
 *              For the three retain tests: `page` stays alive on window, gc() runs
 *              three times before and three times after, and what survived is read
 *              from V8's log (bench/retained.mjs): the 4th and 7th forced
 *              collections, after the crawler's one at boot.
 *   native-fetch  on an engine with its own fetch (Chromium 42-65 here): does
 *              fetch honour the library's signal? Rows, as verify.
 *   verify     bench/spec.js
 *
 * A setTimeout(0) between passes, as between requests in an app, so idle-time
 * collection gets its chances. totalMs is busy time, the passes alone.
 * Query override: passes.
 */
(function () {
  var B = window.BENCH;
  var test = B.test;
  var lib = B.lib;
  var parentWin = window.parent !== window ? window.parent : null;

  function param(name, fallback) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return m ? parseInt(m[1], 10) : fallback;
  }
  var perf = window.performance;
  function now() { return perf && perf.now ? perf.now() : new Date().getTime(); }
  function mark(label) {
    if (parentWin && parentWin.__agenticMark) parentWin.__agenticMark(lib + '-' + label);
  }
  function post(result) {
    var msg = { tag: 'abort-bench', lib: lib, test: test, result: result };
    window.__benchResult = msg;
    if (parentWin) parentWin.postMessage(msg, '*');
    else document.body.innerHTML = '<pre>' + JSON.stringify(result, null, 2).replace(/</g, '&lt;') + '</pre>';
  }
  function fail(err) { post({ error: String(err && err.message ? err.message : err) }); }

  var sink = 0;
  function onAbort() { sink++; }
  function onAbort2() { sink++; }

  function gcAll() {
    for (var g = 0; g < 3; g++) {
      if (typeof window.gc === 'function') window.gc();
      else if (parentWin && typeof parentWin.gc === 'function') parentWin.gc();
    }
  }
  function heap() {
    var m = window.performance && window.performance.memory;
    return m ? m.usedJSHeapSize : null;
  }
  function noop() {}

  var RETAIN = {
    'retain-signal': function (AC, AS, page) {
      for (var i = 0; i < 100; i++) {
        var target = new AC().signal;
        var fn = function () {};
        target.addEventListener('ping', fn, { signal: page.signal });
        target.removeEventListener('ping', fn);
      }
    },
    'retain-any': function (AC, AS, page) {
      for (var i = 0; i < 100; i++) {
        var s = AS.any([page.signal, new AC().signal]);
        if (s.aborted) sink++;
      }
    },
    'retain-listeners': function (AC, AS, page) {
      for (var i = 0; i < 100; i++) {
        var fn = function () {};
        page.signal.addEventListener('abort', fn);
        page.signal.removeEventListener('abort', fn);
      }
    }
  };

  /* 200 passes of 100: setTimeout between, as an app would. */
  function retain(name, AC, AS, done) {
    var w = RETAIN[name];
    var page = window.__page = new AC();
    w(AC, AS, page);
    mark('warmup-end');
    gcAll();
    var before = heap();
    mark('run-start');
    var i = 0;
    (function pass() {
      if (i++ >= 200) {
        mark('run-end');
        gcAll();
        return done(null, { totalMs: 0, passes: 200, per: 100, heapBefore: before, heapAfter: heap(), alive: !!window.__page });
      }
      try { w(AC, AS, page); } catch (e) { return done(e); }
      setTimeout(pass, 0);
    })();
  }

  var WORK = {
    churn: { per: 200, run: function (AC) {
      for (var i = 0; i < 200; i++) {
        var c = new AC();
        var s = c.signal;
        s.addEventListener('abort', onAbort);
        if (i % 20 === 0) c.abort();
        if (!s.aborted) sink++;
        s.removeEventListener('abort', onAbort);
      }
    } },
    abort: { per: 50, run: function (AC) {
      for (var i = 0; i < 50; i++) {
        var c = new AC();
        c.signal.addEventListener('abort', onAbort);
        c.signal.addEventListener('abort', onAbort2);
        c.signal.onabort = onAbort;
        c.abort();
        if (c.signal.reason) sink++;
      }
    } },
    any: { per: 50, setup: function (AC) { return new AC(); }, run: function (AC, AS, app) {
      for (var i = 0; i < 50; i++) {
        var c = new AC();
        var s = AS.any([app.signal, c.signal]);
        s.addEventListener('abort', onAbort);
        if (i % 2 === 0) c.abort();
        s.removeEventListener('abort', onAbort);
      }
    } },
    // An element's controller torn down: one listener, abort(), the reason never read.
    teardown: { per: 50, run: function (AC) {
      for (var i = 0; i < 50; i++) {
        var c = new AC();
        c.signal.addEventListener('abort', onAbort);
        c.abort();
      }
    } },
    listeners: { per: 50, setup: function (AC) { return new AC(); }, run: function (AC, AS, shared) {
      var s = shared.signal;
      for (var i = 0; i < 50; i++) {
        var fns = [];
        for (var k = 0; k < 10; k++) {
          var fn = { handleEvent: onAbort };
          fns.push(fn);
          s.addEventListener('abort', fn);
        }
        for (var j = 0; j < 10; j++) s.removeEventListener('abort', fns[j]);
      }
    } }
  };

  /* Busy time only: the setTimeout(0) between passes is clamped to ~4 ms and would swamp the work. */
  var busy = 0;
  function passes(w, AC, AS, count, done) {
    var state = w.setup ? w.setup(AC) : null;
    var i = 0;
    (function step() {
      if (i++ >= count) return done();
      var t = now();
      try { w.run(AC, AS, state); } catch (e) { return done(e); }
      busy += now() - t;
      setTimeout(step, 0);
    })();
  }

  /*
   * app: a TV session, worst case for abort. Every screen is 6 rails of 20
   * tiles; each tile has its own controller (its abort removes the tile's
   * listener) and each rail fetches its data from /api/ with a request
   * controller. A focus move every 100 ms, a new screen every 2 s. Teardown
   * aborts EVERY tile's controller, every rail request still in flight, and
   * the screen's own controller. Response delays (200-3000 ms) come from a
   * seeded sequence, so every library sees the same in-flight pattern.
   * A 16 ms ticker records stalls: GC pauses land there whatever their cause.
   */
  function app(AC, done) {
    var RAILS = 6;
    var TILES = 20;
    var SCREENS = param('screens', 30);
    var WARMUP = 2;
    var seed = 12345;
    function nextDelay() {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return 200 + (seed % 2800);
    }
    function onTileClick() { sink++; }
    var stage = document.createElement('div');
    document.body.appendChild(stage);

    var stalls = { max: 0, over50: 0, over100: 0, ticks: 0 };
    var isMeasuring = false;
    var last = now();
    var ticker = setInterval(function () {
      var t = now();
      var gap = t - last;
      last = t;
      if (!isMeasuring) return;
      stalls.ticks++;
      if (gap > stalls.max) stalls.max = gap;
      if (gap > 50) stalls.over50++;
      if (gap > 100) stalls.over100++;
    }, 16);

    var counts = { controllers: 0, aborted: 0, requests: 0, requestsAborted: 0 };
    var current = null;

    function buildScreen() {
      var t = now();
      var screen = { controller: new AC(), tiles: [], rails: [], root: document.createElement('div'), focus: 0 };
      counts.controllers++;
      for (var r = 0; r < RAILS; r++) {
        var rail = document.createElement('div');
        for (var k = 0; k < TILES; k++) {
          var el = document.createElement('div');
          el.className = 'tile';
          el.addEventListener('click', onTileClick);
          var tc = new AC();
          counts.controllers++;
          tc.signal.addEventListener('abort', (function (node) {
            return function () { node.removeEventListener('click', onTileClick); };
          })(el));
          rail.appendChild(el);
          screen.tiles.push({ el: el, controller: tc });
        }
        screen.root.appendChild(rail);
        screen.rails.push(request(rail));
      }
      stage.appendChild(screen.root);
      busy += now() - t;
      return screen;
    }

    function request(rail) {
      var rc = new AC();
      counts.controllers++;
      counts.requests++;
      var xhr = new XMLHttpRequest();
      var job = { controller: rc, isDone: false };
      function onAbortRequest() { xhr.abort(); }
      rc.signal.addEventListener('abort', onAbortRequest);
      xhr.onload = function () {
        job.isDone = true;
        rc.signal.removeEventListener('abort', onAbortRequest);
        var tiles = rail.childNodes;
        for (var i = 0; i < tiles.length; i++) tiles[i].textContent = xhr.responseText;
      };
      xhr.open('GET', '/api/rail?d=' + nextDelay());
      xhr.send();
      return job;
    }

    function teardown(screen) {
      var t = now();
      for (var i = 0; i < screen.tiles.length; i++) {
        screen.tiles[i].controller.abort();
        counts.aborted++;
      }
      for (var r = 0; r < screen.rails.length; r++) {
        if (!screen.rails[r].isDone) {
          screen.rails[r].controller.abort();
          counts.requestsAborted++;
        }
      }
      screen.controller.abort();
      stage.removeChild(screen.root);
      busy += now() - t;
    }

    var focusTimer = setInterval(function () {
      if (!current) return;
      var t = now();
      current.tiles[current.focus].el.className = 'tile';
      current.focus = (current.focus + 1) % current.tiles.length;
      current.tiles[current.focus].el.className = 'tile focused';
      busy += now() - t;
    }, 100);

    var shown = 0;
    mark('warmup-start');
    (function nextScreen() {
      try {
        if (current) teardown(current);
        if (shown === WARMUP) {
          mark('warmup-end');
          busy = 0;
          counts = { controllers: 0, aborted: 0, requests: 0, requestsAborted: 0 };
          isMeasuring = true;
          mark('run-start');
        }
        if (shown === WARMUP + SCREENS) {
          mark('run-end');
          isMeasuring = false;
          clearInterval(ticker);
          clearInterval(focusTimer);
          return done(null, {
            totalMs: Math.round(busy * 10) / 10,
            screens: SCREENS,
            maxStallMs: Math.round(stalls.max * 10) / 10,
            stallsOver50: stalls.over50,
            stallsOver100: stalls.over100,
            ticks: stalls.ticks,
            controllers: counts.controllers,
            tilesAborted: counts.aborted,
            requests: counts.requests,
            requestsAborted: counts.requestsAborted,
            sink: sink
          });
        }
        current = buildScreen();
        shown++;
      } catch (e) {
        clearInterval(ticker);
        clearInterval(focusTimer);
        return done(e);
      }
      setTimeout(nextScreen, 2000);
    })();
  }

  function start() {
    var AC = window.AbortController;
    var AS = window.AbortSignal;
    if (typeof AC !== 'function') return fail('no AbortController after loading ' + lib);
    if (test === 'native-fetch') {
      if (typeof window.fetch !== 'function') return post({ rows: [['engine has its own fetch', 'no fetch on this engine', 0]] });
      var rows = [];
      var c1 = new AC();
      var p1 = window.fetch(BASE + 'frame.html?nf=1', { signal: c1.signal });
      c1.abort('why');
      var settled = false;
      var timer = setTimeout(function () { if (!settled) { settled = true; rows.push(['abort rejects an in-flight fetch', 'still pending after 3 s', 0]); step2(); } }, 3000);
      p1.then(function () {
        if (settled) return; settled = true; clearTimeout(timer);
        rows.push(['abort rejects an in-flight fetch', 'resolved: the signal was ignored', 0]); step2();
      }, function (e) {
        if (settled) return; settled = true; clearTimeout(timer);
        rows.push(['abort rejects an in-flight fetch', e === 'why' ? '' : 'rejected with ' + e, e === 'why' ? 1 : 0]); step2();
      });
      function step2() {
        var c2 = new AC();
        c2.abort();
        window.fetch(BASE + 'frame.html?nf=2', { signal: c2.signal }).then(function () {
          rows.push(['an aborted signal rejects at once', 'resolved', 0]); step3();
        }, function (e) {
          rows.push(['an aborted signal rejects at once', e && e.name === 'AbortError' ? '' : 'rejected with ' + e, e && e.name === 'AbortError' ? 1 : 0]); step3();
        });
      }
      function step3() {
        var c3 = new AC();
        window.fetch(BASE + 'frame.html?nf=3', { signal: c3.signal }).then(function (r) {
          rows.push(['a signal never aborted: fetch resolves', r.ok ? '' : 'status ' + r.status, r.ok ? 1 : 0]); post({ rows: rows });
        }, function (e) {
          rows.push(['a signal never aborted: fetch resolves', 'rejected with ' + e, 0]); post({ rows: rows });
        });
      }
      return;
    }
    if (test === 'verify') {
      mark('run-start');
      return window.ABORT_SPEC(AC, AS, function (rows) { mark('run-end'); post({ rows: rows }); });
    }
    if (test === 'app') {
      return app(AC, function (err, result) { if (err) fail(err); else post(result); });
    }
    if (RETAIN[test]) {
      if (test === 'retain-any' && typeof AS.any !== 'function') return fail('no AbortSignal.any in ' + lib);
      return retain(test, AC, AS, function (err, result) { if (err) fail(err); else post(result); });
    }
    var w = WORK[test];
    if (!w) return fail('unknown test ' + test);
    if (test === 'any' && typeof AS.any !== 'function') return fail('no AbortSignal.any in ' + lib);
    var count = param('passes', 2000);
    mark('warmup-start');
    passes(w, AC, AS, 20, function (err) {
      mark('warmup-end');
      if (err) return fail(err);
      busy = 0;
      mark('run-start');
      passes(w, AC, AS, count, function (err2) {
        mark('run-end');
        if (err2) return fail(err2);
        post({ totalMs: Math.round(busy * 10) / 10, passes: count, per: w.per, sink: sink });
      });
    });
  }

  var s = document.createElement('script');
  s.src = BASE + 'vendor/' + lib + '.js';
  s.onload = function () { setTimeout(start, 0); };
  s.onerror = function () { fail('could not load /vendor/' + lib + '.js'); };
  document.body.appendChild(s);
})();

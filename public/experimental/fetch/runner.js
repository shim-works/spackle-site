var BASE = '/experimental/fetch/';
/*
 * The frame's driver: load one library, run one test, post one result to the
 * parent (bench/agentic.js), which lines the marks up with V8's GC log.
 * ES5 by hand, Chrome 38 floor.
 *
 *   speed       per workload: 20 warm-up calls, then N timed (fake XHR)
 *   stress      P passes of every workload, 4 in flight (fake XHR)
 *   retention   6 cycles of 100 passes; gc + idle + heap sample after each
 *               (fake XHR; the samples are coarse without
 *               --enable-precise-memory-info, use the GC log's live heap)
 *   churn       stress without json-large, 2000 passes (fake XHR): JSON.parse
 *               of 500 KB is the same garbage for every library and drowns
 *               what the libraries themselves allocate
 *   binary      arrayBuffer()/blob() on bytes and arrayBuffer() on JSON,
 *               2000 passes (fake XHR). unfetch has no arrayBuffer(): it
 *               reports an error, by design
 *   features    signals (unused, aborted in flight), a
 *               Request object, cache: 'no-store'; 2000 passes (fake XHR).
 *               unfetch has no abort or Request: it reports an error, by design
 *   combo       a fetch + AbortController pair (combo-ours, combo-whatwg),
 *               real controllers per request; see COMBO_WORKLOADS. 2000 passes
 *   abort-before  fetch() with an already-aborted signal, 2000 passes. Run on
 *               its own: whatwg-fetch rejects in the executor and freezes
 *               Chromium 41 (the job times out)
 *   speed-net   speed over the real network
 *   stress-net  stress over the real network
 *   verify      bench/verify.js over the real network
 *
 * Query overrides: n (speed calls, default 200), passes (stress, default 500;
 * churn, default 2000).
 */
(function () {
  var B = window.BENCH;
  var test = B.test;
  var lib = B.lib;
  var parentWin = window.parent !== window ? window.parent : null;
  var W = window.WORKLOADS;

  function param(name, fallback) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return m ? parseInt(m[1], 10) : fallback;
  }
  function now() { return new Date().getTime(); }
  function mark(label) {
    if (parentWin && parentWin.__agenticMark) parentWin.__agenticMark(lib + '-' + label);
  }
  function post(result) {
    var msg = { tag: 'fetch-bench', lib: lib, test: test, result: result };
    window.__benchResult = msg;
    if (parentWin) parentWin.postMessage(msg, '*');
    else show(result);
  }

  /* Opened directly (a TV, BrowserStack): put the result on the page. */
  function show(result) {
    var html = '<h1 style="font:20px sans-serif">' + lib + ' / ' + test + '</h1><pre style="font:14px monospace">';
    if (result.rows) {
      for (var i = 0; i < result.rows.length; i++) {
        var row = result.rows[i];
        html += (row[2] ? 'PASS  ' : 'FAIL  ') + row[0] + (row[1] ? '  -- ' + row[1] : '') + '\n';
      }
    } else {
      html += JSON.stringify(result, null, 2);
    }
    document.body.innerHTML = html.replace(/<(?!\/?(h1|pre))/g, '&lt;') + '</pre>';
  }
  function fail(err) {
    post({ error: String(err && err.message ? err.message : err) });
  }
  function gc() {
    if (typeof window.gc === 'function') window.gc();
    else if (parentWin && typeof parentWin.gc === 'function') parentWin.gc();
  }

  // Native fetch needs window as `this`; the same wrapper for every library.
  function f(url, init) { return window.fetch(url, init); }

  /* n sequential calls of one workload. */
  function repeat(w, n, done) {
    var i = 0;
    function step(err) {
      if (err) return done(err);
      if (i++ >= n) return done(null);
      w.run(f, step);
    }
    step(null);
  }

  /* `passes` passes over every workload, `inFlight` at a time, in order. */
  function pool(passes, inFlight, done) {
    poolOver(W, passes, inFlight, done);
  }

  function poolOver(W, passes, inFlight, done) {
    var total = passes * W.length;
    var started = 0;
    var finished = 0;
    var failed = null;
    function launch() {
      if (failed || started >= total) return;
      var w = W[started % W.length];
      started++;
      w.run(f, function (err) {
        finished++;
        if (err && !failed) { failed = err; return done(err); }
        if (failed) return;
        if (finished === total) return done(null);
        launch();
      });
    }
    for (var k = 0; k < inFlight && k < total; k++) launch();
  }

  function speed(n, done) {
    var results = [];
    var i = 0;
    mark('warmup-start');
    (function warm(j) {
      if (j >= W.length) {
        mark('warmup-end');
        var t0 = now();
        mark('run-start');
        return timed(function (err) {
          mark('run-end');
          if (err) return done(err);
          done(null, { totalMs: now() - t0, n: n, results: results });
        });
      }
      repeat(W[j], 20, function (err) { if (err) return done(err); warm(j + 1); });
    })(0);
    function timed(cb) {
      if (i >= W.length) return cb(null);
      var w = W[i++];
      var t = now();
      repeat(w, n, function (err) {
        if (err) return cb(err);
        results.push({ name: w.name, ms: now() - t });
        timed(cb);
      });
    }
  }

  function stress(passes, done) {
    mark('warmup-start');
    pool(1, 4, function (err) {
      mark('warmup-end');
      if (err) return done(err);
      var t0 = now();
      mark('run-start');
      pool(passes, 4, function (err2) {
        mark('run-end');
        if (err2) return done(err2);
        done(null, { totalMs: now() - t0, passes: passes });
      });
    });
  }

  function churn(passes, done) {
    var lite = [];
    for (var i = 0; i < W.length; i++) if (W[i].name !== 'json-large') lite.push(W[i]);
    mark('warmup-start');
    poolOver(lite, 20, 4, function (err) {
      mark('warmup-end');
      if (err) return done(err);
      var t0 = now();
      mark('run-start');
      poolOver(lite, passes, 4, function (err2) {
        mark('run-end');
        if (err2) return done(err2);
        done(null, { totalMs: now() - t0, passes: passes });
      });
    });
  }

  function binary(passes, done, set) {
    var B = set || window.BINARY_WORKLOADS;
    mark('warmup-start');
    poolOver(B, 20, 4, function (err) {
      mark('warmup-end');
      if (err) return done(err);
      var t0 = now();
      mark('run-start');
      poolOver(B, passes, 4, function (err2) {
        mark('run-end');
        if (err2) return done(err2);
        done(null, { totalMs: now() - t0, passes: passes });
      });
    });
  }

  /*
   * combo-latency: the combo workloads over a slow, uneven network (10-1000 ms
   * per response, the same sequence every run). 2 warm-up passes, then
   * `passes` (default 50: 200 requests), 4 in flight (combo-latency) or 8
   * (combo-latency-8). Wall time is mostly the
   * network, the same for every library; what differs is the main thread:
   * frames over 50 ms and the longest, from requestAnimationFrame.
   */
  function latency(passes, done, inFlight) {
    var raf = window.requestAnimationFrame || window.webkitRequestAnimationFrame;
    var gaps = [];
    var running = false;
    var last = 0;
    function frame() {
      var t = now();
      if (last) gaps.push(t - last);
      last = t;
      if (running) raf(frame);
    }
    mark('warmup-start');
    poolOver(window.COMBO_WORKLOADS, 2, inFlight, function (err) {
      mark('warmup-end');
      if (err) return done(err);
      var t0 = now();
      running = true;
      if (raf) raf(frame);
      mark('run-start');
      poolOver(window.COMBO_WORKLOADS, passes, inFlight, function (err2) {
        mark('run-end');
        running = false;
        if (err2) return done(err2);
        var janky = 0;
        var longest = 0;
        for (var g = 0; g < gaps.length; g++) {
          if (gaps[g] > 50) janky++;
          if (gaps[g] > longest) longest = gaps[g];
        }
        done(null, { totalMs: now() - t0, passes: passes, frames: gaps.length, janky: janky, longestFrame: Math.round(longest) });
      });
    });
  }

  function retention(done) {
    var CYCLES = 6;
    var PER = 100;
    var cycles = [];
    var t0;
    mark('warmup-start');
    pool(1, 4, function (err) {
      mark('warmup-end');
      if (err) return done(err);
      t0 = now();
      mark('run-start');
      cycle(0);
    });
    function cycle(c) {
      if (c >= CYCLES) {
        mark('run-end');
        return done(null, { totalMs: now() - t0, passes: CYCLES * PER, cycles: cycles });
      }
      pool(PER, 4, function (err) {
        if (err) { mark('run-end'); return done(err); }
        gc();
        // Old collectors are lazy and idle-driven: sample after a breather.
        setTimeout(function () {
          gc();
          var m = window.performance && window.performance.memory;
          cycles.push(m ? m.usedJSHeapSize : null);
          cycle(c + 1);
        }, 750);
      });
    }
  }

  function start() {
    if (typeof window.fetch !== 'function') return fail('no window.fetch after loading ' + lib);
    if (lib === 'native' && !B.net) return fail('native only runs the -net tests and verify');
    var cb = function (err, result) { if (err) fail(err); else post(result); };
    if (test === 'speed' || test === 'speed-net') return speed(param('n', 200), cb);
    if (test === 'stress' || test === 'stress-net') return stress(param('passes', 500), cb);
    if (test === 'retention') return retention(cb);
    if (test === 'churn') return churn(param('passes', 2000), cb);
    if (test === 'binary') return binary(param('passes', 2000), cb);
    if (test === 'features') return binary(param('passes', 2000), cb, window.FEATURE_WORKLOADS);
    if (test === 'combo') return binary(param('passes', 2000), cb, window.COMBO_WORKLOADS);
    if (test === 'combo-latency') return latency(param('passes', 50), cb, 4);
    if (test === 'combo-latency-8') return latency(param('passes', 50), cb, 8);
    if (test === 'abort-before') return binary(param('passes', 2000), cb, window.ABORT_BEFORE_WORKLOADS);
    if (test === 'verify') {
      mark('run-start');
      return window.VERIFY(f, function (rows) { mark('run-end'); post({ rows: rows }); });
    }
    fail('unknown test ' + test);
  }

  if (lib === 'native') {
    setTimeout(start, 0);
  } else {
    var s = document.createElement('script');
    s.src = BASE + 'vendor/' + lib + '.js';
    s.onload = function () { setTimeout(start, 0); };
    s.onerror = function () { fail('could not load /vendor/' + lib + '.js'); };
    document.body.appendChild(s);
  }
})();

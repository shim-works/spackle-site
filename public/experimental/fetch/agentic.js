/*
 * /agentic-test, cut down from spackle-demo's public/agentic.js. Same contract
 * with the emulator's scripts/crawl.js, so crawl.js runs this bench unchanged.
 *
 * Each job puts one library's frame in an iframe (a fresh realm), waits for the
 * frame's single result message, and removes it.
 *
 * GC capture is the crawler's: the emulator launches with --trace-gc --expose-gc,
 * and V8 prints every collection to stdout. This page only makes that log usable:
 *   - sync: one forced gc() at boot, with Date.now() taken right after it.
 *     trace-gc stamps lines in ms-since-isolate-start; that one line pins the
 *     two clocks together, so every mark lands on the GC timeline.
 *   - marks: the frame calls parent.__agenticMark(lib + '-run-start') etc.
 *   - live heap: one gc() after the job; the "after" figure of that full
 *     collection is what the run left alive.
 *   - flush padding: old Electron renderers keep ~4 KB of stdout buffered and
 *     drop it at exit. 60 more forced GCs push every real line out first.
 *
 * ES5 by hand, Chrome 38 floor.
 */
(function () {
  var TESTS = window.AGENTIC_TESTS || ['verify', 'speed', 'stress', 'churn', 'binary', 'features', 'abort-before', 'combo', 'combo-latency', 'combo-latency-8', 'retention', 'speed-net', 'stress-net'];
  // native: the engine's own fetch, a reference for the -net tests only.
  var LIBS = window.AGENTIC_LIBS || ['fetch', 'unfetch', 'whatwg-fetch', 'native', 'combo-ours', 'combo-whatwg'];
  var JOB_TIMEOUT = 15 * 60 * 1000;

  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }

  var COLLECTOR = param('collector');
  var out = document.getElementById('out');
  var stage = document.getElementById('stage');

  /* ---- marks, on the Date clock ---- */
  var marks = [];
  function mark(label) { marks.push({ label: String(label), t: new Date().getTime() }); }
  window.__agenticMark = mark;

  var hasGc = typeof window.gc === 'function';
  if (hasGc) { window.gc(); mark('sync'); }

  function frameUrl(test, lib) {
    // Pass the remaining query through (n=, passes=) for hand runs.
    var extra = '';
    var n = param('n');
    var passes = param('passes');
    if (n) extra += '&n=' + n;
    if (passes) extra += '&passes=' + passes;
    return (window.AGENTIC_BASE || '/') + 'frame.html?test=' + test + '&lib=' + lib + extra;
  }

  function headline(test, r) {
    if (!r) return '';
    if (r.error) return 'error: ' + r.error;
    if (test === 'verify') {
      var c = [0, 0];
      for (var k = 0; k < r.rows.length; k++) c[r.rows[k][2]]++;
      return c[1] + ' passed, ' + c[0] + ' failed';
    }
    if (test === 'speed') {
      var sum = 0;
      for (var i = 0; i < r.results.length; i++) sum += r.results[i].ms;
      return sum + ' ms summed over ' + r.results.length + ' workloads';
    }
    return r.totalMs + ' ms for ' + (r.passes || r.n) + (r.passes ? ' passes' : ' calls');
  }

  function runJob(test, lib, done) {
    var frame = document.createElement('iframe');
    var finished = false;

    function finish(result) {
      if (finished) return;
      finished = true;
      mark(lib + '-job-end');
      window.clearTimeout(timeout);
      window.removeEventListener('message', onMessage);
      if (frame.parentNode) frame.parentNode.removeChild(frame);
      // Clean results only: a structured-clone copy, so no frame objects stay alive.
      done(JSON.parse(JSON.stringify(result)));
    }

    function onMessage(e) {
      if (e.data && e.data.tag === 'fetch-bench' && e.data.lib === lib) finish(e.data.result);
    }

    var timeout = window.setTimeout(function () {
      finish({ error: 'no result after ' + (JOB_TIMEOUT / 60000) + ' min' });
    }, JOB_TIMEOUT);

    window.addEventListener('message', onMessage);

    // Any uncaught throw in the frame ends the job now, not at the timeout.
    frame.onload = function () {
      frame.contentWindow.addEventListener('error', function (e) {
        finish({ error: 'uncaught: ' + (e.message || 'error') });
      });
    };

    mark(lib + '-job-start');
    frame.src = frameUrl(test, lib);
    stage.appendChild(frame);
  }

  /* ---- reporting ---- */
  function row(job) {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + job.test + '</td><td>' + job.lib + '</td><td>' +
      headline(job.test, job.result).replace(/</g, '&lt;') + '</td>';
    out.appendChild(tr);
  }

  function send(payload, then) {
    if (!COLLECTOR) return then();
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('POST', COLLECTOR + '/result', true);
      // text/plain keeps it a simple request: no CORS preflight to answer.
      xhr.setRequestHeader('Content-Type', 'text/plain');
      xhr.onreadystatechange = function () { if (xhr.readyState === 4) then(); };
      xhr.send(JSON.stringify(payload));
    } catch (e) { then(); }
  }

  function finishAll(jobs) {
    if (hasGc) { window.gc(); mark('live-heap-gc'); }
    var payload = {
      ua: navigator.userAgent,
      run: param('run'),
      hasGc: hasGc,
      jobs: jobs,
      marks: marks
    };
    window.__agentic = payload;
    document.title = 'agentic-test — done';
    send(payload, function () {
      if (!hasGc) return;
      for (var i = 0; i < 60; i++) window.gc();
      // Crawl mode: closing the only window quits the emulator cleanly.
      if (COLLECTOR) window.setTimeout(function () { window.close(); }, 200);
    });
  }

  var only = param('test');
  var lib = param('lib');
  var queue = [];
  for (var t = 0; t < TESTS.length; t++) {
    if (only && TESTS[t] !== only) continue;
    for (var l = 0; l < LIBS.length; l++) {
      if (lib && LIBS[l] !== lib) continue;
      // Without a lib in the query, native only joins the tests it can run.
      if (!lib && LIBS[l] === 'native' && !/-net$/.test(TESTS[t])) continue;
      queue.push({ test: TESTS[t], lib: LIBS[l] });
    }
  }

  var jobs = [];
  function next(i) {
    if (i >= queue.length) return finishAll(jobs);
    var job = queue[i];
    var started = new Date().getTime();
    runJob(job.test, job.lib, function (result) {
      job.wallMs = new Date().getTime() - started;
      job.result = result;
      jobs.push(job);
      row(job);
      // A beat between jobs so the removed frame's realm can go.
      window.setTimeout(function () { next(i + 1); }, 500);
    });
  }

  if (!queue.length) {
    out.innerHTML = '<tr><td colspan="3">Unknown test or lib in the query string.</td></tr>';
    return;
  }
  // Let the page settle (and the sync GC line land) before the first job.
  window.setTimeout(function () { next(0); }, 300);
})();

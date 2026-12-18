/*
 * Runs before any library. ES5 by hand, Chrome 38 floor.
 *
 * Deletes the natives so every engine runs the polyfill: on an engine modern
 * enough to have fetch, all three libraries would otherwise step aside and the
 * bench would compare three no-ops. AbortController/AbortSignal go too:
 * whatwg-fetch builds a controller per request when one exists, and on the
 * engines it actually installs on (no native fetch, Chrome < 42) none does.
 *
 * Every test except verify and the *-net ones swaps in the fake XHR, so the
 * numbers are the library's own cost, not the network's.
 */
(function () {
  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : '';
  }
  var test = param('test');
  var lib = param('lib');
  window.BENCH = { test: test, lib: lib, net: /-net$/.test(test) };
  // combo-latency: the fake XHR answers after a seeded 10-1000 ms (see fake-xhr.js).
  window.FX_LATENCY = test === 'combo-latency' || test === 'combo-latency-8';

  if (lib !== 'native') {
    var names = ['fetch', 'Request', 'Response', 'Headers', 'AbortController', 'AbortSignal'];
    for (var i = 0; i < names.length; i++) {
      try { delete window[names[i]]; } catch (e) { /* non-configurable */ }
      if (window[names[i]] !== undefined) {
        try { window[names[i]] = undefined; } catch (e2) { /* read-only */ }
      }
    }
  }

  if (!window.BENCH.net) {
    window.RealXMLHttpRequest = window.XMLHttpRequest;
    window.XMLHttpRequest = window.FakeXHR;
  }
})();

/*
 * Runs before any library. Deletes the natives so every engine runs the
 * polyfill; on a modern engine all three would otherwise step aside.
 * ES5 by hand, Chrome 38 floor.
 */
(function () {
  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : '';
  }
  // The throwing-listener check would end the job: the parent treats any frame error as fatal.
  window.ABORT_SPEC_NO_THROW = true;
  window.BENCH = { test: param('test'), lib: param('lib') };
  // lib=native: the engine's own AbortController, the baseline on Chromium 66+.
  if (window.BENCH.lib === 'native') { return; }
  var names = ['AbortController', 'AbortSignal'];
  for (var i = 0; i < names.length; i++) {
    try { delete window[names[i]]; } catch (e) { /* non-configurable */ }
    if (window[names[i]] !== undefined) {
      try { window[names[i]] = undefined; } catch (e2) { /* read-only */ }
    }
  }
})();

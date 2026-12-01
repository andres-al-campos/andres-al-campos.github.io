// Puts the number of projects on GitHub into the link at the end of the page. The link is the last thing on the page,
// so the call waits until everything else has loaded and the browser is idle; without it the link still reads "all of
// my projects". Forks aren't counted, since they're other people's projects. The count is kept a day, so a reader
// browsing back and forth doesn't spend GitHub's limit on calls without a sign-in.
(function () {
  var slot = document.querySelector('.more .count'); if (!slot) return;
  var key = 'repoCount', day = 864e5;
  function show(n) { slot.textContent = n + ' '; slot.classList.add('on'); }
  try { var kept = JSON.parse(localStorage.getItem(key)); if (kept && Date.now() - kept.t < day) return show(kept.n); } catch (e) {}
  function get() {
    fetch('https://api.github.com/users/andres-al-campos/repos?per_page=100')
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .then(function (list) {
        var n = list.filter(function (r) { return !r.fork; }).length; if (!n) return;
        show(n); try { localStorage.setItem(key, JSON.stringify({ n: n, t: Date.now() })); } catch (e) {}
      })
      .catch(function () {});
  }
  function idle() { (window.requestIdleCallback || setTimeout)(get, { timeout: 4000 }); }
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle);
})();

/* ==========================================================================
   SYNTHOS AI — Interactive Prompt Preview, Prism Reveal & Usage Estimator
   ========================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'syn_theme_v1';
  var ALLOWED = ['alabaster-warm', 'sandstone-mist', 'espresso-studio'];
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Persistent 3-Theme Switcher */
  function applyTheme(t) {
    if (ALLOWED.indexOf(t) === -1) t = 'alabaster-warm';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    var btns = document.querySelectorAll('[data-theme-pick]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-theme-pick') === t ? 'true' : 'false');
    }
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'alabaster-warm');
  var tBtns = document.querySelectorAll('[data-theme-pick]');
  for (var i = 0; i < tBtns.length; i++) {
    tBtns[i].addEventListener('click', function () {
      applyTheme(this.getAttribute('data-theme-pick'));
    });
  }

  /* 2. Mobile Menu Drawer */
  var menuBtn = document.getElementById('synMenuBtn');
  var drawer = document.getElementById('synMobileDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      var open = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var links = drawer.querySelectorAll('a');
    for (var l = 0; l < links.length; l++) {
      links[l].addEventListener('click', function () {
        drawer.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* 3. Interactive Hero Prompt-Synthesis Switcher */
  var workflows = {
    contract: {
      text: 'Clause 14.2 caps consequential liability at 12 months of fees and excludes data-breach indemnification.',
      meta: 'Grounded in MSA_v4.pdf (p. 11) & Addendum_B.pdf (p. 3) · 0.62s synthesis'
    },
    literature: {
      text: 'Across 18 longitudinal studies, low-temperature solid-state electrolytes reduced cycle degradation by 31%.',
      meta: 'Synthesized from 18 peer-reviewed PDFs · 100% inline citation coverage'
    },
    release: {
      text: 'Three API migrations require client token rotation prior to v3.4; zero breaking schema changes detected.',
      meta: 'Verified against 42 pull requests & CHANGELOG.md · Zero-retention vault'
    }
  };

  var chipBtns = document.querySelectorAll('[data-workflow]');
  var prevText = document.getElementById('synPreviewText');
  var prevMeta = document.getElementById('synPreviewMeta');
  for (var c = 0; c < chipBtns.length; c++) {
    chipBtns[c].addEventListener('click', function () {
      var key = this.getAttribute('data-workflow');
      for (var j = 0; j < chipBtns.length; j++) {
        chipBtns[j].setAttribute('aria-pressed', chipBtns[j] === this ? 'true' : 'false');
      }
      if (workflows[key] && prevText && prevMeta) {
        prevText.textContent = workflows[key].text;
        prevMeta.textContent = workflows[key].meta;
      }
    });
  }

  /* 4. Subtle Hero Parallax */
  var frame = document.querySelector('[data-syn-parallax]');
  if (frame && !prefersReduced) {
    var pTick = false;
    var updateParallax = function () {
      pTick = false;
      var r = frame.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var ratio = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      frame.style.setProperty('--syn-parallax', ((ratio - 0.5) * 12).toFixed(2) + 'px');
    };
    window.addEventListener('scroll', function () {
      if (!pTick) { pTick = true; window.requestAnimationFrame(updateParallax); }
    }, { passive: true });
    updateParallax();
  }

  /* 5. Prism Refraction Band Scroll Reveal */
  var bands = document.querySelectorAll('[data-prism-band]');
  if (bands.length) {
    if (prefersReduced) {
      for (var b = 0; b < bands.length; b++) bands[b].classList.add('is-refracted');
    } else {
      var bTick = false;
      var updateBands = function () {
        bTick = false;
        var vh = window.innerHeight || 800;
        for (var k = 0; k < bands.length; k++) {
          if (bands[k].getBoundingClientRect().top < vh * 0.88) {
            bands[k].classList.add('is-refracted');
          }
        }
      };
      window.addEventListener('scroll', function () {
        if (!bTick) { bTick = true; window.requestAnimationFrame(updateBands); }
      }, { passive: true });
      updateBands();
    }
  }

  /* 6. Team Usage & Seat Pricing Estimator */
  var seatsRange = document.getElementById('synSeatsRange');
  var docsRange = document.getElementById('synDocsRange');
  var seatsVal = document.getElementById('synSeatsVal');
  var docsVal = document.getElementById('synDocsVal');
  var tierBtns = document.querySelectorAll('[data-tier-rate]');
  var billBtns = document.querySelectorAll('[data-bill-disc]');

  var totalOut = document.getElementById('synTotalOut');
  var perSeatOut = document.getElementById('synPerSeatOut');
  var hoursOut = document.getElementById('synHoursOut');
  var barContext = document.getElementById('synBarContext');
  var barCite = document.getElementById('synBarCite');
  var barVault = document.getElementById('synBarVault');

  var seatRate = 38;
  var docRate = 0.08;
  var billMult = 0.82; // Annual 18% off

  function updateCalc() {
    if (!seatsRange || !docsRange) return;
    var seats = parseInt(seatsRange.value, 10);
    var docs = parseInt(docsRange.value, 10);

    var rawMonthly = (seats * seatRate) + (docs * docRate);
    var finalMonthly = Math.round(rawMonthly * billMult);
    var perSeat = Math.round(finalMonthly / seats);
    var hrsSaved = Math.round(docs * 0.22);

    if (seatsVal) seatsVal.textContent = seats + ' seats';
    if (docsVal) docsVal.textContent = docs.toLocaleString('en-US') + ' docs / mo';
    if (totalOut) totalOut.textContent = '$' + finalMonthly.toLocaleString('en-US') + ' / mo';
    if (perSeatOut) perSeatOut.textContent = '$' + perSeat + ' / seat effective';
    if (hoursOut) hoursOut.textContent = hrsSaved.toLocaleString('en-US') + ' hrs saved / mo';

    if (barContext) barContext.style.setProperty('--bar-w', Math.min(100, Math.round(35 + (docs / 20000) * 65)) + '%');
    if (barCite) barCite.style.setProperty('--bar-w', Math.min(100, Math.round(52 + (seats / 120) * 48)) + '%');
    if (barVault) barVault.style.setProperty('--bar-w', seatRate >= 64 ? '96%' : seatRate >= 38 ? '74%' : '55%');
  }

  if (seatsRange && docsRange) {
    seatsRange.addEventListener('input', updateCalc);
    docsRange.addEventListener('input', updateCalc);
    for (var tr = 0; tr < tierBtns.length; tr++) {
      tierBtns[tr].addEventListener('click', function () {
        seatRate = parseInt(this.getAttribute('data-tier-rate'), 10);
        docRate = parseFloat(this.getAttribute('data-doc-rate'));
        for (var j = 0; j < tierBtns.length; j++) tierBtns[j].setAttribute('aria-pressed', tierBtns[j] === this ? 'true' : 'false');
        updateCalc();
      });
    }
    for (var bd = 0; bd < billBtns.length; bd++) {
      billBtns[bd].addEventListener('click', function () {
        billMult = parseFloat(this.getAttribute('data-bill-disc'));
        for (var j = 0; j < billBtns.length; j++) billBtns[j].setAttribute('aria-pressed', billBtns[j] === this ? 'true' : 'false');
        updateCalc();
      });
    }
    updateCalc();
  }

  /* 7. Workspace Access Form */
  var form = document.getElementById('synAccessForm');
  var status = document.getElementById('synAccessStatus');
  if (form && status) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (document.getElementById('synUserName').value || '').trim();
      var email = (document.getElementById('synUserEmail').value || '').trim();
      var useCase = document.getElementById('synUseCase').value;
      if (!name || email.indexOf('@') === -1) {
        status.hidden = false;
        status.textContent = 'Please enter your name and work email address so our onboarding team can provision your sandbox.';
        return;
      }
      var code = 'SYN-' + (3100 + ((name.length * 127 + email.length * 59) % 6600));
      status.hidden = false;
      status.textContent =
        'Workspace request ' + code + ' logged for ' + name + ' (' + useCase + '). Your private evaluation vault credentials are being prepared.';
    });
  }
})();

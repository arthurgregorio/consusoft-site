/* Google Analytics com consentimento.
   Para ligar: preencha MEASUREMENT_ID (G-...). Vazio, o site não carrega nada do Google,
   não mostra o aviso de cookies e esconde os trechos marcados com data-analytics. */
(function () {
  var MEASUREMENT_ID = 'G-RY99H3KQB9';
  var STORAGE_KEY = 'consusoft.site.consent';
  var VALID_MONTHS = 12;
  var root = document.documentElement;
  var loaded = false;
  var disabled = false;
  var memoryChoice = null;

  if (!/^G-[A-Z0-9]+$/.test(MEASUREMENT_ID)) return;

  function readChoice() {
    var raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return memoryChoice;
    }
    if (!raw) return memoryChoice;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || (parsed.value !== 'granted' && parsed.value !== 'denied')) return null;
      var expires = new Date(parsed.date);
      if (isNaN(expires.getTime())) return null;
      expires.setMonth(expires.getMonth() + VALID_MONTHS);
      return expires.getTime() > Date.now() ? parsed.value : null;
    } catch (error) {
      return null;
    }
  }

  function storeChoice(value) {
    memoryChoice = value;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ value: value, date: new Date().toISOString() }));
    } catch (error) {}
  }

  function loadAnalytics() {
    disabled = false;
    window['ga-disable-' + MEASUREMENT_ID] = false;
    if (loaded) {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 31536000 });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
    document.head.appendChild(script);
  }

  function disableAnalytics() {
    if (loaded) {
      disabled = true;
      window['ga-disable-' + MEASUREMENT_ID] = true;
      window.gtag('consent', 'update', { analytics_storage: 'denied' });
    }
    document.cookie.split(';').forEach(function (part) {
      var name = part.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      document.cookie = name + '=; Max-Age=0; path=/; domain=.consusoft.com.br';
      document.cookie = name + '=; Max-Age=0; path=/';
    });
  }

  var saved = readChoice();
  if (saved === 'granted') loadAnalytics();
  if (!saved) root.setAttribute('data-consent', 'primeira');

  document.addEventListener('contato:enviado', function () {
    if (loaded && !disabled) window.gtag('event', 'generate_lead');
  });

  function init() {
    document.querySelectorAll('[data-analytics]').forEach(function (part) { part.hidden = false; });

    var card = document.getElementById('consent');
    var open = document.getElementById('abrir-cookies');
    var main = document.getElementById('conteudo');
    if (!card || !open) return;
    var choices = card.querySelectorAll('[data-escolha]');

    function leave(reopened) {
      var hadFocus = card.contains(document.activeElement);
      root.removeAttribute('data-consent');
      if (reopened) {
        open.focus({ preventScroll: true });
      } else if (hadFocus && main) {
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
      }
    }

    choices.forEach(function (button) {
      button.addEventListener('click', function () {
        var value = button.getAttribute('data-escolha');
        var reopened = root.getAttribute('data-consent') === 'reaberto';
        storeChoice(value);
        if (value === 'granted') loadAnalytics();
        else disableAnalytics();
        leave(reopened);
      });
    });

    open.addEventListener('click', function () {
      var current = readChoice();
      choices.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-escolha') === current));
      });
      root.setAttribute('data-consent', 'reaberto');
      card.focus({ preventScroll: true });
    });

    card.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && root.getAttribute('data-consent') === 'reaberto') leave(true);
    });

    function reserve() {
      root.style.setProperty('--consent-reserva', card.offsetHeight + 32 + 'px');
    }
    if (typeof ResizeObserver === 'function') new ResizeObserver(reserve).observe(card);
    reserve();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

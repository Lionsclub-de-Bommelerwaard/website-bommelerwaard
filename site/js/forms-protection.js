// Voegt de extra velden toe die de e-mail-API bij elk formulier verwacht.
// Hoe de API ze gebruikt, staat in de README van NodorumSolutio/web-forms-email-api.
// In de browser: window.LBFormProtection; in Node via require() (zie tests/).
(function (root) {
  'use strict';

  var HONEYPOT_FIELD = 'hp_website';
  var ELAPSED_FIELD = 'form_elapsed_ms';
  var RECAPTCHA_FIELD = 'recaptcha_token';
  var recaptchaReady = null;

  function loadRecaptcha(siteKey) {
    if (!recaptchaReady) {
      recaptchaReady = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = 'https://www.google.com/recaptcha/api.js?render=' + encodeURIComponent(siteKey);
        script.async = true;
        script.onload = function () {
          root.grecaptcha.ready(function () { resolve(root.grecaptcha); });
        };
        script.onerror = function () {
          recaptchaReady = null;
          reject(new Error('reCAPTCHA kon niet worden geladen'));
        };
        document.head.appendChild(script);
      });
    }
    return recaptchaReady;
  }

  // Begint meteen met laden, zodat het token er bij het versturen snel is.
  function init(siteKey) {
    if (siteKey) loadRecaptcha(siteKey).catch(function () {});
  }

  // Geeft een kopie van de gegevens met de extra velden.
  // Mislukt als er een sitesleutel is, maar reCAPTCHA niet kan laden.
  function add(data, options) {
    var action = options && options.action;
    var siteKey = options && options.siteKey;
    var result = Object.assign({}, data);
    result[ELAPSED_FIELD] = String(Math.round(performance.now()));   // sinds het laden van de pagina
    if (!(HONEYPOT_FIELD in result)) result[HONEYPOT_FIELD] = '';
    if (!siteKey) return Promise.resolve(result);
    return loadRecaptcha(siteKey)
      .then(function (grecaptcha) { return grecaptcha.execute(siteKey, { action: action }); })
      .then(function (token) { result[RECAPTCHA_FIELD] = token; return result; });
  }

  var api = { init: init, add: add };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LBFormProtection = api;
})(typeof window !== 'undefined' ? window : globalThis);

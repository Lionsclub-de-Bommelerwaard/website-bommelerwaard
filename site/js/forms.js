/*
 * forms.js — verstuurt de formulieren als JSON naar de e-mail-API (zie forms-config.js).
 *
 * De runtime roept DC.onSubmit aan nadat de browser de verplichte velden heeft gecontroleerd.
 * Pas als de API het bericht heeft geaccepteerd, toont done() de bedankmelding van de pagina.
 * Lukt het niet, dan blijft het formulier ingevuld staan met een melding in [data-form-note].
 */
(function () {
  'use strict';
  var cfg = window.LIONS_FORMS || {};
  var email = cfg.fallbackEmail || 'contact@lionsbommelerwaard.nl';
  var TEKST = {
    bezig: 'Bezig met versturen…',
    limiet: 'Het maximale aantal berichten voor nu is bereikt. Probeer het later opnieuw of mail naar ' + email + '.',
    fout: 'Het versturen is niet gelukt. Probeer het later opnieuw of mail naar ' + email + '.',
    uit: 'Online versturen kan op dit moment niet. Mail naar ' + email + '.'
  };

  if (cfg.formsUrl && window.LBFormProtection && document.querySelector('form[data-form]')) {
    window.LBFormProtection.init(cfg.recaptchaSiteKey);
  }

  function toonMelding(form, tekst, isFout) {
    var note = form.querySelector('[data-form-note]');
    if (!note) return;
    note.textContent = '';
    if (!tekst) return;
    var span = document.createElement('span');
    if (isFout) span.className = 'lb-form-fout';
    span.textContent = tekst;
    note.appendChild(span);
  }

  function zetBezig(form, bezig) {
    var btn = form.querySelector('[type="submit"]');
    if (!btn) return;
    btn.disabled = bezig;
    if (bezig) btn.setAttribute('aria-busy', 'true'); else btn.removeAttribute('aria-busy');
  }

  window.DC = window.DC || {};
  window.DC.onSubmit = function (form, component, done) {
    if (form.lbBezig) return;
    if (!cfg.formsUrl) {
      console.warn('[forms] Geen formsUrl in forms-config.js; formulier niet verstuurd.');
      toonMelding(form, TEKST.uit, true);
      return;
    }

    var naam = form.getAttribute('data-form');
    var data = Object.fromEntries(new FormData(form));
    form.lbBezig = true;
    zetBezig(form, true);
    toonMelding(form, TEKST.bezig, false);

    window.LBFormProtection.add(data, { action: naam, siteKey: cfg.recaptchaSiteKey })
      .then(function (compleet) {
        return fetch(cfg.formsUrl + '/' + naam, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(compleet)
        });
      })
      .then(function (response) {
        if (response.ok) return;
        var error = new Error('HTTP ' + response.status);
        error.status = response.status;
        throw error;
      })
      .then(function () {
        toonMelding(form, '', false);
        done();
      })
      .catch(function (error) {
        console.error('[forms]', error);
        toonMelding(form, error.status === 429 ? TEKST.limiet : TEKST.fout, true);
      })
      .then(function () {
        form.lbBezig = false;
        zetBezig(form, false);
      });
  };
})();

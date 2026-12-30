// Controleert of de formulieren, de e-mailsjablonen en de regels van de e-mail-API bij elkaar passen.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const paginas = {
  lionscontact: 'contact',
  lionsstatiegeld: 'statiegeldactie',
  lionsvaartocht: 'varen-met-ouderen',
  lionskoekeloeretoere: 'koekeloeretoere',
  lionssponsoring: 'koekeloeretoere/sponsoring'
};
const SERVER = ['time', 'site_origin', 'client_ip'];
const NIET_IN_MAIL = ['hp_website', 'consent'];

const lees = (...delen) => fs.readFileSync(path.join(root, ...delen), 'utf8');
const velden = (html) => [...html.matchAll(/<(?:input|select|textarea)\b[^>]*?\sname="([^"]*)"/g)].map((m) => m[1]);
const plekken = (tekst) => [...new Set([...tekst.matchAll(/\{\{[#/]?\s*(\w+)\s*\}\}/g)].map((m) => m[1]))];

for (const [naam, pagina] of Object.entries(paginas)) {
  test.describe(`formulier ${naam}`, () => {
    const html = lees('site', pagina, 'index.html');
    const formulieren = html.match(/<form [\s\S]*?<\/form>/g);
    const template = formulieren[1];   // [0] = vooraf gerenderd, [1] = dc-tpl

    test('naam is geldig voor de API en als reCAPTCHA-actie', () => {
      assert.match(naam, /^[a-z0-9]{1,64}$/);
      assert.equal(formulieren.length, 2);
      formulieren.forEach((f) => assert.ok(f.startsWith(`<form data-form="${naam}"`)));
    });

    test('velden hebben geldige namen, met honeypot en meldingsveld', () => {
      formulieren.forEach((f) => {
        velden(f).forEach((v) => assert.match(v, /^[A-Za-z0-9_]{1,64}$/));
        assert.ok(velden(f).includes('reply_to'));
        assert.match(f, /aria-hidden="true" style="position:absolute;left:-10000px[^>]*><label>Website<input type="text" name="hp_website" tabindex="-1" autocomplete="off">/);
        assert.match(f, /data-form-note data-dc-keep/);
      });
      assert.ok(new Set(velden(template)).size <= 45);   // de API staat 50 velden toe
    });

    test('elk veld staat in de mail aan de club, en elke plek in een mail bestaat', () => {
      const mail = lees('email-templates', `${naam}.json`);
      const bevestiging = lees('email-templates', `${naam}.confirmation.json`);
      JSON.parse(mail);
      JSON.parse(bevestiging);
      const bekend = [...velden(template), ...SERVER];
      velden(template).filter((v) => !NIET_IN_MAIL.includes(v))
        .forEach((v) => assert.ok(plekken(mail).includes(v), `${v} ontbreekt in de mail`));
      [mail, bevestiging].forEach((t) => plekken(t).forEach((v) => assert.ok(bekend.includes(v), `onbekend veld ${v}`)));
      ['client_ip', 'site_origin'].forEach((v) => assert.ok(!plekken(bevestiging).includes(v)));
    });
  });
}

test.describe('forms-protection', () => {
  const bescherming = require('../site/js/forms-protection.js');

  test('voegt invultijd en lege honeypot toe', async () => {
    const data = await bescherming.add({ reply_to: 'jan@example.com' }, { action: 'lionscontact', siteKey: '' });
    assert.equal(data.hp_website, '');
    assert.match(data.form_elapsed_ms, /^\d+$/);
    assert.ok(!('recaptcha_token' in data));
  });

  test('laat een ingevulde honeypot staan, zodat de API het bericht kan weggooien', async () => {
    const data = await bescherming.add({ hp_website: 'https://spam.example' });
    assert.equal(data.hp_website, 'https://spam.example');
  });
});

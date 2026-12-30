# E-mailsjablonen voor de formulieren

Deze bestanden horen in `email-server/Templates/` van de e-mail-API
([NodorumSolutio/web-forms-email-api](https://github.com/NodorumSolutio/web-forms-email-api)).
Ze staan hier, buiten `site/`, zodat ze samen met de formulieren wijzigen en getest worden (`npm test`).
Ze worden niet met de website meegepubliceerd.

| Formulier (`data-form`) | Pagina |
|---|---|
| `lionscontact` | `/contact/` |
| `lionsstatiegeld` | `/statiegeldactie/` |
| `lionsvaartocht` | `/varen-met-ouderen/` |
| `lionskoekeloeretoere` | `/koekeloeretoere/` |
| `lionssponsoring` | `/koekeloeretoere/sponsoring/` |

`{formulier}.json` is de mail aan de club, `{formulier}.confirmation.json` de bevestiging aan de inzender.
Afzender en ontvanger zijn `info@lionsbommelerwaard.nl`; die mailbox moet dus via SMTP kunnen versturen.

De namen hebben geen koppelteken: ze zijn ook de actie van reCAPTCHA v3, en die staat geen koppeltekens toe.

## Aansluiten
1. Kopieer de json-bestanden naar `email-server/Templates/`.
2. Voeg de domeinen van de website toe aan `ALLOWED_ORIGINS`, ook `lionsbommelerwaard.nl` zelf.
3. Voeg de mailserver van `lionsbommelerwaard.nl` toe als `SMTP_DOMAINS`. Het wachtwoord hoort in de GitHub-secrets van de API.
4. Zet `RECAPTCHA_SECRET` van de sleutel die ook in de website staat.
5. Vul `formsUrl` en `recaptchaSiteKey` in `site/js/forms-config.js` in.

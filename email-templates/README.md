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
De API is hierop voorbereid in de branch `lions-forms`. Bij een wijziging in deze map moeten de json-bestanden ook daar worden bijgewerkt.

1. Zet in de API-repo de GitHub-secrets `RECAPTCHA_SECRET_LIONS` en `SMTP_DOMAINS__3__HOST`, `PORT`, `USER` en `PASSWORD`.
2. Zet `SMTP_DOMAINS__3__HOSTNAME` op `lionsbommelerwaard.nl`, pas vlak voor het mergen: zonder de branch start de API met die waarde niet.
3. Merge `lions-forms` naar `main`; dat deployt de API meteen.
4. Test de API en merge daarna pas de website.

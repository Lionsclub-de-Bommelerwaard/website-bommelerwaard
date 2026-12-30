/*
 * Instellingen voor de formulieren.
 * formsUrl: adres van de e-mail-API (NodorumSolutio/web-forms-email-api), zonder schuine streep aan het eind.
 *   Een formulier gaat naar `${formsUrl}/{formulier}`; de naam staat in data-form op het <form>-element.
 *   Gebruik https: een pagina op https mag geen http-adres aanroepen.
 *   Leeg = er wordt niets verstuurd en de bezoeker krijgt het verzoek om te mailen.
 * recaptchaSiteKey: openbare sitesleutel van reCAPTCHA v3 (https://www.google.com/recaptcha/admin).
 *   Leeg = geen reCAPTCHA. De geheime sleutel hoort alleen bij de API (RECAPTCHA_SECRET), nooit hier.
 */
window.LIONS_FORMS = {
  formsUrl: 'https://nodorumsolutio.com/api/email-server/api/forms',
  recaptchaSiteKey: '6LeKy1QuAAAAAN54TN-I8B9D-5AALbfR_jHl4Bqj',
  fallbackEmail: 'contact@lionsbommelerwaard.nl'
};

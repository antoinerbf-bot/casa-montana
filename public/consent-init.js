// Initialisation du consentement avant tout script de mesure d'audience.
// La mesure reste désactivée tant que l'identifiant GA4 n'est pas configuré et que l'utilisateur n'a pas accepté.
window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
}
window.gtag = gtag;
try {
  var stored = window.localStorage.getItem('cm_consent_v1');
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: stored === 'granted' ? 'granted' : 'denied',
  });
} catch (e) {
  gtag('consent', 'default', { analytics_storage: 'denied' });
}

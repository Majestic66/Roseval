// The editable mockup is outside the enquiry form. No network request is
// necessary to personalise it. Only the reviewed form can send a message.
export const preview = `
<dialog id="apercu" aria-labelledby="apercu-title">
  <div class="ap-bar">
    <p class="kicker" id="apercu-title" tabindex="-1" autofocus>Roseval Design <span>·</span> Maquette</p>
    <button type="button" class="ap-close" aria-label="Fermer l’aperçu" data-close-dialog>×</button>
  </div>
  <div class="ap-wait" role="status">Préparation de votre atelier… <a class="text-link" href="/contact">Écrire à Antonny</a></div>
  <div class="ap-selector" hidden>
    <button type="button" class="text-link" data-cancel>← Retour à la maquette</button>
    <h2>Quel est <em>votre métier ?</em></h2>
    <div class="ap-query">
      <input id="ap-search" type="search" placeholder="Ex. coiffure, plomberie, hôtel…" maxlength="48" autocomplete="off" aria-label="Rechercher un métier">
      <select id="ap-group" aria-label="Filtrer par secteur"></select>
    </div>
    <p class="ap-count" role="status"></p>
    <div class="ap-jobs"></div>
    <button type="button" class="text-link" data-custom></button>
  </div>
  <div class="ap-grid" hidden>
    <div class="ap-create">
      <h2>Et si c’était <em>votre site ?</em></h2>
      <button id="ap-sector" type="button"><span></span><small></small></button>
      <div class="ap-fields">
        <label>Enseigne<input id="ap-brand" type="text" maxlength="48" autocomplete="organization" placeholder="Votre nom"></label>
        <label>Ville ou région<input id="ap-city" type="text" maxlength="48" autocomplete="off" placeholder="Ex. Montréal"></label>
      </div>
      <div class="ap-styles" role="group" aria-label="Style de votre site"></div>
      <div class="ap-palette" role="group" aria-label="Couleur d’accent"><span>Couleur</span></div>
      <details class="ap-more">
        <summary>Mon accroche et ma photo</summary>
        <label>Accroche<input id="ap-line" maxlength="66" autocomplete="off"></label>
        <label class="ap-file">Photo de couverture<input type="file" id="ap-file" accept="image/jpeg,image/png,image/webp"></label>
        <small role="status" id="ap-info">La photo reste sur cet appareil.</small>
        <button type="button" class="text-link" data-reset-photo hidden>Retirer ma photo</button>
      </details>
    </div>
    <div class="ap-result">
      <div class="ap-browser">
        <div class="ap-top"><i></i><i></i><i></i><span>Simulation interactive</span></div>
        <div class="ap-screen">
          <div class="ap-pic"></div>
          <div class="ap-demo-nav">
            <button type="button" class="ap-logo" aria-label="Accueil de la maquette"><b aria-hidden="true"></b><span dir="auto"></span></button>
            <button type="button" class="ap-menu"></button>
          </div>
          <div class="ap-hero">
            <p class="ap-place"></p>
            <p class="ap-title"></p>
            <button type="button" class="ap-try"></button>
          </div>
          <div class="ap-demo" hidden></div>
        </div>
      </div>
      <p class="ap-tip">Essayez les boutons comme si vous étiez client.</p>
    </div>
    <div class="ap-next">
      <button type="button" class="button" data-prepare>En parler à Antonny <span aria-hidden="true">→</span></button>
      <small>Message modifiable · Devis gratuit</small>
    </div>
    <div class="ap-compose" hidden>
      <button type="button" class="text-link" data-edit>← Modifier l’aperçu</button>
      <h2 tabindex="-1"><span>Un mot à <em>Antonny.</em></span><span hidden>Merci !</span></h2>
      <form id="contact-form" method="POST" action="https://formspree.io/f/xjgerygq">
        <input type="hidden" name="projectType">
        <input type="text" class="honeypot" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label>Votre message<textarea name="message" rows="4" required minlength="10" maxlength="6000"></textarea></label>
        <label>Votre e-mail pour ma réponse<input type="email" name="email" required autocomplete="email" maxlength="254" placeholder="vous@entreprise.com"></label>
        <p class="form-privacy">Vos informations servent à répondre à votre demande. <a href="/politique-confidentialite" target="_blank" rel="noopener">Confidentialité</a></p>
        <button type="submit" class="button">Envoyer ma demande <span aria-hidden="true">↗</span></button>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>
    </div>
  </div>
</dialog>`;

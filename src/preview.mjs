// The editable mockup is outside the enquiry form. No network request is
// necessary to personalise it. Only the reviewed form can send a message.
export const preview = `
<dialog id="apercu" aria-labelledby="apercu-title">
  <div class="ap-bar">
    <p class="kicker">Roseval Design <span>·</span> Aperçu</p>
    <button type="button" class="ap-close" aria-label="Fermer l’aperçu" data-close-dialog>×</button>
  </div>
  <div class="ap-grid">
    <div class="ap-create">
      <h2 id="apercu-title" tabindex="-1" autofocus>Et si c’était <em>votre site ?</em></h2>
      <div class="ap-fields">
        <label>Votre activité<select id="ap-sector"></select></label>
        <label>Votre enseigne <small>(facultatif)</small>
          <input id="ap-brand" type="text" maxlength="60" autocomplete="organization" placeholder="Votre enseigne">
        </label>
      </div>
    </div>
    <div class="ap-result">
      <div class="ap-browser">
        <div class="ap-top"><i></i><i></i><i></i><span>Exemple de page d’accueil</span></div>
        <div class="ap-screen">
          <div class="ap-pic"></div>
          <div class="ap-logo"><b aria-hidden="true"></b><span dir="auto"></span></div>
          <div class="ap-headline"><small></small><p></p></div>
          <button type="button" class="ap-try" aria-controls="ap-example" aria-expanded="false"><span></span> <b aria-hidden="true">↗</b></button>
        </div>
      </div>
      <div id="ap-example" aria-live="polite">
        <p class="ap-tip">Testez ce bouton pour voir un exemple de message client.</p>
        <div class="ap-note" hidden><strong>Exemple de message client</strong><p></p></div>
      </div>
    </div>
    <div class="ap-next">
      <p class="ap-advice"></p>
      <button type="button" class="button" data-prepare>En parler à Antonny <span aria-hidden="true">→</span></button>
      <small>Devis gratuit · Sans engagement</small>
    </div>
    <div class="ap-compose" hidden>
      <button type="button" class="text-link" data-edit>← Modifier l’aperçu</button>
      <h2 tabindex="-1"><span>Un mot à <em>Antonny.</em></span><span hidden>Merci !</span></h2>
      <form id="contact-form" method="POST" action="https://formspree.io/f/xjgerygq">
        <input type="hidden" name="projectType">
        <input type="text" class="honeypot" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label>Votre message<textarea name="message" rows="4" required minlength="10" maxlength="6000"></textarea></label>
        <label>Votre e-mail pour ma réponse<input type="email" name="email" required autocomplete="email" maxlength="254" placeholder="vous@entreprise.fr"></label>
        <p class="form-privacy">Vos informations servent à répondre à votre demande. <a href="/politique-confidentialite" target="_blank" rel="noopener">Confidentialité</a></p>
        <button type="submit" class="button">Envoyer ma demande <span aria-hidden="true">↗</span></button>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>
    </div>
  </div>
</dialog>`;

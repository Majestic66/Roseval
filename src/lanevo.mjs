const views = [
  ['overview', 'Accueil', 'Vue d’ensemble des pistes et des prochaines arrivées'],
  ['reservations', 'Réservations', 'Réservation du groupe Horizon pour cinq joueurs à 19 h 30'],
  ['console', 'Pistes', 'Console des pistes avec les parties en cours et les pistes disponibles'],
  ['public', 'Scores', 'Feuille de score des cinq joueurs sur la piste 12 après le strike de Lina'],
  ['direction', 'Direction', 'Tableau de bord avec le taux d’occupation et les résultats des parties']
];

export const lanevo = `<section id="logiciel" aria-labelledby="lanevo-title">
  <div class="wrap">
    <div class="lv-intro">
      <div>
        <p class="kicker">Logiciel métier <span>·</span> Bowling</p>
        <h2 id="lanevo-title">Lanevo<em>.</em></h2>
        <p class="lv-lead">Qui arrive ce soir ? Quelle piste se libère ? J’ai conçu Lanevo pour que l’équipe d’accueil puisse suivre les réservations, les pistes et les scores au même endroit.</p>
        <a class="button" href="/contact?besoin=Logiciel%20m%C3%A9tier">Demander une démo <span aria-hidden="true">↗</span></a>
        <a class="text-link" href="/showroom#lanevo">Tester une partie →</a>
        <a class="text-link" href="/outils/lanevo">Découvrir les fonctions de Lanevo</a>
      </div>
      <div class="lv-film">
        <noscript><style>.lv-film video{background:center/cover url(/lanevo/affiche.webp)}</style></noscript>
        <video playsinline controls width="1280" height="720" loading="lazy" preload="none" data-poster="/lanevo/affiche.webp" src="/lanevo/lanevo.mp4" aria-label="Lanevo en 32 secondes" aria-describedby="lv-story">
          <a href="/lanevo/lanevo.mp4">Voir la vidéo de Lanevo</a>
        </video>
        <button type="button" hidden aria-label="Lire la démo 0:32 · Lanevo">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4Q6 2 8 3L21 11Q23 12 21 13L8 21Q6 22 6 20Z"/></svg> Lire la démo <span>0:32</span>
        </button>
        <p class="sr-only" id="lv-story">À 19 h 30, l’équipe accueille les cinq joueurs du groupe Horizon et ouvre la piste 12. Lina fait un strike. Un X s’affiche sur sa feuille de score, puis c’est au tour de Tom. La direction voit que 8 pistes sont occupées, 17 libres et une en maintenance. La vidéo contient de la musique et des bruitages, sans paroles.</p>
      </div>
    </div>
    <div class="lv-head"><h3>Dans le logiciel</h3><span>Données de démonstration</span></div>
    <div class="lv-views">
      ${views.map(([file,title,description]) => `<a href="/lanevo/${file}.webp" aria-label="Agrandir la capture — ${title}">
        <div><img loading="lazy" decoding="async" width="1584" height="960" src="/lanevo/${file}.webp" alt="${description}"></div>
        <span>${title}</span>
      </a>`).join('')}
    </div>
  </div>
  <dialog aria-labelledby="lv-view">
    <div class="lv-bar"><span id="lv-view" aria-live="polite"></span>
      <button type="button" data-zoom aria-label="Agrandir" aria-pressed="false">+</button>
      <button type="button" data-prev aria-label="Capture précédente">←</button>
      <button type="button" data-next aria-label="Capture suivante">→</button>
      <button type="button" data-close aria-label="Fermer la galerie">×</button>
    </div>
    <div class="lv-detail"><img alt="" width="1584" height="960"></div>
  </dialog>
</section>`;

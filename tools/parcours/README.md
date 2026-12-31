# Roseval · Suivi des maquettes et du configurateur

Base de travail du 31 décembre 2026, commit 4926f02af15e583837a19255d07f43fd4d7fb5c3. Le catalogue introduit par a8d4de2e contient 300 métiers, 25 familles, 15 simulations et une entrée générique. L’accueil propose quatre styles. Le configurateur propose son propre choix de styles. Seul « Épuré » est commun aux deux listes.

Auparavant, la première saisie et la confirmation de devis étaient mesurées globalement. Elles ne suffisent pas à retrouver les étapes ni le métier. Aucun historique segmenté n'est intégré à cet outil.

## Vérification locale

Depuis la racine du dépôt, avec Node 22 ou plus récent, sans identifiant ni accès à GA4.

```sh
node scripts/check-kits.mjs
node scripts/check-quote.mjs
node tools/parcours/build.mjs
node tools/parcours/check.mjs
```

La commande de génération produit Roseval-Conversions.html à la racine. L’ouvrir dans un navigateur local avec JavaScript activé. Garder les exports privés hors du dépôt et de public/. Le fichier HTML n’embarque que les libellés, les règles de calcul et l’interface. Tout est traité en mémoire.

Le test Node exécute les scripts avec un DOM simulé, le vrai catalogue et des réponses HTTP simulées. Les exemples chiffrés des tests restent séparés du tableau.

### Tests en navigateur

Les tests complémentaires utilisent Playwright, avec Chromium, Firefox ou WebKit installés localement. Les variables CHROMIUM, FIREFOX et WEBKIT permettent de préciser leurs exécutables. Exemples sous un shell compatible POSIX, après génération du tableau.

```sh
BROWSER=chromium node tools/parcours/test.mjs
BROWSER=firefox node tools/parcours/test.mjs
BROWSER=chromium MOBILE=1 node tools/parcours/test.mjs
BROWSER=webkit MOBILE=1 node tools/parcours/test.mjs
BROWSER=chromium node tools/parcours/test-retrait.mjs
BROWSER=firefox node tools/parcours/test-retrait.mjs
BROWSER=webkit MOBILE=1 node tools/parcours/test-retrait.mjs
BROWSER=chromium node tools/parcours/test-dashboard.mjs
```

Le test du parcours utilise les modèles du site, le formulaire, les styles et les scripts de mesure. Il isole la maquette et le configurateur des médias et animations sans rapport avec le suivi. Un navigateur en 1 440 × 900 simule la souris, un profil en 390 × 844 simule les gestes tactiles. Les boutons de consentement sont actionnés dans le navigateur. Les essais de catalogue utilisent des clics programmatiques, un par entrée. Le test du tableau ouvre le HTML autonome et vérifie aussi le contenu du CSV exporté.

Le nom de domaine habituel est simulé pour tester les protections du site. Toutes les requêtes des pages de test sont interceptées avant la navigation. Les scripts tiers sont neutralisés et les réponses du formulaire sont simulées. Les contrôles portent sur les appels produits par le site et les événements placés en attente. Ils ne mesurent ni la réception dans les comptes publicitaires et statistiques, ni le comportement d’un appareil physique.

Le scénario de retrait retarde le chargement du pixel et alterne les accords depuis un autre onglet. Après un dernier refus, aucune mesure ni autorisation périmée ne doit rester en attente. Une réactivation volontaire ne doit pas rejouer le devis précédent. Le contrôle correspondant est aussi inclus dans `scripts/check-kits.mjs`.

## Données attendues

Aucune modification de compte n’est incluse. Avant une éventuelle mise en service, prévoir trois dimensions GA4 de portée événement avec le même nom et le même paramètre.

| Paramètre | Valeurs |
| --- | --- |
| rv_path | preview pour la maquette ou plan pour le configurateur |
| rv_job | Clé du catalogue, autre-activite pour un texte libre, non-precise pour le choix initial, secteur-* pour un secteur générique |
| rv_style | maison, pure, cinema, pulse, immersif, colore, institutionnel ou indefini |

La compilation injecte les clés publiques depuis metiers.js dans dist/measurement.js. Le fichier source servi sans compilation ne reconnaît pas les clés des métiers. Les événements supplémentaires nécessitent une page de production de premier niveau et un accord statistique en cours. Aucun stockage du parcours ni identifiant supplémentaire. Le refus et le retrait ne déclenchent aucun rattrapage.

| Événement | Action |
| --- | --- |
| rv_open, rv_picker, rv_close | Ouverture, consultation du sélecteur, fermeture. Une fermeture peut suivre une réussite. |
| rv_engage | Première interaction ou arrivée directe sur un métier identifié, par combinaison dans la page |
| rv_job, rv_style, rv_color | Métier ciblé, style ou couleur modifiés |
| rv_demo, rv_recap | Simulation commencée et récapitulatif valide, sans envoi |
| rv_project, rv_options, rv_styles, rv_preview, rv_back | Projet modifié, options affichées, étape style, lien vers la maquette et retour dans le configurateur |
| rv_prepare, rv_edit, rv_form | Message préparé, retour à la maquette et première saisie dans le formulaire |
| rv_submit, rv_error | Tentative après validation et absence de confirmation, y compris si le réseau échoue |
| quote_success | Événement existant enrichi après réponse acceptée. Ne pas additionner avec lead_created. |

Le contexte est figé au départ de la requête. Toute autre demande de contact conserve son suivi général. Les paramètres du parcours ne transitent pas par le pixel. Son consentement indépendant, ses événements page_viewed et lead_created et les paramètres existants sont conservés. Le formulaire ne reçoit aucun champ supplémentaire.

## Lecture du tableau

Importer un seul CSV ou TSV agrégé sur une période, sans sous-totaux ni lignes répétées. Dans une exploration à plat, inclure le nom de l’événement, les trois dimensions ci-dessus, le pays et la région si disponibles, et le nombre d’événements. Conserver les événements rv_* et quote_success. Vérifier les limites d’export, la période et les éventuels seuils de confidentialité. En-tête conseillé en cas de renommage des colonnes.

```csv
eventName,rv_path,rv_job,rv_style,country,region,eventCount
```

Le nom de l’événement, rv_path et le nombre d’événements sont indispensables. Les colonnes de métier, style et géographie peuvent manquer. Pour le Québec il faut à la fois le Canada et une région Québec ou QC. La géographie de l’export n’indique ni la langue, ni la résidence, ni le ciblage de l’annonce. Aucun rapprochement avec la ville ou le texte saisi.

Le taux correspond aux devis confirmés attribués divisés par les configurations engagées dans la sélection. Les étapes sont dédoublonnées par combinaison parcours, métier et style jusqu’à confirmation ou rechargement, sauf ouvertures, sélecteur, fermetures, tentatives et erreurs. Un même visiteur peut essayer plusieurs configurations. La simulation et certaines étapes sont facultatives. Les deux pages sont indépendantes.

Une valeur absente reste indisponible. Un zéro explicite est conservé. Sans dénominateur positif, sans numérateur ou si les confirmations dépassent les configurations, le taux est masqué. Une période qui coupe une visite ou un export incomplet peut fausser les comparaisons. Ne pas interpréter le taux comme une probabilité individuelle ni comme une conversion publicitaire.

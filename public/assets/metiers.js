// One entry per activity. Fields are label, photography, headline,
// three real choices in the demo, optional flow override and search terms.
// Group fields are title, default flow, art direction, sample name, related case.
const source=`
#Tables et cafés|table|maison|Maison Alba|restaurant
Restaurant|dish|À table, le temps s’arrête.|En salle,Terrasse,Salon privé||resto cuisine chef gastronomique
Bistrot|table|Le goût du quartier.|Comptoir,Salle,Terrasse
Brasserie|red|On se retrouve ici.|Déjeuner,Après le travail,Dîner
Pizzeria|pizza|Du feu. De la pâte. Du goût.|Margherita,Truffe douce,Quatre fromages|pickup
Bar à sushis|sushi|La mer en une bouchée.|Maki,Omakase,Chirashi|pickup|japonais
Café de spécialité|coffee|D’abord, un café.|Espresso,Filtre,Latte|pickup|brûlerie coffee shop
Salon de thé|cake2|La douceur de quatre heures.|Goûter,Thé et pâtisserie,Brunch
Bar à vins|cave|Les histoires du terroir.|Dégustation,Accords,Planche à partager
Microbrasserie|beer|Du grain au verre.|Visite,Atelier brassage,Dégustation
Bar à cocktails|red|La nuit commence ici.|Au bar,Entre amis,Espace réservé
Crêperie|table|Le sarrasin à l’honneur.|En salle,Côté jardin,Sous la verrière
Restaurant végétal|salad|Le végétal a du relief.|Déjeuner,Brunch,Dîner
Restaurant de poissons|fish|La pêche du jour.|En salle,Bord de l’eau,Table du chef
Restaurant de grillades|steak|La braise en cuisine.|En salle,Terrasse,Table haute
Cuisine du monde|meat|Les épices en voyage.|Découverte,À partager,Menu dégustation
#À emporter et traiteurs|pickup|pulse|Comptoir Sud|restaurant
Food truck|burger|Suivez la bonne odeur.|Burger maison,Végé croustillant,Galette du jour||cantine mobile camion
Restauration rapide|fried|Croustillant à souhait.|Solo,Duo,À partager||fast food poulet
Sandwicherie|sandwich|La pause bien garnie.|Grillé,Club,Végétal
Bar à salades|veggies|Composez votre bol.|Croquant,Épicé,Protéiné
Glacier|ice|Une saison en cornet.|Vanille,Fraise,Chocolat
Traiteur|bridal|La fête à votre table.|Cocktail,Buffet,Repas assis|event
Chef à domicile|dish|Votre cuisine, ma table.|En famille,Entre amis,Dîner privé|event|cuisinier
Service de livraison de repas|salad|La semaine est servie.|Déjeuner,Menu du soir,Panier famille
#Métiers de bouche|pickup|maison|Maison Miette|commerce
Boulangerie|bread|Le matin, tout juste doré.|Pain au levain,Brioche,Baguette||boulanger viennoiserie
Pâtisserie|cake|Un gâteau à votre image.|Entremets,Tarte,Gâteau de fête||pâtissier
Chocolaterie|choco|La force du cacao.|Tablettes,Pralinés,Coffrets|shop
Confiserie|cake2|Les souvenirs sucrés.|Guimauve,Caramel,Assortiment|shop
Fromagerie|cheese|Vive les beaux plateaux.|Découverte,Apéritif,Fin de repas
Boucherie|steak|Le choix du boucher.|À griller,À mijoter,À rôtir
Poissonnerie|fish|De la criée à l’assiette.|Poisson entier,Filets,Plateau
Épicerie fine|store|Des trouvailles à partager.|Huile d’olive,Coffret apéro,Panier gourmand|shop
Primeur|food|Au rythme des récoltes.|Panier fruité,Légumes du jour,Panier mixte
Caviste|wine|La bouteille du moment.|Blanc,Rouge,Sans alcool
Torréfacteur|coffee|Fraîchement torréfié.|Grains,Mouture filtre,Mouture fine|shop
#Coiffure et beauté|book|maison|Atelier Nacre|commerce
Salon de coiffure|hair|Votre coupe, votre allure.|Coupe,Coloration,Balayage||coiffeur coiffeuse cheveux
Barbier|barber|La précision du geste.|Taille de barbe,Coupe fondue,Rasage||barber homme
Coiffure à domicile|groom|Le salon vient à vous.|Coupe,Coiffage,Événement
Coiffure de mariage|wedding|Un jour, votre coiffure.|Essai,Chignon,Mise en beauté
Institut de beauté|bottle|Un moment à soi.|Soin du visage,Épilation,Soin des mains||esthétique esthéticienne
Prothésiste ongulaire|nails|La couleur au bout des doigts.|Pose complète,Remplissage,Nail art||manucure ongles
Maquilleur|makeup|Votre lumière naturelle.|Maquillage de jour,Soirée,Mariée||maquilleuse
Studio du regard|makeup|Les yeux dans les yeux.|Cils,Sourcils,Retouche
Tatoueur|tattoo|Une histoire sous la peau.|Petit motif,Pièce sur mesure,Retouche||tatouage tattoo
Pierceur|jewel|Un détail bien choisi.|Premier bijou,Changement,Conseil||piercing
Spa et hammam|spa|Au creux du calme.|Hammam,Soin solo,Rituel duo||sauna
Massage bien-être|massage|Ralentir, enfin.|Relaxant,Tonique,Sur mesure||masseur
#Mode et boutiques|shop|pure|Maison Orée|commerce
Boutique de vêtements|clothes|Une allure à part.|Chemise,Veste,Pantalon||textile prêt-à-porter mode
Créateur de mode|fashion|L’étoffe des idées.|Collection,Capsule,Sur mesure
Friperie|clothes|La seconde vie du style.|Vintage,Denim,Accessoires
Couturier et retouches|clothes|À vos mesures.|Ourlet,Ajustement,Création|book|couturière tailleur
Robes de mariée|wedding|La robe d’un jour.|Premier essayage,Retouche,Accessoires|book
Bijouterie|jewel|L’éclat d’un instant.|Collier,Bracelet,Bague||joaillerie
Horlogerie|jewel|Prenez le temps.|Montre,Bracelet,Révision|book
Maroquinerie|fashion|Le compagnon du quotidien.|Sac,Portefeuille,Ceinture
Parfumerie|bottle|Une trace dans le sillage.|Boisé,Floral,Ambré
Cosmétiques|makeup|Votre rituel à composer.|Teint,Soin,Lèvres
Opticien|glasses|Le sens du détail.|Monture,Solaire,Ajustement|book|lunettes optique
Fleuriste|flowers|Des fleurs pour le dire.|Bouquet de saison,Composition,Plante||fleurs
Librairie|book|Un chapitre vous attend.|Roman,Essai,Jeunesse|pickup|livres
Disquaire|records|Retour au vinyle.|Rock,Soul,Électro
Boutique de jouets|kids|Le plaisir de jouer.|Construction,Création,Jeux en famille
Papeterie|design|Du papier pour vos idées.|Carnet,Carte,Affiche
Boutique en ligne|store|La sélection du moment.|Nouveautés,Essentiels,Coffret||ecommerce e-commerce magasin
#Décoration et savoir-faire|shop|maison|Atelier Ocre|commerce
Céramiste|ceramic|La terre prend forme.|Tasse,Vase,Service||poterie artisanat
Artisan graveur|jewel|Un mot, une pièce unique.|Pendentif,Plaque,Bracelet|engrave|personnalisation gravure cadeaux
Créateur de cadeaux|ceramic|Une attention à votre nom.|Tasse,Objet déco,Coffret|engrave
Impression textile|clothes|Vos mots sur du coton.|T-shirt,Sac en toile,Sweat|engrave|broderie
Savonnerie|bottle|Le parfum du matin.|Savon,Huile,Coffret
Créateur de mobilier|chair|La ligne et la matière.|Fauteuil,Table,Banc
Boutique de décoration|diy|Les objets qui restent.|Luminaire,Vase,Horloge
Galerie d’art|art|Une œuvre chez vous.|Peinture,Estampe,Sculpture|visit
Encadreur|art|Le bon cadre.|Photo,Toile,Affiche|project
Tapissier|chair|La vie reprend place.|Fauteuil,Canapé,Tête de lit|project
Ébéniste|wood|Le meuble d’une vie.|Bibliothèque,Bureau,Commode|project
Métallier d’art|steel|La lumière du métal.|Sculpture,Mobilier,Verrière|project
#Travaux et construction|area|pulse|Atelier Bâti|artisan
Entreprise de rénovation|salon|Transformez l’existant.|Appartement,Maison,Local||rénovateur travaux bâtiment construction
Maçon|work|Tout part des fondations.|Extension,Dalle,Mur||maçonnerie
Peintre en bâtiment|brush|Un nouveau ton.|Murs,Plafonds,Façade||peinture
Carreleur|bath|La beauté des lignes.|Sol,Crédence,Douche||carrelage
Plaquiste|work|Redessinez vos volumes.|Cloison,Plafond,Doublage
Plâtrier|arch|La matière et la lumière.|Enduit,Plafond,Ornement
Façadier|arch|Une façade qui respire.|Ravalement,Enduit,Isolation
Couvreur|villa|Un toit pour longtemps.|Réfection,Entretien,Étanchéité||toiture zingueur
Charpentier|wood|Une structure en bois.|Toiture,Ossature,Extension
Étancheur|work|Protéger chaque surface.|Toit plat,Terrasse,Balcon
Isolation thermique|villa|Dedans, le confort.|Combles,Murs,Plancher
Poseur de parquet|salon|Le bois sous vos pas.|Pose,Ponçage,Vitrification
Constructeur de maisons|villa|Votre idée prend forme.|Plain-pied,Étage,Sur plan
Entreprise de terrassement|work|Préparez le terrain.|Accès,Nivellement,Fondations
Démolition|work|Place à la suite.|Dépose,Curage,Démolition
Bureau d’études|arch|Du calcul au chantier.|Structure,Thermique,Faisabilité|project
#Installation et dépannage|repair|pulse|Proxi Habitat|artisan
Plombier|water|Une fuite ? On s’en occupe.|Fuite,Canalisation,Installation||plomberie débouchage
Électricien|power|Le courant passe.|Panne,Tableau,Prise||électricité
Serrurier|steel|Retrouvez votre accès.|Porte claquée,Clé perdue,Serrure||serrurerie
Chauffagiste|water|Le confort en toute saison.|Chaudière,Radiateur,Entretien||chauffage
Climatisation|salon|De l’air, même en été.|Pose,Entretien,Panne||clim frigoriste
Pompe à chaleur|villa|Changer d’énergie.|Étude,Entretien,Remplacement
Installateur solaire|solar|Du soleil sur vos toits.|Maison,Hangar,Parking|area|panneaux photovoltaïques
Domotique|tech|La maison à portée de main.|Éclairage,Volets,Alarme|project
Vidéosurveillance|security|Gardez un œil sur les lieux.|Maison,Commerce,Entrepôt|project|sécurité alarme
Vitrier|arch|Le verre en toute clarté.|Vitre cassée,Double vitrage,Miroir||vitrerie
Réparation électroménager|kitchen|Réparer pour faire durer.|Froid,Cuisson,Lavage
Ramoneur|villa|Au coin du feu.|Conduit,Poêle,Cheminée|book
#Maison et jardin|area|cinema|Ligne Verte|artisan
Menuisier|cuisine|Du bois, du caractère.|Cuisine,Dressing,Bibliothèque|project|artisan menuiserie
Cuisiniste|cuisine|La cuisine où l’on vit.|En L,Avec îlot,Linéaire||agencement
Architecture intérieure|salon|Une autre façon d’habiter.|Séjour,Cuisine,Suite||architecte d’intérieur designer intérieur
Décorateur|diy|Un lieu à votre image.|Conseil,Planche déco,Pièce complète||décoratrice
Salle de bains|bath|L’eau et la lumière.|Douche,Baignoire,Pièce complète
Paysagiste|garden|Plus de vie dehors.|Jardin,Massif,Terrasse||jardinier
Élagage|trees|Prendre soin des arbres.|Taille,Élagage,Dessouchage|project
Pisciniste|pool|Les beaux jours chez vous.|Construction,Rénovation,Entretien||piscine
Terrasses et pergolas|villa|Une pièce à ciel ouvert.|Bois,Composite,Pergola
Jardinerie|plant|Faites entrer le vert.|Semences,Plantes,Outils|shop
Nettoyage professionnel|tools|Tout est net.|Bureaux,Vitrerie,Fin de chantier||ménage propreté
Aide ménagère|salon|Du temps pour vous.|Ménage,Repassage,Grand nettoyage|book
#Immobilier|visit|cinema|Rive Sud|immobilier
Agence immobilière|villa|Ici, votre prochain chez-vous.|Appartement,Maison,Loft||agent immobilier courtier vente achat
Location immobilière|salon|Trouvez votre prochain toit.|Studio,Appartement,Maison
Immobilier de prestige|pool|Des lieux singuliers.|Villa,Penthouse,Domaine
Immobilier commercial|tower|La bonne adresse.|Boutique,Bureau,Entrepôt
Promoteur immobilier|arch|Une nouvelle adresse.|Résidence,Maison,Programme neuf
Chasseur immobilier|salon|La recherche sur mesure.|Résidence,Investissement,Pied-à-terre|project
Gestion locative|office|Votre bien au quotidien.|Mise en location,Gestion,État des lieux|project
Syndic de copropriété|tower|Une résidence bien suivie.|Gestion,Travaux,Assemblée|project
Diagnostic immobilier|villa|Avant la signature.|Vente,Location,Contrôle|book
Architecte|arch|La forme et l’usage.|Maison,Commerce,Extension|area
Maître d’œuvre|work|De l’idée aux clés.|Construction,Extension,Rénovation|area
Espace de coworking|office|Un bureau pour demain.|Poste,Salon de réunion,Bureau privé|rent
#Hôtellerie et voyages|stay|cinema|Les Terrasses|loisirs
Hôtel|hotel|Un ailleurs pour la nuit.|Classique,Suite,Familiale||hôtellerie hébergement
Riad|room|Le calme du patio.|Chambre,Suite,Riad entier||Maroc
Gîte|villa|Une parenthèse au vert.|Duo,Famille,Groupe
Chambres d’hôtes|room|Une maison qui vous accueille.|Jardin,Terrasse,Mansarde
Camping|camp|Dormez sous les étoiles.|Emplacement,Tente,Chalet
Auberge de jeunesse|room|La prochaine étape.|Dortoir,Chambre double,Privatisation
Chalet de montagne|mount|Au pied des sommets.|Studio,Chalet,Refuge
Location saisonnière|island|La mer pour horizon.|Studio,Appartement,Villa||vacances airbnb
Conciergerie|salon|Les clés en bonnes mains.|Accueil,Entretien,Intendance|project
Agence de voyages|travel|On part où ?|Circuit,Séjour,Sur mesure|trip|tourisme
Guide touristique|mount|Hors des sentiers battus.|Balade,Patrimoine,Excursion|tickets
Excursions en mer|yacht|Le large vous appelle.|Matin,Coucher du soleil,Journée|tickets
Tourisme viticole|grapes|Les chemins de la vigne.|Visite,Balade,Atelier|tickets
Location de van|road|La route pour maison.|Compact,Familial,Tout-terrain|rent
#Auto et mobilité|book|pulse|Garage Delta|autre
Garage automobile|garage|Reprenez la route.|Révision,Freinage,Diagnostic||garagiste mécanique auto voiture
Carrossier|car|Comme au premier jour.|Peinture,Bosse,Pare-chocs|repair|carrosserie
Centre de pneus|wheel|Prêts pour la saison.|Montage,Équilibrage,Permutation
Lavage automobile|car|Le détail qui brille.|Intérieur,Extérieur,Complet||detailing
Contrôle technique|garage|Votre prochain contrôle.|Auto,Utilitaire,Contre-visite
Concession automobile|car|Au volant dès demain.|Citadine,Berline,SUV|visit|concessionnaire
Location de voitures|wheel|À vous les clés.|Citadine,Familiale,Utilitaire|rent
Moto et scooter|moto|Choisissez votre ligne.|Essai,Entretien,Accessoires
Atelier vélo|bike|Roulez l’esprit libre.|Freins,Révision,Transmission||cycles réparation vélo
Location de vélos|bike|La ville en roue libre.|Ville,Électrique,VTT|rent
Bateau et nautisme|yacht|Larguez les amarres.|Voilier,Bateau à moteur,Catamaran|rent
Auto-école|road|Votre premier volant.|Évaluation,Conduite,Perfectionnement||école conduite permis
#Transport et logistique|trip|pulse|Trajet Direct|autre
Taxi|taxi|Votre trajet, simplement.|Gare,Aéroport,Ville||chauffeur
Chauffeur privé|car|L’élégance du trajet.|Transfert,Événement,Affaires||vtc limousine
Transport collectif|road|La route ensemble.|Navette,Sortie,Groupe
Transport de marchandises|truck|De quai à quai.|Colis,Palette,Chargement complet||routier fret
Coursier|bike|Un colis en chemin.|Pli,Petit colis,Commande
Déménageur|truck|Nouvelle adresse, nouveau départ.|Studio,Appartement,Maison||déménagement
Garde-meuble|warehouse|De la place en plus.|Petit box,Box moyen,Grand box|rent
Logistique|warehouse|Votre stock en mouvement.|Stockage,Expédition,Retours|project
Transfert aéroport|plane|Du terminal à votre porte.|Aller,Retour,Aller-retour
#Sport et forme|course|pulse|Studio Tempo|loisirs
Salle de sport|fit|À vous de jouer.|Musculation,Cardio,Circuit||gym fitness
Coach sportif|gym|Votre prochain défi.|Renforcement,Mobilité,Endurance|book|coaching personnel
Cross-training|gym|La force du collectif.|Initiation,Technique,Circuit
Yoga|yoga|Revenez au souffle.|Doux,Dynamique,Méditation
Pilates|sport|La force en douceur.|Tapis,Reformer,Petits groupes
École de danse|dance|Entrez dans le mouvement.|Classique,Hip-hop,Contemporain||danseur
Club de football|ball|Tous sur le terrain.|École de foot,Loisir,Compétition||soccer
Club de tennis|tennis|Balle de match.|Cours individuel,Collectif,Match libre
Padel|tennis|À quatre sur le court.|Initiation,Piste couverte,Piste extérieure
Club de course|run|Un pas après l’autre.|Découverte,Sortie longue,Fractionné||running athlétisme
Boxe et arts martiaux|gym|Montez sur le ring.|Boxe anglaise,Kick-boxing,Initiation||mma karaté judo
Centre équestre|horse|En selle.|Poney,Balade,Manège||équitation
École de surf|surf|Votre première vague.|Découverte,Progression,Session privée
École de ski|ski|Tracez votre ligne.|Débutant,Intermédiaire,Avancé
Sports nautiques|sea|À la rencontre de l’eau.|Paddle,Kayak,Voile
Randonnée|mount|Allons plus haut.|Demi-journée,Journée,Trek
#Santé et accompagnement|book|pure|Espace Azur|autre
Cabinet médical|health|Votre cabinet de proximité.|Premier rendez-vous,Suivi,Téléconsultation||médecin clinique docteur
Dentiste|dental|Parlons de votre sourire.|Premier rendez-vous,Contrôle,Suivi||dentaire
Orthodontiste|dental|Un sourire en mouvement.|Bilan,Contrôle,Suivi
Kinésithérapeute|sport|Retrouver le mouvement.|Bilan,Séance,Suivi||physiothérapeute kiné
Ostéopathe|massage|Le corps en mouvement.|Première visite,Séance,Suivi||ostéopathie
Psychologue|chair|Un temps pour parler.|Première rencontre,Cabinet,À distance||psychothérapie psy
Orthophoniste|book|Le temps des mots.|Prise de contact,Bilan,Suivi
Diététicien|salad|L’équilibre au quotidien.|Premier échange,Accompagnement,Suivi||nutritionniste nutrition
Infirmier à domicile|health|Près de chez vous.|Premier contact,Visite,Suivi||infirmière
Sage-femme|leaf|À vos côtés.|Première rencontre,Entretien,Suivi
Sophrologue|sea|Un souffle de calme.|Découverte,Individuel,Atelier
Naturopathe|herb|Un temps pour soi.|Premier entretien,Séance,Suivi
Ergothérapeute|salon|Les gestes de tous les jours.|Bilan,Visite,Accompagnement
Pédicure et podologue|run|À chaque pas.|Première visite,Rendez-vous,Suivi
Pharmacie|health|Conseil et proximité.|Accueil,Entretien,Services
Audioprothésiste|music|À votre écoute.|Premier contact,Appareillage,Contrôle
Centre de bien-être|leaf|Faites une pause.|Découverte,Individuel,Atelier
#Enfants et famille|book|pure|La Petite Maison|autre
Crèche|kids|Grandir ensemble.|Découverte,Visite,Inscription||garderie petite enfance
Assistant maternel|child|Les petites découvertes.|Rencontre,Accueil régulier,Accueil ponctuel||assistante maternelle nounou
Garde d’enfants|kids|Les sorties d’école.|En semaine,En soirée,Vacances||baby sitting
Aide à domicile|salon|La vie de tous les jours.|Accompagnement,Courses,Présence
Services aux aînés|leaf|Plus proches au quotidien.|Visite,Sortie,Accompagnement||personnes âgées seniors
Médiateur familial|chair|Renouer le dialogue.|Premier contact,Entretien,Séance
Centre de loisirs|kids|Des journées d’aventure.|Création,Sport,Sortie|course
Animation anniversaire|cake2|Une fête à leur image.|Jeux,Atelier,Spectacle|event
#Animaux|book|pure|Les Compagnons|autre
Vétérinaire|cat|Leur santé au quotidien.|Consultation,Contrôle,Suivi||clinique vétérinaire
Toiletteur|dog|Un poil de douceur.|Bain,Coupe,Entretien||toilettage canin
Éducateur canin|dog|Apprendre à deux.|Bilan,Éducation,Balade||dressage
Pension pour chiens|dog|Des vacances à quatre pattes.|Journée,Nuit,Séjour|stay
Pension pour chats|cat|La sieste au soleil.|Chambre,Suite,Espace duo|stay
Garde d’animaux|cat|En bonne compagnie.|Visite,Promenade,Garde||pet sitter
Sellerie|horse|À cheval sur le détail.|Selle,Bridon,Accessoires|shop
Refuge animalier|dog|Une nouvelle famille.|Rencontre,Adoption,Bénévolat|visit
#Événementiel et fêtes|event|maison|Les Beaux Jours|loisirs
Organisateur de mariage|wedding|Le grand jour, à deux.|Organisation,Coordination,Décoration||wedding planner
Salle de réception|hall|Un lieu pour vos proches.|Mariage,Fête,Séminaire
Décoration événementielle|bridal|La scène de votre fête.|Table,Arche,Scénographie
Location de matériel|hall|Tout pour votre réception.|Mobilier,Vaisselle,Lumière
DJ|event|La piste est à vous.|Mariage,Soirée privée,Entreprise||disc jockey
Groupe de musique|music|La scène prend vie.|Acoustique,Concert,Soirée||musicien
Chanteur|bass|La voix de votre soirée.|Cocktail,Cérémonie,Concert||chanteuse
Agence événementielle|event|Réunir autrement.|Séminaire,Lancement,Festival
Photobooth|photo|Un souvenir à emporter.|Borne,Tirages,Accessoires
Magicien|hall|Surprenez vos invités.|Close-up,Scène,Atelier||spectacle
Organisation de conférences|bass|Les idées se rencontrent.|Conférence,Table ronde,Convention
#Culture et loisirs|tickets|pulse|Scène Libre|loisirs
Cinéma|cinema|Sur grand écran.|Avant-première,Matinée,Soirée
Théâtre|cinema|Le rideau se lève.|Comédie,Improvisation,Jeune public
Festival|event|Trois scènes, une nuit.|Soirée,Journée,Pass complet
Salle de concert|event|Vivre le son.|Fosse,Gradins,Balcon
Musée|arch|Changez de regard.|Entrée,Visite guidée,Atelier
Escape game|game|L’énigme vous attend.|Le laboratoire,Le coffre,La station
Bowling|game|À vous le strike.|Partie libre,Anniversaire,Groupe||quilles
Salle d’arcade|game|Passez au niveau suivant.|Découverte,Duo,Groupe||gaming jeux vidéo esport
Laser game|taxi|Entrez dans l’arène.|Duel,Équipes,Privatisation
Karaoké|bass|Prenez le micro.|Duo,Salon,Groupe
Parc aventure|trees|Au sommet des arbres.|Découverte,Sportif,Tyrolienne||accrobranche
Atelier créatif|art|Faites-le de vos mains.|Peinture,Collage,Modelage|course
#Image et création|project|cinema|Studio Éclat|autre
Photographe|photo|Un instant à garder.|Portrait,Reportage,Produit|book|shooting photo
Photographe de mariage|wedding|Le jour où tout a changé.|Cérémonie,Journée,Reportage|event
Photographe immobilier|salon|La lumière d’un lieu.|Photo,Visite virtuelle,Reportage|book
Vidéaste|video|Votre histoire en mouvement.|Clip,Interview,Film de marque||réalisateur vidéo
Pilote de drone|road|Un autre point de vue.|Immobilier,Événement,Paysage
Monteur vidéo|video|Trouvez le bon rythme.|Format court,Film,Étalonnage||montage
Studio d’enregistrement|music|Votre son, en studio.|Prise de son,Mixage,Mastering|book
Podcast|bass|À vous la parole.|Enregistrement,Montage,Production|book
Graphiste|design|L’identité qui vous ressemble.|Logo,Charte,Affiche||designer graphique branding
Illustrateur|art|Du trait à l’image.|Portrait,Édition,Affiche||illustratrice
Artiste peintre|art|La couleur en liberté.|Toile,Commande,Tirage|shop
Imprimerie|design|Du papier à l’objet.|Cartes,Affiches,Brochures
Signalétique|store|Votre nom en grand.|Enseigne,Vitrine,Panneau
Studio 3D|arch|Visualiser avant de bâtir.|Intérieur,Produit,Animation
#Numérique et communication|project|pulse|Studio Pixel|autre
Développeur web|code|Un site à votre mesure.|Site vitrine,Boutique,Application||développement freelance web
Agence de communication|design|Faites passer le message.|Campagne,Marque,Contenu||publicité
Créateur de contenu|photo|Le bon angle.|Reportage,Vidéo,Photo||influenceur
Community manager|laptop|Une voix pour votre marque.|Calendrier,Publications,Suivi||réseaux sociaux
Référencement naturel|code|Là où l’on vous cherche.|Audit,Contenu,Suivi||seo
Rédacteur web|laptop|Le mot juste.|Site,Article,Newsletter||rédaction copywriter
Consultant marketing|team|Votre prochain client.|Stratégie,Acquisition,Fidélisation|book
Logiciel et SaaS|tech|Un outil pour votre équipe.|Démo,Intégration,Accompagnement|book|start-up startup
Informatique|tech|Vos outils au quotidien.|Diagnostic,Installation,Assistance|repair|dépannage ordinateur
Réparation de téléphone|tech|Une seconde vie.|Écran,Batterie,Diagnostic|repair|smartphone
Agence d’automatisation|code|Moins de ressaisie.|Audit,Connexion,Automatisation
Intégrateur audiovisuel|cinema|Le son et l’image.|Salle,Équipement,Installation
#Conseil, droit et gestion|book|pure|Cabinet Perspective|autre
Avocat|justice|Votre dossier, pas à pas.|Premier échange,Consultation,Suivi||cabinet droit juridique
Notaire|justice|Les actes de votre vie.|Immobilier,Famille,Entreprise
Expert-comptable|finance|Des chiffres plus clairs.|Création,Comptabilité,Pilotage||comptable fiscaliste
Assurance|office|Parlons de vos priorités.|Particulier,Professionnel,Entreprise||assureur
Courtier en financement|finance|Votre projet en chiffres.|Immobilier,Professionnel,Étude
Conseiller en gestion de patrimoine|tower|Prenons le temps.|Premier échange,Projet,Suivi||finance
Conseil aux entreprises|team|Une décision à la fois.|Diagnostic,Stratégie,Organisation||consultant consulting
Ressources humaines|team|La force de vos équipes.|Recrutement,Organisation,Formation||rh
Agence de recrutement|office|La prochaine rencontre.|Candidat,Employeur,Entretien
Coach professionnel|Studio|Votre prochaine étape.|Carrière,Management,Reconversion||coaching
Secrétariat indépendant|laptop|Un bureau à vos côtés.|Courrier,Agenda,Facturation|project|assistante administrative
Traducteur|book|D’une langue à l’autre.|Document,Site,Interprétation|project|traduction interprète
Écrivain public|laptop|Les mots qu’il vous faut.|Lettre,Correction,Récit|project
#Enseignement et formation|course|pure|Campus Horizon|autre
École de langues|book|Prenez la parole.|Conversation,Écrit,Immersion||anglais français
Soutien scolaire|class|Apprendre à son rythme.|Primaire,Secondaire,Examens||cours particuliers professeur
Formateur indépendant|team|La pratique avant tout.|Initiation,Perfectionnement,Sur mesure||formation
Centre de formation|class|Un nouveau savoir-faire.|En salle,À distance,En entreprise
École de musique|piano|Jouez votre premier morceau.|Piano,Guitare,Chant||cours musique
Cours de cuisine|kitchen|Passez derrière les fourneaux.|Pâtisserie,Menu,Techniques
École d’art|art|Le geste et la couleur.|Dessin,Peinture,Illustration
École de programmation|code|Construisez votre projet.|Site web,Applications,Données
Atelier de poterie|ceramic|Les mains dans la terre.|Tour,Modelage,Émaillage
Bibliothèque|book|Une page à partager.|Club de lecture,Rencontre,Atelier
#Agriculture et production|pickup|cinema|Le Clos des Prés|commerce
Maraîcher|herb|Du champ au panier.|Petit panier,Grand panier,À la carte||légumes agriculture
Ferme en vente directe|farm|La ferme à votre porte.|Marché,Commande,Visite||agriculteur
Apiculteur|bees|Une saison de miel.|Printemps,Été,Forêt|shop|miel rucher
Domaine viticole|grapes|Au cœur des vignes.|Visite,Atelier,Rencontre|tickets|vigneron vignoble
Pépinière|plant|Vos futures racines.|Arbres,Arbustes,Vivaces
Horticulteur|flowers|Au fil des floraisons.|Fleurs,Plants,Conseil
Herboristerie|leaf|Le monde des plantes.|Feuilles,Fleurs,Mélange|shop
Coopérative agricole|farm|Ensemble sur le terrain.|Producteur,Partenaire,Visite|book
#Industrie et collectivités|project|pulse|Collectif Nord|autre
Chaudronnerie|steel|La précision du métal.|Découpe,Soudure,Assemblage||soudeur
Usinage industriel|tech|La pièce juste.|Prototype,Petite série,Série||industrie mécanique
Maintenance industrielle|garage|Gardez le rythme.|Contrôle,Maintenance,Dépannage|repair
Impression 3D|tech|De la forme à la pièce.|Maquette,Prototype,Série
Grossiste|warehouse|Votre gamme en stock.|Catalogue,Échantillon,Commande||distribution fournisseur
Recyclage|trees|La matière revient.|Collecte,Tri,Valorisation
Association|team|Agir ensemble.|Adhérer,Aider,Participer||bénévolat ONG organisme
Collectivité locale|arch|Près de chez vous.|Démarches,Événements,Informations||mairie commune municipalité
Entreprise de sécurité|security|Sur le terrain.|Site,Événement,Ronde
Autre activité|Studio|Tout commence par une idée.|Premier échange,Projet,Question||autre service sur mesure
`;

export function normalize(value){
 return value.toLowerCase().replaceAll('œ','oe').replaceAll('æ','ae').normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
export const catalog=[];
let group,defaultFlow,look,brand,ref;
for(const line of source.trim().split('\n')){
 if(line.startsWith('#')){
  [group,defaultFlow,look,brand,ref]=line.slice(1).split('|');
  continue;
 }
 const [label,image,title,items,flow,aliases='']=line.split('|');
 const key=normalize(label).replaceAll(' ','-');
 catalog.push({key,group,ref,brand,look,label,title,flow:flow||defaultFlow,
  items:items.split(','),image:image==='cuisine'?'/showroom/cuisine.webp':'/metiers/'+image+'.webp',
  terms:normalize(label+' '+aliases+' '+group)});
}

// =============================================================================
// Ateliers pratiques du parcours « Technicien SAV en 12 semaines »
// =============================================================================
// Un atelier par semaine : du travail réel, avec des étapes minutées, un point
// de contrôle à chaque étape, un entraînement avec un client, des gabarits à
// remplir et une grille d’auto-évaluation.
//
// Chaque atelier dure entre 75 et 110 minutes. Ce fichier ne dépend d’aucun
// autre module : il peut être importé sans créer de cycle d’import.
// =============================================================================

export type SAVAtelierStep = {
  title: string;
  /** Ce qu’il faut faire, concrètement. */
  task: string;
  minutes: number;
  /** Comment savoir que l’étape est réellement terminée. */
  checkpoint: string;
};

export type SAVAtelierLine = {
  speaker: 'client' | 'technicien';
  text: string;
};

export type SAVAtelierDrill = {
  situation: string;
  /** Dialogue modèle : le technicien montre le ton et les questions. */
  exchange: SAVAtelierLine[];
  /** Ce qu’il ne faut surtout pas faire. */
  pitfalls: string[];
};

export type SAVAtelierTemplate = {
  title: string;
  /** Champs à remplir : l’élève recopie le gabarit et le complète. */
  fields: string[];
};

export type SAVAtelierQuestion = {
  question: string;
  answer: string;
};

export type SAVAtelier = {
  week: number;
  slug: string;
  title: string;
  brief: string;
  /** Matériel, logiciels ou documents nécessaires. */
  tools: string[];
  steps: SAVAtelierStep[];
  clientDrill: SAVAtelierDrill;
  templates: SAVAtelierTemplate[];
  selfCheck: SAVAtelierQuestion[];
  /** La grille de réussite : ce que l’atelier doit produire au minimum. */
  rubric: string[];
};

export const SAV_ATELIERS: SAVAtelier[] = [
  // -------------------------------------------------------------------------
  // Semaine 1
  // -------------------------------------------------------------------------
  {
    week: 1,
    slug: 'accueil-et-fiche-de-panne',
    title: 'Atelier — Accueillir et reformuler trois pannes réelles',
    brief:
      'Tu vas reconstituer un vrai accueil client : trois plaintes réelles, reformulées en symptômes observables, puis une fiche d’accueil réutilisable. C’est le premier livrable du parcours.',
    tools: [
      'Trois vraies plaintes (forum d’entraide, avis clients, entourage)',
      'Un carnet ou un document vierge',
      'Un volontaire pour le test à voix haute',
    ],
    steps: [
      {
        title: 'Réunir trois pannes réelles',
        task:
          'Cherche trois plaintes écrites par de vrais utilisateurs et copie la phrase exacte, sans la corriger. Ne choisis pas des cas techniques : choisis ce qu’un client non technicien écrirait.',
        minutes: 15,
        checkpoint:
          'Trois citations brutes sont copiées, avec leur source (forum, avis, entourage).',
      },
      {
        title: 'Traduire chaque plainte en symptôme observable',
        task:
          'Réécris chaque plainte en un fait vérifiable : ce qui se passe, quand, à quelle fréquence, depuis quand. Exemple : « l’écran s’éteint deux secondes puis revient, environ trois fois par heure, depuis le changement d’écran ».',
        minutes: 20,
        checkpoint:
          'Aucune interprétation ne reste dans les symptômes : pas de « carte morte » ni de « virus », seulement du constatable.',
      },
      {
        title: 'Poser les bonnes questions',
        task:
          'Écris trois questions ouvertes par panne, sans jamais nommer un composant ni suggérer une cause. Pense à : ce qui a changé juste avant, ce que fait le client au moment de la panne, depuis quand.',
        minutes: 15,
        checkpoint:
          'Neuf questions au total, aucune ne contient un nom de composant (RAM, SSD, carte mère…).',
      },
      {
        title: 'Classer trois hypothèses par panne',
        task:
          'Pour chaque panne, liste trois causes possibles et classe-les du plus fréquent au plus rare, avec une justification d’une ligne. Cette étape t’oblige à formuler un raisonnement, pas une intuition.',
        minutes: 10,
        checkpoint:
          'Trois pannes × trois hypothèses classées, chacune avec un indice qui la confirmerait.',
      },
      {
        title: 'Remplir la fiche d’accueil',
        task:
          'Recopie le gabarit « Fiche d’accueil de panne » et complète-le pour une des trois pannes, avec les mots du client et ta reformulation. La fiche doit être compréhensible par quelqu’un qui n’a pas assisté à l’entretien.',
        minutes: 15,
        checkpoint:
          'La fiche est complète, datée, et se relit sans que tu aies besoin d’expliquer quoi que ce soit.',
      },
      {
        title: 'Tester à voix haute',
        task:
          'Lis ta fiche à un volontaire et demande-lui de te reformuler ce qu’il a compris de la panne. Note les mots qui coincent et corrige la fiche.',
        minutes: 10,
        checkpoint:
          'La reformulation du volontaire correspond au symptôme écrit, et une phrase au moins a été corrigée.',
      },
    ],
    clientDrill: {
      situation:
        'Un client appelle le soir, pressé : « Mon PC est complètement cassé, il s’éteint tout seul, je dois rendre un travail ce soir. »',
      exchange: [
        { speaker: 'client', text: 'Mon PC est complètement cassé, il s’éteint tout seul.' },
        {
          speaker: 'technicien',
          text: 'D’accord. Il s’éteint comment : comme une coupure de courant, ou avec un écran bleu ?',
        },
        { speaker: 'client', text: 'Sans rien, comme si on débranchait.' },
        {
          speaker: 'technicien',
          text: 'Ça arrive pendant une utilisation normale ou aussi quand il ne fait rien ?',
        },
        { speaker: 'client', text: 'Surtout quand j’ai plusieurs onglets ouverts et un logiciel de cours.' },
        {
          speaker: 'technicien',
          text: 'Donc : coupure nette, surtout sous charge, sans écran bleu. J’ai trois pistes, on va commencer par les tests les plus simples. Je peux te donner une estimation honnête après les deux premiers essais.',
        },
      ],
      pitfalls: [
        'Annoncer « c’est la carte mère » avant d’avoir testé : le client n’oubliera pas la promesse.',
        'Faire répéter plusieurs fois la même question, ou couper la parole.',
        'Employer « PSU », « VRM » ou « BSOD » sans traduire.',
        'Promettre une réparation le soir même avant d’avoir diagnostiqué.',
      ],
    },
    templates: [
      {
        title: 'Fiche d’accueil de panne',
        fields: [
          'Nom, contact, date et heure',
          'Matériel (modèle, âge estimé)',
          'Phrase exacte du client',
          'Symptôme reformulé (observable)',
          'Quand la panne arrive, à quelle fréquence',
          'Ce qui a changé juste avant',
          'Ce qui a déjà été tenté',
          'Attente du client et délai annoncé',
          'Prochaines étapes proposées',
        ],
      },
      {
        title: 'Grille symptôme / hypothèses',
        fields: [
          'Panne concernée',
          'Hypothèse (la plus probable)',
          'Indice qui la confirmerait',
          'Test prévu',
          'Ordre du test (1 à 3)',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Quel est le symptôme observable derrière « la carte graphique est morte » ?',
        answer:
          'C’est une conclusion, pas un symptôme. Le symptôme est ce qu’on voit : pas d’image, artefacts, écrans noirs intermittents, saccades, image qui disparaît sous charge.',
      },
      {
        question: 'Pourquoi éviter les questions qui nomment un composant ?',
        answer:
          'Elles soufflent la réponse et biaisent l’entretien. Le client finit par confirmer ta supposition au lieu de décrire ce qu’il vit.',
      },
      {
        question: 'Combien d’hypothèses faut-il écrire avant de parler de réparation ?',
        answer:
          'Au moins trois, classées. On commence toujours par les tests non intrusifs et réversibles.',
      },
      {
        question: 'Que répondre à un client qui exige une réparation pour le soir ?',
        answer:
          'Une estimation honnête après les deux premiers tests, jamais une promesse de délai avant le diagnostic.',
      },
    ],
    rubric: [
      'Trois pannes réelles avec symptôme, questions et hypothèses classées.',
      'Une fiche d’accueil complète et relisible par un tiers.',
      'Neuf questions qui ne nomment aucun composant.',
      'L’atelier tient en 85 minutes, tests à voix haute compris.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 2
  // -------------------------------------------------------------------------
  {
    week: 2,
    slug: 'inventaire-machine-reelle',
    title: 'Atelier — L’inventaire composants d’une machine réelle',
    brief:
      'Ouvre une vraie machine (ou exploite des photos nettes), relève les modèles avec les outils, puis produis une fiche composants vérifiée sur le terrain. Aucune donnée ne doit venir de mémoire.',
    tools: [
      'Un PC ouvrable (ou photos HD : carte mère, RAM, disque, alimentation)',
      'Tournevis, bracelet antistatique',
      'HWiNFO ou CPU-Z, installés avant de commencer',
      'Téléphone ou appareil photo',
    ],
    steps: [
      {
        title: 'Ouvrir, photographier, repérer',
        task:
          'Fais une photo générale puis une par zone. Nomme à voix haute : CPU (sous le ventirad), RAM, GPU, stockage, alimentation, carte mère. Repère chaque composant sur tes photos.',
        minutes: 20,
        checkpoint: 'Six composants sont localisés sur les photos, sans hésitation.',
      },
      {
        title: 'Relever les specs réelles',
        task:
          'Lance HWiNFO ou CPU-Z et note : modèle exact du CPU, capacité et fréquence de la RAM, modèle du GPU, modèle et type du disque, marque et puissance de l’alimentation. Ne complète rien de tête.',
        minutes: 15,
        checkpoint:
          'Une ligne par composant, avec la valeur lue dans l’outil ou sur l’étiquette.',
      },
      {
        title: 'Écrire rôle et panne typique',
        task:
          'Pour chaque composant, écris une phrase de rôle sans jargon et une panne typique. Exemple : « La RAM garde les programmes ouverts ; quand elle est instable, les écrans bleus apparaissent souvent en changement de contexte. »',
        minutes: 25,
        checkpoint: 'Six composants × deux phrases, compréhensibles par un débutant.',
      },
      {
        title: 'Lire une étiquette',
        task:
          'Sur l’alimentation, relève marque, puissance et certification 80+. Sur le disque, vérifie le type (SATA ou NVMe) et la capacité. Compare avec ce que disent les outils.',
        minutes: 15,
        checkpoint:
          'Aucune contradiction entre l’étiquette et l’outil, ou l’écart est noté et expliqué.',
      },
      {
        title: 'Mettre en forme la fiche',
        task:
          'Assemble une fiche d’une page : photo, rôle, panne typique, données relevées, et une note « à revérifier au prochain démontage ». C’est le livrable de la semaine.',
        minutes: 15,
        checkpoint: 'La fiche tient sur une page et se lit du premier coup.',
      },
    ],
    clientDrill: {
      situation:
        'Un client regarde la machine ouverte et demande : « C’est quoi ça, la RAM ? Et pourquoi on ne peut pas juste mettre un plus gros disque pour que tout aille plus vite ? »',
      exchange: [
        {
          speaker: 'technicien',
          text: 'La RAM, c’est le plan de travail : plus il est grand, plus tu peux ouvrir de choses en même temps sans tout ranger. Le disque, c’est le placard : il garde ce qui est éteint.',
        },
        {
          speaker: 'client',
          text: 'Donc si je prends un plus gros placard, ça va plus vite ?',
        },
        {
          speaker: 'technicien',
          text: 'Pas pour ouvrir les programmes : pour ça, c’est le plan de travail ou le disque qui compte. Un disque rapide change les temps de démarrage ; la RAM change le confort quand tu ouvres plusieurs choses.',
        },
      ],
      pitfalls: [
        'Sortir « DIMM », « PCIe » ou « NVMe » sans explication.',
        'Forcer sur le ventirad : un socket tordu ne se répare pas à la maison.',
        'Manipuler les barrettes sans avoir touché une masse métallique.',
        'Oublier de photographier avant de démonter.',
      ],
    },
    templates: [
      {
        title: 'Fiche composants',
        fields: [
          'Composant',
          'Photo / repère sur la photo',
          'Modèle relevé',
          'Rôle en une phrase simple',
          'Panne typique',
          'À vérifier au prochain démontage',
        ],
      },
      {
        title: 'Tableau de relevé HWiNFO',
        fields: [
          'Date et machine',
          'CPU : modèle, cœurs/threads, température repos',
          'RAM : capacité, fréquence, slots utilisés',
          'GPU : modèle, VRAM',
          'Stockage : modèle, type, capacité',
          'Alimentation : marque, puissance, certification',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Quelle différence simple entre mémoire vive et stockage ?',
        answer:
          'La mémoire vive est le plan de travail : elle garde ce qui est en cours. Le stockage est le placard : il garde ce qui est éteint.',
      },
      {
        question: 'Pourquoi noter le modèle exact de l’alimentation ?',
        answer:
          'Deux alimentations de même puissance ne se valent pas. Marque, certification et âge changent la fiabilité et la capacité réelle à tenir une configuration.',
      },
      {
        question: 'Que faire avant de toucher un composant ?',
        answer:
          'Éteindre, débrancher, toucher le boîtier métallique pour évacuer l’électricité statique, puis photographier avant de démonter.',
      },
    ],
    rubric: [
      'Six composants localisés et photographiés.',
      'Données relevées dans un outil ou sur une étiquette, pas de mémoire.',
      'Fiche composants d’une page, rôle et panne typique par composant.',
      'L’atelier tient en 90 minutes.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 3
  // -------------------------------------------------------------------------
  {
    week: 3,
    slug: 'verifier-une-configuration',
    title: 'Atelier — Vérifier la compatibilité de deux configurations',
    brief:
      'Prends deux configurations vendues toutes faites et vérifie tout : socket, format, dimensions, puissance. L’objectif est de repérer les incohérences avant l’achat, pas après.',
    tools: [
      'Deux fiches de configuration (magasin ou site, environ 600 € et 1200 €)',
      'Les manuels en PDF (carte mère, boîtier, ventirad)',
      'Une calculette',
    ],
    steps: [
      {
        title: 'Choisir les deux configurations',
        task:
          'Prends deux configurations du commerce à des budgets différents. Recopie tous les composants : CPU, carte mère, RAM, GPU, stockage, alimentation, boîtier, ventirad.',
        minutes: 10,
        checkpoint: 'Deux listes complètes, sans case « selon disponibilité ».',
      },
      {
        title: 'Relever socket, chipset et format',
        task:
          'Vérifie que le CPU correspond au socket de la carte mère, note le chipset et le format de la carte (ATX, micro-ATX, mini-ITX). Contrôle aussi la génération de RAM supportée.',
        minutes: 20,
        checkpoint: 'Socket et format sont confirmés par le manuel, pas par le nom du produit.',
      },
      {
        title: 'Vérifier les dimensions',
        task:
          'Hauteur du ventirad, longueur du GPU, format de carte mère accepté par le boîtier. Sur une config pré-montée, ces trois points cachent souvent la principale erreur.',
        minutes: 15,
        checkpoint: 'Chaque dimension est comparée à une valeur du manuel.',
      },
      {
        title: 'Calculer la puissance et la marge',
        task:
          'Additionne le TDP du CPU, la consommation du GPU, environ 50 W pour la carte mère, les disques et les ventilateurs, puis ajoute 20 % de marge. Compare à la puissance de l’alimentation.',
        minutes: 20,
        checkpoint:
          'Un chiffre de consommation estimée et une marge en pourcentage, écrits noir sur blanc.',
      },
      {
        title: 'Rédiger la fiche compatibilité',
        task:
          'Écris cinq lignes : ce qui est compatible, ce qui ne l’est pas (au moins deux points), la correction proposée et le surcoût éventuel. C’est le livrable de la semaine.',
        minutes: 20,
        checkpoint:
          'Deux incohérences au moins sont documentées avec la source qui les prouve.',
      },
    ],
    clientDrill: {
      situation:
        'Un client veut changer de carte mère pour avoir plus de ports USB, en gardant son CPU acheté il y a deux ans.',
      exchange: [
        {
          speaker: 'client',
          text: 'Je garde mon processeur, je change juste la carte mère, ça doit être simple.',
        },
        {
          speaker: 'technicien',
          text: 'Je vérifie le socket de votre processeur et celui de la carte visée. Si les deux ne correspondent pas, la carte ne démarrera pas, même si elle est plus récente.',
        },
        {
          speaker: 'client',
          text: 'Et si je prends une carte au hasard avec plus de ports ?',
        },
        {
          speaker: 'technicien',
          text: 'Elle peut être incompatible, ou ne pas accepter votre mémoire. Je vous propose de vérifier socket, génération de mémoire et format avant de commander.',
        },
      ],
      pitfalls: [
        'Promettre « ça rentre » sans avoir lu le manuel.',
        'Confondre chipset et socket.',
        'Ignorer la hauteur du ventirad ou la longueur du GPU.',
        'Sous-estimer l’alimentation en se fiant au seul nombre de watts.',
      ],
    },
    templates: [
      {
        title: 'Fiche compatibilité',
        fields: [
          'Configuration étudiée',
          'Socket CPU / carte mère — OK ou non',
          'Chipset et génération de mémoire — OK ou non',
          'Format carte mère / boîtier — OK ou non',
          'Hauteur ventirad / largeur boîtier — OK ou non',
          'Longueur GPU / profondeur boîtier — OK ou non',
          'Puissance estimée + marge / alimentation',
          'Ce qui ne va pas et correction proposée',
        ],
      },
      {
        title: 'Grille de calcul de puissance',
        fields: [
          'CPU (TDP)',
          'GPU (consommation)',
          'Carte mère, disques, ventilateurs (forfait 50 W)',
          'Total',
          'Marge de 20 %',
          'Puissance d’alimentation recommandée',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Pourquoi commencer par le socket ?',
        answer:
          'Parce que c’est la contrainte la plus dure : un CPU qui ne rentre pas dans le socket ne démarre jamais, quel que soit le reste de la configuration.',
      },
      {
        question: 'À quoi sert la marge de 20 % sur l’alimentation ?',
        answer:
          'Aux pics de consommation, au vieillissement de l’alimentation et aux ajouts futurs. Une alimentation toujours à 100 % s’use et chauffe davantage.',
      },
      {
        question: 'Quels signaux montrent qu’un boîtier est trop petit ?',
        answer:
          'Une hauteur de ventirad supérieure à la valeur maximale, une longueur de GPU supérieure à la profondeur disponible, ou un format de carte mère non accepté.',
      },
    ],
    rubric: [
      'Deux configurations entièrement relevées.',
      'Socket, format et dimensions vérifiés dans les manuels.',
      'Calcul de puissance avec marge de 20 %.',
      'Fiche compatibilité en cinq lignes, deux incohérences documentées.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 4
  // -------------------------------------------------------------------------
  {
    week: 4,
    slug: 'releves-thermiques',
    title: 'Atelier — Relevés thermiques et plan d’action proportionné',
    brief:
      'Mesure avant et après, dans les mêmes conditions. L’atelier produit un rapport thermique honnête : températures, cause probable, action proposée et coût.',
    tools: [
      'HWiNFO installé',
      'Un PC à tester et un jeu ou un benchmark',
      'Ventilateur de secours, air comprimé ou chiffon selon le matériel disponible',
      'Un chrono',
    ],
    steps: [
      {
        title: 'Mesurer au repos',
        task:
          'HWiNFO ouvert, laisse la machine au repos 10 minutes. Note les températures CPU, GPU et SSD, ainsi que le régime des ventilateurs.',
        minutes: 20,
        checkpoint: 'Les valeurs repos sont écrites, avec heure et conditions.',
      },
      {
        title: 'Mesurer sous charge',
        task:
          'Lance 15 minutes de jeu ou de benchmark. Note les températures maximales, les fréquences maintenues et la présence de throttling.',
        minutes: 15,
        checkpoint:
          'Deux relevés complets : repos et charge, avec la mention « throttle oui/non ».',
      },
      {
        title: 'Lire les deux scénarios thermiques',
        task:
          'Traite les scénarios surchauffe CPU et GPU chaud. Pour chacun : cause probable, seuil dépassé, action la moins coûteuse qui peut suffire.',
        minutes: 25,
        checkpoint:
          'Chaque scénario a une action ordonnée du gratuit (nettoyage) au plus coûteux (changement).',
      },
      {
        title: 'Tester une action et remesurer',
        task:
          'Applique une action unique (nettoyage, ventilateur mieux orienté, pâte si tu sais faire) puis remesure dans les mêmes conditions, même durée.',
        minutes: 20,
        checkpoint: 'Deux mesures comparables, avec une seule variable changée.',
      },
      {
        title: 'Rédiger le rapport thermique',
        task:
          'Une page : relevés, cause probable, action proposée, coût, ce qui reste à surveiller. C’est le livrable de la semaine.',
        minutes: 15,
        checkpoint:
          'Le rapport permet à un autre technicien de refaire exactement la même mesure.',
      },
    ],
    clientDrill: {
      situation:
        'Un client dit : « Mon PC fait un bruit d’avion dès que j’ouvre un jeu, il va finir par exploser. »',
      exchange: [
        {
          speaker: 'client',
          text: 'Il fait un bruit d’avion, il va exploser.',
        },
        {
          speaker: 'technicien',
          text: 'Exploser, non : les protections coupent avant. En revanche, le bruit indique souvent des ventilateurs à fond parce que la température monte. Je vais mesurer au repos et en jeu avant de proposer quoi que ce soit.',
        },
        {
          speaker: 'client',
          text: 'Vous allez me faire changer toute la machine ?',
        },
        {
          speaker: 'technicien',
          text: 'Peut-être pas. Un nettoyage ou une meilleure circulation d’air suffit parfois. Je vous donne les chiffres relevés et le coût des options.',
        },
      ],
      pitfalls: [
        'Annoncer « il faut changer le refroidissement » avant toute mesure.',
        'Comparer des relevés faits dans des pièces ou à des saisons différentes.',
        'Inquiéter le client avec un chiffre sans expliquer le seuil.',
        'Changer plusieurs choses à la fois : impossible de savoir ce qui a agi.',
      ],
    },
    templates: [
      {
        title: 'Rapport thermique',
        fields: [
          'Machine et date',
          'Température ambiante',
          'CPU repos / charge, fréquence maintenue',
          'GPU repos / charge, VRAM',
          'SSD / carte mère',
          'Throttling observé (oui/non, seuil)',
          'Cause probable',
          'Action proposée et coût',
          'Suivi à prévoir',
        ],
      },
      {
        title: 'Tableau des seuils',
        fields: [
          'Composant',
          'Plage normale',
          'Seuil d’alerte',
          'Seuil de coupure',
          'Source du seuil (constructeur)',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Qu’est-ce qu’une température normale pour un CPU ?',
        answer:
          'Cela dépend du modèle et de la charge. Ce qui compte : une valeur stable, un throttling annoncé par le constructeur et une différence nette entre repos et charge. On lit toujours le seuil du modèle.',
      },
      {
        question: 'Pourquoi mesurer avant et après dans des conditions identiques ?',
        answer:
          'Sinon la comparaison ne prouve rien. Même jeu, même durée, même pièce, même réglages : une seule variable change.',
      },
      {
        question: 'Quand un throttling est-il sain ?',
        answer:
          'Quand il est prévu par le constructeur, qu’il reste modéré et qu’il protège la machine sans effondrer les performances en usage normal.',
      },
    ],
    rubric: [
      'Relevés repos et charge complets, avec conditions notées.',
      'Deux scénarios traités avec plan d’action ordonné.',
      'Une action testée et une seconde mesure comparable.',
      'Rapport thermique d’une page, reproductible par un autre technicien.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 5
  // -------------------------------------------------------------------------
  {
    week: 5,
    slug: 'comparer-deux-cpu',
    title: 'Atelier — Comparer deux CPU pour un vrai client',
    brief:
      'Compare deux processeurs sur des critères utiles au client, pas sur des chiffres marketing. Tu dois savoir dire : « le moins cher suffit pour ton usage ».',
    tools: [
      'Fiches constructeur de deux CPU',
      'Deux ou trois comparatifs sérieux (tests mesurés, pas des fiches produit)',
      'Le budget et le profil d’un client fictif',
    ],
    steps: [
      {
        title: 'Définir le besoin client',
        task:
          'Écris le profil : usage (jeu 1080p, bureautique, montage), budget, contraintes (bruit, place, évolutivité). C’est la base du comparatif.',
        minutes: 10,
        checkpoint: 'Un profil en trois lignes, avec budget chiffré.',
      },
      {
        title: 'Relever les specs utiles',
        task:
          'Cœurs et threads, fréquence de base et boost, cache, TDP, socket, mémoire supportée. Ignore volontairement les arguments marketing du type « jusqu’à X GHz ».',
        minutes: 20,
        checkpoint: 'Un tableau comparatif à deux colonnes, valeurs sourcées.',
      },
      {
        title: 'Chercher des mesures par usage',
        task:
          'Trouve au moins trois tests par usage (jeu, bureautique, création) et note les écarts réels en pourcentage. Si un usage n’a pas de mesure, écris-le.',
        minutes: 20,
        checkpoint:
          'Trois usages documentés avec chiffres, ou la mention « non mesuré ».',
      },
      {
        title: 'Écrire le comparatif',
        task:
          'Trois lignes par usage, avec « ce que le client verra » et « ce qu’il ne verra pas ». Exemple : 12 % de différence en rendu vidéo, invisible en navigation.',
        minutes: 20,
        checkpoint:
          'Chaque ligne relie un chiffre à une sensation d’usage réel.',
      },
      {
        title: 'Répondre au client',
        task:
          'Écris deux paragraphes : « prends le moins cher si… » et « prends le plus cher si… ». Termine par une recommandation claire.',
        minutes: 15,
        checkpoint:
          'La recommandation assume un choix, sans se réfugier derrière « ça dépend ».',
      },
    ],
    clientDrill: {
      situation:
        'Un client affirme : « J’ai lu qu’il faut absolument 8 cœurs pour jouer, sinon c’est injouable. »',
      exchange: [
        {
          speaker: 'client',
          text: 'Il me faut 8 cœurs, sinon mon jeu va ramer.',
        },
        {
          speaker: 'technicien',
          text: 'Ce qui compte surtout en jeu, c’est la performance par cœur et la carte graphique. Un 6 cœurs récent peut être devant un 8 cœurs plus ancien.',
        },
        {
          speaker: 'client',
          text: 'Donc je paie pour des cœurs inutiles ?',
        },
        {
          speaker: 'technicien',
          text: 'Pour ton usage 1080p, peut-être. Si tu montes des vidéos ou compiles du code, la différence change. Je te montre les tests pour tes usages.',
        },
      ],
      pitfalls: [
        'Répondre uniquement avec le nombre de cœurs.',
        'Citer un test sans préciser la résolution et les réglages.',
        'Pousser le modèle le plus cher sans bénéfice identifiable.',
        'Oublier la carte mère, le refroidissement et la mémoire supportée.',
      ],
    },
    templates: [
      {
        title: 'Comparatif CPU',
        fields: [
          'Modèle A / Modèle B',
          'Cœurs / threads',
          'Fréquence base / boost',
          'Cache',
          'TDP et refroidissement requis',
          'Socket et mémoire',
          'Écart en jeu / bureautique / création',
          'Ce que le client verra, ce qu’il ne verra pas',
          'Recommandation',
        ],
      },
      {
        title: 'Grille besoin / budget',
        fields: [
          'Usage principal',
          'Résolution ou logiciels',
          'Budget total machine',
          'Budget CPU',
          'Évolutivité souhaitée',
          'Compromis acceptés',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Quelle différence entre cœurs et threads ?',
        answer:
          'Un cœur exécute réellement les instructions ; les threads sont des files de travail que le système et le CPU orchestrent. Plus de threads aide surtout les tâches parallèles, pas toutes les applications.',
      },
      {
        question: 'Pourquoi ignorer la fréquence boost maximale comme argument principal ?',
        answer:
          'C’est un pic de courte durée, atteint sous conditions. Le rendement réel dépend de l’architecture, du refroidissement et de la charge.',
      },
      {
        question: 'Quand le CPU le moins cher suffit-il ?',
        answer:
          'Quand les tests montrent un écart imperceptible pour l’usage réel du client, ou quand l’argent est mieux investi dans le GPU, le SSD ou la RAM.',
      },
    ],
    rubric: [
      'Profil client écrit avec budget.',
      'Tableau de specs sourcé, sans arguments marketing.',
      'Trois usages documentés par des mesures.',
      'Comparatif en trois lignes par usage et recommandation assumée.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 6
  // -------------------------------------------------------------------------
  {
    week: 6,
    slug: 'lire-une-courbe-frametime',
    title: 'Atelier — Lire une courbe de frametime et localiser le goulot',
    brief:
      'Trois mesures, trois diagnostics : FPS moyens, 1 % low et frametime. Tu vas reproduire une saccade, la mesurer, puis localiser le composant responsable.',
    tools: [
      'CapFrameX, ou MSI Afterburner avec RivaTuner',
      'Un jeu installé',
      'Un chrono et un document de relevé',
    ],
    steps: [
      {
        title: 'Enregistrer des frames',
        task:
          'Lance deux sessions : 10 minutes en jeu solo, puis 10 minutes avec capture ou streaming. Enregistre les données avec l’outil choisi.',
        minutes: 15,
        checkpoint: 'Deux fichiers de mesure, avec durée et réglages identiques.',
      },
      {
        title: 'Relever les trois mesures',
        task:
          'Pour chaque session, note les FPS moyens, les 1 % low et le frametime maximal. Capture les courbes.',
        minutes: 20,
        checkpoint: 'Un tableau à deux colonnes (solo / capture) pour les trois mesures.',
      },
      {
        title: 'Reproduire trois conditions',
        task:
          'Fais varier un seul réglage à la fois : qualité des ombres, capture arrêtée, navigateur fermé. Observe l’effet sur le 1 % low, pas seulement sur la moyenne.',
        minutes: 20,
        checkpoint: 'Trois tests, une variable par test, avec la mesure correspondante.',
      },
      {
        title: 'Identifier le goulot',
        task:
          'Compare l’usage GPU et CPU, les températures et les fréquences pendant la saccade. Formule une conclusion argumentée : GPU, CPU, RAM ou logiciel.',
        minutes: 20,
        checkpoint:
          'La conclusion cite au moins deux indices qui la soutiennent.',
      },
      {
        title: 'Rédiger la fiche frametime',
        task:
          'Deux copies d’écran annotées et une conclusion en trois phrases. C’est le livrable de la semaine.',
        minutes: 15,
        checkpoint:
          'Un lecteur qui n’a pas fait les tests comprend la cause en lisant la fiche.',
      },
    ],
    clientDrill: {
      situation:
        'Un client dit : « Ma carte graphique est morte, ça saccade alors que j’ai 120 FPS affichés. »',
      exchange: [
        {
          speaker: 'client',
          text: 'La carte est morte : j’ai 120 FPS mais ça saccade.',
        },
        {
          speaker: 'technicien',
          text: 'Justement, si la moyenne est haute, la carte n’est peut-être pas en cause. Les saccades viennent souvent du 1 % low ou du frametime. Je vais enregistrer une session pour voir les pics.',
        },
        {
          speaker: 'client',
          text: 'Donc vous allez me vendre une carte plus chère ?',
        },
        {
          speaker: 'technicien',
          text: 'Pas avant d’avoir mesuré. Parfois fermer une application en arrière-plan ou ajuster un réglage suffit.',
        },
      ],
      pitfalls: [
        'Conclure sur les FPS moyens seuls.',
        'Comparer deux sessions avec des réglages différents.',
        'Attribuer une saccade au GPU sans regarder l’usage CPU.',
        'Oublier les températures et le throttling dans l’analyse.',
      ],
    },
    templates: [
      {
        title: 'Fiche frametime',
        fields: [
          'Jeu, réglages, résolution',
          'Durée de la session',
          'FPS moyens',
          '1 % low',
          'Frametime max',
          'Usage GPU / CPU',
          'Températures et fréquences',
          'Test(s) réalisé(s) et effet',
          'Conclusion en trois phrases',
        ],
      },
      {
        title: 'Grille des trois mesures',
        fields: [
          'Condition testée',
          'FPS moyens',
          '1 % low',
          'Saccade visible (oui/non)',
          'Variable changée',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Pourquoi les FPS moyens ne suffisent-ils pas ?',
        answer:
          'Une moyenne haute peut cacher des images très lentes. Le 1 % low et le frametime montrent la régularité, donc la sensation de fluidité.',
      },
      {
        question: 'À quoi reconnaît-on un goulot CPU ?',
        answer:
          'Le GPU n’est pas utilisé à fond, le CPU est proche de 100 % sur un ou deux cœurs, et baisser la qualité graphique n’améliore pas le 1 % low.',
      },
      {
        question: 'Différence entre frametime et latence réseau ?',
        answer:
          'Le frametime est le temps de production d’une image par la machine. La latence réseau est le délai d’aller-retour avec le serveur. Les deux peuvent saccader, mais ne se mesurent pas avec les mêmes outils.',
      },
    ],
    rubric: [
      'Deux sessions enregistrées, trois mesures relevées.',
      'Trois tests à variable unique, avec mesures comparables.',
      'Goulot identifié et argumenté par deux indices.',
      'Fiche frametime annotée et compréhensible sans les tests.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 7
  // -------------------------------------------------------------------------
  {
    week: 7,
    slug: 'montage-a-blanc',
    title: 'Atelier — Montage à blanc chronométré',
    brief:
      'Mante une machine hors boîtier d’abord, pour prouver qu’elle démarre avant de tout installer. Photos, pièges et checklist : le livrable est réutilisable.',
    tools: [
      'Carte mère, CPU, RAM, ventirad, alimentation',
      'Tournevis, bracelet antistatique, vis triées',
      'Manuel de la carte mère',
      'Téléphone ou appareil photo',
    ],
    steps: [
      {
        title: 'Préparer le poste de travail',
        task:
          'Surface propre et dégagée, vis triées, manuel ouvert, bracelet antistatique. Vérifie la présence de la pâte thermique et du support de ventirad compatible.',
        minutes: 10,
        checkpoint: 'Tout est à portée de main et aucune pièce ne traîne dans un sac.',
      },
      {
        title: 'Monter à blanc',
        task:
          'Installe CPU, RAM et ventirad sur la carte mère hors boîtier. Branche le 24 broches et le 8 broches d’alimentation. Ajoute le GPU seulement si le CPU n’a pas de graphique intégré.',
        minutes: 25,
        checkpoint: 'La machine est posée à plat, sans vis manquante, prête à démarrer.',
      },
      {
        title: 'Faire poster',
        task:
          'Branche l’écran et le clavier, démarre et entre dans le BIOS. Si rien ne s’affiche, applique le build minimal : une barrette, pas de GPU superflu, on ajoute un composant à la fois.',
        minutes: 20,
        checkpoint: 'Un affichage ou un diagnostic clair, avec la variable testée notée.',
      },
      {
        title: 'Documenter les pièges',
        task:
          'Photographie chaque étape clé. Note ce qui a résisté, ce que tu as failli casser, et les gestes à refaire différemment la prochaine fois.',
        minutes: 15,
        checkpoint: 'Au moins trois photos et trois pièges écrits.',
      },
      {
        title: 'Finaliser la checklist',
        task:
          'Une case par geste, trois états : vérifié, refait, à faire. Ajoute les points de contrôle électriques et la vérification visuelle finale.',
        minutes: 15,
        checkpoint:
          'La checklist permet à un autre technicien de reproduire le montage sans te demander.',
      },
    ],
    clientDrill: {
      situation:
        'Un client arrive à 17 h avec toutes les pièces et demande son PC monté pour le lendemain matin.',
      exchange: [
        {
          speaker: 'client',
          text: 'Vous pouvez me le monter ce soir ? J’en ai besoin demain.',
        },
        {
          speaker: 'technicien',
          text: 'Le montage et le premier démarrage prennent environ deux heures, plus les essais. Je peux viser demain en fin de matinée, mais pas ce soir sans risquer de bâcler les tests.',
        },
        {
          speaker: 'client',
          text: 'Vous ne pouvez pas aller plus vite ?',
        },
        {
          speaker: 'technicien',
          text: 'Aller plus vite, c’est sauter la vérification des branchements et le POST. En cas d’erreur, on repart de zéro. Je préfère vous livrer une machine testée demain.',
        },
      ],
      pitfalls: [
        'Promettre un délai que le montage ne permet pas.',
        'Installer la carte mère dans le boîtier avant le test à blanc.',
        'Forcer un connecteur qui ne rentre pas.',
        'Oublier les entretoises ou laisser une vis dans le boîtier.',
      ],
    },
    templates: [
      {
        title: 'Checklist de montage',
        fields: [
          'Poste préparé, EPI en place',
          'CPU orienté et verrouillé',
          'RAM dans les slots recommandés',
          'Ventirad fixé et pâte appliquée',
          'Alimentation 24 broches',
          'Alimentation CPU 8 broches',
          'GPU enfiché et alimenté',
          'Premier POST réussi',
          'Photos prises',
        ],
      },
      {
        title: 'Fiche de pièges',
        fields: [
          'Étape',
          'Ce qui a résisté',
          'Risque encouru',
          'Ce que je ferai autrement',
          'Photo de référence',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Dans quel ordre CPU, RAM et ventirad sur la carte mère ?',
        answer:
          'CPU d’abord, puis RAM, puis ventirad. Il est presque impossible d’installer la RAM après un gros ventirad.',
      },
      {
        question: 'Pourquoi monter à blanc avant le boîtier ?',
        answer:
          'Pour vérifier que la base fonctionne avant d’ajouter câbles et contraintes de place. Si ça ne démarre pas, il y a moins de causes possibles.',
      },
      {
        question: 'Que vérifier en premier si aucun affichage ?',
        answer:
          'La sortie vidéo utilisée (GPU ou carte mère), l’alimentation CPU, la RAM bien enfoncée, puis un build minimal avec une seule barrette.',
      },
    ],
    rubric: [
      'Montage à blanc terminé et premier POST obtenu.',
      'Trois photos et trois pièges documentés.',
      'Checklist en trois états, réutilisable.',
      'Délai annoncé cohérent avec un montage testé.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 8
  // -------------------------------------------------------------------------
  {
    week: 8,
    slug: 'arbre-demarrage',
    title: 'Atelier — Isoler une panne de démarrage avec un arbre de décision',
    brief:
      'Provoque deux pannes simples, isole-les avec un build minimal, puis transforme ta démarche en arbre de décision utilisable sur une vraie intervention.',
    tools: [
      'Un PC de test (ou une machine dont tu peux débrancher des éléments)',
      'Tournevis',
      'Éventuellement un buzzer ou une LED de diagnostic',
      'Feuilles ou outil de schéma',
    ],
    steps: [
      {
        title: 'Provoquer deux pannes',
        task:
          'Débranche un connecteur d’alimentation, puis mal enfonce une barrette de RAM (sans forcer). Note ce que tu observes : ventilateurs, LEDs, bips, écran.',
        minutes: 20,
        checkpoint: 'Deux pannes reproduites et décrites par leurs signaux visibles.',
      },
      {
        title: 'Faire un build minimal',
        task:
          'Garde carte mère, CPU, une barrette et alimentation. Démarre. Ajoute ensuite un composant à la fois, en notant ce que change chaque ajout.',
        minutes: 20,
        checkpoint:
          'Un tableau : composant ajouté, résultat, conclusion. Un seul ajout à la fois.',
      },
      {
        title: 'Lire les signaux',
        task:
          'Associe chaque état (aucune LED, LED DRAM, LED CPU, bips) à une famille de causes. Indique pour chaque signal le test suivant.',
        minutes: 15,
        checkpoint: 'Chaque signal observé renvoie à un test précis, pas à un remplacement.',
      },
      {
        title: 'clear CMOS et retester',
        task:
          'Efface la mémoire CMOS selon le manuel de la carte mère, puis redémarre. Documente l’effet et le moment où tu le fais (pas avant d’avoir observé).',
        minutes: 10,
        checkpoint: 'Le clear CMOS est justifié par une observation, pas fait au hasard.',
      },
      {
        title: 'Dessiner l’arbre de décision',
        task:
          'Une question par nœud, cinq niveaux maximum. Chaque branche finit par un test, une cause probable ou une action. C’est le livrable de la semaine.',
        minutes: 20,
        checkpoint:
          'L’arbre permet à quelqu’un d’autre de suivre la démarche sans toi.',
      },
    ],
    clientDrill: {
      situation:
        'Un client paniqué : « Mon PC ne s’allume plus du tout, j’ai un rendu demain matin, j’ai tout perdu. »',
      exchange: [
        {
          speaker: 'client',
          text: 'Il ne s’allume plus, j’ai tout perdu.',
        },
        {
          speaker: 'technicien',
          text: 'D’abord, rassure-toi pour les données : on ne touche pas au disque tant qu’on n’a pas compris la panne. Ensuite, je vais regarder les signaux : ventilos, LED, bips.',
        },
        {
          speaker: 'client',
          text: 'Vous allez changer la carte mère ?',
        },
        {
          speaker: 'technicien',
          text: 'Pas avant les tests. Un PC qui ne s’allume pas peut être une alimentation, une barrette mal enfoncée ou un réglage BIOS. On teste du plus simple au plus lourd.',
        },
      ],
      pitfalls: [
        'Remplacer une pièce sans avoir testé.',
        'Changer plusieurs éléments en même temps.',
        'Promettre la récupération des données avant de vérifier le disque.',
        'Inquiéter le client avec un diagnostic non établi.',
      ],
    },
    templates: [
      {
        title: 'Arbre de décision « le PC ne démarre pas »',
        fields: [
          'Question 1 : y a-t-il des ventilateurs / LEDs ?',
          'Si non : alimentation, câble, bouton',
          'Si oui : affichage ? bips ou LED de diagnostic ?',
          'Signal observé → test suivant',
          'Build minimal : composant ajouté → résultat',
          'Cause probable et action',
        ],
      },
      {
        title: 'Fiche d’isolation',
        fields: [
          'Symptôme de départ',
          'Test réalisé',
          'Résultat exact',
          'Hypothèse éliminée ou renforcée',
          'Prochain test',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Pourquoi ne jamais changer deux choses à la fois ?',
        answer:
          'Parce qu’on ne sait plus laquelle a produit le changement, ni si une correction a masqué une seconde panne. Une variable à la fois.',
      },
      {
        question: 'Qu’est-ce qu’un build minimal ?',
        answer:
          'Carte mère, CPU, une barrette et alimentation. On démarre avec le strict nécessaire puis on ajoute un composant par essai.',
      },
      {
        question: 'Que révèle une LED DRAM allumée ?',
        answer:
          'Le POST bloque probablement sur l’initialisation de la mémoire : barrette mal enfoncée, XMP instable ou slot défaillant. Le test suivant est la mémoire, pas le GPU.',
      },
    ],
    rubric: [
      'Deux pannes reproduites et décrites par leurs signaux.',
      'Build minimal documenté, un ajout à la fois.',
      'Arbre de décision à cinq niveaux maximum, chaque branche testable.',
      'Aucun remplacement proposé sans test préalable.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 9
  // -------------------------------------------------------------------------
  {
    week: 9,
    slug: 'protocole-memoire-stockage',
    title: 'Atelier — Protocole RAM et stockage, données d’abord',
    brief:
      'Une mémoire instable et un SSD absent se diagnostiquent dans un ordre précis, et jamais au prix des données. Tu vas construire et suivre ce protocole.',
    tools: [
      'Un PC de test et une barrette supplémentaire',
      'Clef USB MemTest86',
      'CrystalDiskInfo',
      'Câble SATA de rechange',
    ],
    steps: [
      {
        title: 'Lire la configuration mémoire',
        task:
          'Dans le BIOS, note les slots occupés, le mode dual channel et l’état XMP/EXPO. Vérifie que les barrettes sont dans les slots recommandés par le manuel.',
        minutes: 15,
        checkpoint:
          'Slots, mode et XMP écrits, avec la page du manuel qui le confirme.',
      },
      {
        title: 'Tester une barrette à la fois',
        task:
          'Lance MemTest86 avec une seule barrette, au moins deux passages. Note le nombre d’erreurs. Recommence avec l’autre barrette si tu en as une.',
        minutes: 25,
        checkpoint:
          'Un relevé par barrette : erreurs ou aucune, avec durée du test.',
      },
      {
        title: 'Reproduire un SSD absent',
        task:
          'Simule un conflit : SSD dans le slot M.2 partagé avec un port SATA, ou câble SATA débranché. Vérifie la détection dans le BIOS, puis corrige et revérifie.',
        minutes: 20,
        checkpoint:
          'La cause de l’absence est identifiée et la correction est vérifiée au redémarrage.',
      },
      {
        title: 'Sauvegarder et lire SMART',
        task:
          'Avant toute manipulation lourde, copie un dossier de test sur un support externe. Lis l’état SMART dans CrystalDiskInfo : santé, heures, secteurs réalloués.',
        minutes: 15,
        checkpoint:
          'Une sauvegarde vérifiée (fichiers ouverts depuis la copie) et un rapport SMART noté.',
      },
      {
        title: 'Rédiger la check-list',
        task:
          'Ordre des tests, critère de réussite, moment où l’on sauvegarde, moment où l’on s’arrête. C’est le livrable de la semaine.',
        minutes: 15,
        checkpoint:
          'La check-list protège explicitement les données avant chaque action risquée.',
      },
    ],
    clientDrill: {
      situation:
        'Un client refuse la sauvegarde : « Je n’ai pas le temps, réinstallez directement, mes fichiers ne sont pas importants. »',
      exchange: [
        {
          speaker: 'client',
          text: 'Réinstallez directement, ce n’est pas grave.',
        },
        {
          speaker: 'technicien',
          text: 'Je comprends l’urgence. Mais une réinstallation sur un disque mal détecté ne va pas forcément fonctionner, et elle peut rendre la récupération plus difficile. Je vous propose une copie des fichiers importants d’abord.',
        },
        {
          speaker: 'client',
          text: 'Et si la copie prend une heure ?',
        },
        {
          speaker: 'technicien',
          text: 'On peut copier seulement vos dossiers de cours. Une heure maintenant évite de perdre définitivement des documents en cas de mauvaise surprise.',
        },
      ],
      pitfalls: [
        'Réinstaller avant d’avoir vérifié la détection du disque.',
        'Promettre une récupération à 100 %.',
        'Dramatiser la perte de données pour forcer une sauvegarde.',
        'Tester la RAM avec XMP actif sans le noter.',
      ],
    },
    templates: [
      {
        title: 'Protocole mémoire',
        fields: [
          'Slots utilisés / recommandés',
          'Dual channel (oui/non)',
          'XMP ou EXPO (actif/inactif)',
          'Barrette testée',
          'Durée et passages MemTest86',
          'Erreurs relevées',
          'Conclusion',
        ],
      },
      {
        title: 'Protocole stockage',
        fields: [
          'Disque et type (SATA/NVMe)',
          'Slot ou port utilisé',
          'Conflit éventuel',
          'Détection BIOS (oui/non)',
          'Santé SMART et secteurs réalloués',
          'Sauvegarde faite avant manipulation (oui/non, où)',
          'Correction appliquée',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Qu’est-ce que le dual channel et pourquoi le vérifier ?',
        answer:
          'C’est l’usage de deux barrettes en parallèle, qui augmente la bande passante mémoire. Des barrettes mal placées ou une seule barrette peuvent réduire les performances et masquer un souci.',
      },
      {
        question: 'Combien de passages MemTest86 au minimum ?',
        answer:
          'Deux passages pour une première vérification. Une seule passe ne suffit pas à écarter une instabilité intermittente.',
      },
      {
        question: 'Pourquoi sauvegarder avant de toucher au disque ?',
        answer:
          'Parce que toute manipulation peut aggraver une panne latente. Une copie vérifiée est la seule protection réelle avant de continuer.',
      },
    ],
    rubric: [
      'Configuration mémoire relevée dans le BIOS.',
      'Une barrette testée par MemTest86, résultats notés.',
      'SSD absent reproduit puis corrigé et revérifié.',
      'Sauvegarde vérifiée et rapport SMART joints.',
      'Check-list qui protège les données avant chaque action risquée.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 10
  // -------------------------------------------------------------------------
  {
    week: 10,
    slug: 'marge-alimentation',
    title: 'Atelier — Calculer la marge d’alimentation et tester la stabilité',
    brief:
      'Une coupure sans écran bleu sous charge ne se diagnostique pas au hasard. Tu vas calculer la marge, relever le VRM et reproduire l’instabilité en changeant une variable à la fois.',
    tools: [
      'Un PC de test',
      'HWiNFO',
      'Un benchmark CPU et un benchmark GPU',
      'Une alimentation de remplacement si disponible',
    ],
    steps: [
      {
        title: 'Estimer la consommation',
        task:
          'Additionne le TDP du CPU, la consommation du GPU, environ 50 W pour la carte mère, les disques et les ventilateurs, puis ajoute 20 % de marge. Compare à l’alimentation installée.',
        minutes: 20,
        checkpoint: 'Un calcul écrit, avec la marge obtenue en watts et en pourcentage.',
      },
      {
        title: 'Relever VRM et alimentation sous charge',
        task:
          'Lance 15 minutes de charge combinée. Note la température VRM si HWiNFO la remonte, la puissance CPU et GPU, les fréquences et les éventuelles coupures.',
        minutes: 20,
        checkpoint:
          'Un relevé complet sous charge, avec la mention « coupure / pas de coupure ».',
      },
      {
        title: 'Reproduire l’instabilité',
        task:
          'Teste successivement : XMP désactivé, overclock CPU retiré, puis charge combinée. Observe si la coupure reste, disparaît ou devient un écran bleu. Une variable à la fois.',
        minutes: 15,
        checkpoint: 'Un journal de tests à variable unique, avec résultat pour chacun.',
      },
      {
        title: 'Tester une alimentation de remplacement',
        task:
          'Si tu as une alimentation de qualité supérieure, refais la même charge. Compare la stabilité et les tensions. Si tu n’en as pas, documente le test à réaliser chez le fournisseur.',
        minutes: 20,
        checkpoint:
          'Un test comparatif documenté, ou un protocole prêt à être exécuté.',
      },
      {
        title: 'Rédiger la fiche alimentation',
        task:
          'Marge calculée, températures, tests, correction proposée et impact sur la garantie. C’est le livrable de la semaine.',
        minutes: 15,
        checkpoint:
          'La fiche distingue clairement alimentation insuffisante, VRM faible, OC instable et RAM.',
      },
    ],
    clientDrill: {
      situation:
        'Un client demande : « Vous pouvez overclocker mon processeur pour gagner 5 FPS ? J’ai vu que c’était gratuit. »',
      exchange: [
        {
          speaker: 'client',
          text: 'Ça fait 5 FPS gratuits, non ?',
        },
        {
          speaker: 'technicien',
          text: 'Ce n’est pas vraiment gratuit : plus de chaleur, plus de consommation et parfois une stabilité dégradée. Ça peut aussi réduire la durée de vie de la machine.',
        },
        {
          speaker: 'client',
          text: 'Mais je veux ces 5 FPS.',
        },
        {
          speaker: 'technicien',
          text: 'Je peux d’abord vérifier si c’est un goulot CPU ou autre chose. Si l’overclock gagne si peu, mieux vaut un réglage logiciel ou aucune modification risquée pour la garantie.',
        },
      ],
      pitfalls: [
        'Promettre un gain sans mesure.',
        'Overclocker sans relever les températures.',
        'Attribuer une coupure au GPU sans vérifier l’alimentation et le VRM.',
        'Changer alimentation, XMP et OC en même temps.',
      ],
    },
    templates: [
      {
        title: 'Fiche alimentation et stabilité',
        fields: [
          'CPU et GPU',
          'Consommation estimée',
          'Marge calculée (W et %)',
          'Alimentation installée (marque, watts, 80+)',
          'Température VRM sous charge',
          'Tests réalisés et résultats',
          'Correction proposée',
          'Effet sur la garantie',
        ],
      },
      {
        title: 'Journal des tests',
        fields: [
          'Test',
          'Variable modifiée',
          'Durée',
          'Températures',
          'Résultat (stable / coupure / BSOD)',
          'Conclusion',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Quelle différence entre une coupure nette et un écran bleu ?',
        answer:
          'Une coupure nette oriente vers l’alimentation, le VRM ou une protection. Un écran bleu oriente vers la mémoire, le pilote ou une instabilité logicielle.',
      },
      {
        question: 'Pourquoi ajouter 20 % de marge ?',
        answer:
          'Pour absorber les pics, le vieillissement et les ajouts. Une alimentation constamment à 100 % chauffe, s’use et peut provoquer des coupures.',
      },
      {
        question: 'Que signifie un VRM très chaud sous charge ?',
        answer:
          'La carte mère travaille près de sa limite, souvent sur une carte d’entrée de gamme. La solution peut être un meilleur flux d’air, une limite de puissance ou une carte plus robuste.',
      },
    ],
    rubric: [
      'Consommation estimée et marge calculée.',
      'Relevé VRM et alimentation sous charge.',
      'Instabilité reproduite avec une variable à la fois.',
      'Fiche distinguant alimentation, VRM, OC et RAM.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 11
  // -------------------------------------------------------------------------
  {
    week: 11,
    slug: 'installation-maintenance-benchmark',
    title: 'Atelier — Installation propre, maintenance et benchmark avant/après',
    brief:
      'Une intervention complète, avec preuves : installation propre, vérification, maintenance et comparaison de performances mesurée trois fois.',
    tools: [
      'Un PC de test dont les données sont sauvegardées',
      'Une clef d’installation Windows',
      'Une connexion internet',
      'Un benchmark installé et un chrono',
    ],
    steps: [
      {
        title: 'Installer Windows proprement',
        task:
          'Installe depuis la clef, choisis la partition, puis installe les pilotes chipset et GPU avant les mises à jour. Ne branche pas de périphériques inutiles pendant l’installation.',
        minutes: 30,
        checkpoint:
          'Système démarré, pilotes installés, aucune erreur inexpliquée dans le gestionnaire de périphériques.',
      },
      {
        title: 'Vérifier la stabilité de base',
        task:
          'Utilise la machine 30 minutes : navigateur, logiciels de base, veille et redémarrage. Relève les températures et les événements d’erreur du journal Windows.',
        minutes: 20,
        checkpoint: 'Aucun écran bleu, aucun périphérique inconnu, journal relu.',
      },
      {
        title: 'Appliquer la routine de maintenance',
        task:
          'Nettoyage disque, gestion des programmes au démarrage, mises à jour, vérification de l’espace libre et sauvegarde. Note ce qui a été modifié.',
        minutes: 15,
        checkpoint: 'Une liste de modifications, avec l’effet attendu de chacune.',
      },
      {
        title: 'Benchmark avant/après',
        task:
          'Même test, même version, mêmes réglages : lance le benchmark trois fois et prends la médiane. Compare avant et après intervention.',
        minutes: 20,
        checkpoint:
          'Trois résultats par état, médiane calculée, conditions notées.',
      },
      {
        title: 'Rédiger le rapport d’intervention',
        task:
          'Ce qui a été fait, les chiffres, le résultat, la garantie et les conseils au client. C’est le livrable de la semaine.',
        minutes: 15,
        checkpoint:
          'Le client peut comprendre ce qui a changé sans connaître le jargon.',
      },
    ],
    clientDrill: {
      situation:
        'Un client rappelle : « Depuis votre intervention, mon PC est plus lent, vous avez cassé quelque chose. »',
      exchange: [
        {
          speaker: 'client',
          text: 'Vous avez cassé mon PC, il est plus lent qu’avant.',
        },
        {
          speaker: 'technicien',
          text: 'Je prends la remarque au sérieux. J’ai mes relevés avant intervention ; je vérifie les températures, les programmes au démarrage et un test identique pour comparer.',
        },
        {
          speaker: 'client',
          text: 'Vous allez encore me facturer ?',
        },
        {
          speaker: 'technicien',
          text: 'La vérification d’une intervention est incluse. Si j’ai introduit un problème, je le corrige. Si c’est une autre cause, je vous explique avant toute action.',
        },
      ],
      pitfalls: [
        'Répondre « ce n’est pas moi » sans relever les mesures.',
        'Comparer deux benchmarks avec des versions différentes.',
        'Oublier de sauvegarder avant installation.',
        'Facturer une vérification de son propre travail sans prévenir.',
      ],
    },
    templates: [
      {
        title: 'Rapport d’installation',
        fields: [
          'Machine et date',
          'Sauvegarde faite avant installation',
          'Version de Windows',
          'Pilotes installés',
          'Périphériques signalés',
          'Maintenance réalisée',
          'Benchmark avant / après (médiane de 3)',
          'Conseils et garantie',
        ],
      },
      {
        title: 'Journal de benchmark',
        fields: [
          'Test et version',
          'Réglages',
          'Run 1 / 2 / 3',
          'Médiane',
          'Températures et fréquences',
          'Conditions (date, charge)',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Pourquoi lancer un benchmark trois fois ?',
        answer:
          'Pour réduire l’effet d’un passage atypique et utiliser la médiane. Un seul résultat n’est pas une preuve reproductible.',
      },
      {
        question: 'Pourquoi installer les pilotes avant les mises à jour ?',
        answer:
          'Les pilotes chipset et GPU assurent un fonctionnement stable ; les mises à jour sont ensuite appliquées sur une base saine et testée.',
      },
      {
        question: 'Que fait-on des données avant une installation ?',
        answer:
          'On les sauvegarde et on vérifie la sauvegarde. Une installation propre efface la partition choisie.',
      },
    ],
    rubric: [
      'Installation propre et pilotes installés.',
      'Vérification de stabilité et journal relu.',
      'Benchmark en trois passages, médiane avant/après.',
      'Rapport d’intervention compréhensible par le client.',
    ],
  },
  // -------------------------------------------------------------------------
  // Semaine 12
  // -------------------------------------------------------------------------
  {
    week: 12,
    slug: 'trois-interventions',
    title: 'Atelier — Trois interventions complètes, comme en SAV',
    brief:
      'Le capstone : trois études de cas traitées comme de vraies interventions, avec tests limités, cause racine, solution et restitution client.',
    tools: [
      'Les trois études de cas du parcours',
      'Les gabarits de fiche d’intervention',
      'Un chrono',
      'Les cours et scénarios pour vérifier après coup',
    ],
    steps: [
      {
        title: 'Planifier les trois cas',
        task:
          'Lis les trois énoncés et écris, avant de commencer, les cinq tests maximum que tu feras par cas, dans l’ordre. Ne regarde pas le diagnostic attendu.',
        minutes: 15,
        checkpoint: 'Trois plans de cinq tests, écrits avant toute analyse.',
      },
      {
        title: 'Traiter le cas 1',
        task:
          'Le PC qui redémarre en jeu. Suis ton plan, note chaque observation et chaque hypothèse éliminée. Termine par une cause racine et une solution chiffrée.',
        minutes: 25,
        checkpoint: 'Une fiche complète, avec les hypothèses écartées et pourquoi.',
      },
      {
        title: 'Traiter le cas 2',
        task:
          'L’écran noir au premier démarrage. Même méthode, et rédige aussi la phrase que tu dirais au client pour expliquer ce qui s’est réellement passé.',
        minutes: 25,
        checkpoint: 'Fiche complète, plus une explication client en trois phrases.',
      },
      {
        title: 'Traiter le cas 3',
        task:
          'Le SSD non détecté avec un rendu dans 48 heures. Priorité aux données, tests ordonnés, cause probable et solution.',
        minutes: 25,
        checkpoint: 'La sauvegarde apparaît avant toute manipulation risquée.',
      },
      {
        title: 'Finaliser les fiches',
        task:
          'Une page par cas, comparaison avec le diagnostic attendu, et une ligne « ce que je referais pareil / différemment ». C’est le livrable final du parcours.',
        minutes: 20,
        checkpoint:
          'Trois fiches propres, montrables à un employeur, avec auto-évaluation.',
      },
    ],
    clientDrill: {
      situation:
        'À la restitution, un client mécontent : « Vous avez passé deux heures et ça coûte plus cher que le devis. »',
      exchange: [
        {
          speaker: 'client',
          text: 'C’est plus cher que le devis, vous vous êtes moqué de moi.',
        },
        {
          speaker: 'technicien',
          text: 'Je comprends. Le devis couvrait le diagnostic initial. Ensuite, un test supplémentaire a été nécessaire pour éviter de remplacer la mauvaise pièce. Je vous montre le détail ligne par ligne.',
        },
        {
          speaker: 'client',
          text: 'Et si je refuse de payer ?',
        },
        {
          speaker: 'technicien',
          text: 'On regarde ensemble ce qui était prévu et ce qui a changé. Si une ligne n’a pas été validée avec vous, on la retire. Le reste correspond à l’intervention réalisée.',
        },
      ],
      pitfalls: [
        'Se justifier avec du jargon technique.',
        'Facturer un test non annoncé sans explication.',
        'Promettre la récupération des données avant vérification.',
        'Terminer sans expliquer l’état de la machine ni les conseils de suivi.',
      ],
    },
    templates: [
      {
        title: 'Fiche d’intervention',
        fields: [
          'Client et date',
          'Symptôme d’entrée',
          'Hypothèses classées',
          'Tests réalisés (5 maximum)',
          'Observations et hypothèses éliminées',
          'Cause racine',
          'Solution appliquée',
          'Explication client',
          'Suivi et garantie',
        ],
      },
      {
        title: 'Procès-verbal de restitution',
        fields: [
          'Ce qui a été constaté',
          'Ce qui a été fait',
          'Ce qui n’a pas été fait et pourquoi',
          'Risques restants',
          'Conseils pour éviter la récidive',
          'Accord du client',
        ],
      },
    ],
    selfCheck: [
      {
        question: 'Pourquoi commencer par le test le moins intrusif ?',
        answer:
          'Parce qu’il élimine des causes sans risque pour les données ni pour le matériel. On augmente l’intrusivité seulement si nécessaire.',
      },
      {
        question: 'Comment annoncer une mauvaise nouvelle à un client ?',
        answer:
          'D’abord les faits constatés, puis ce que ça implique, puis les options. Sans jargon, sans dramatiser, et sans promettre ce qui n’est pas garanti.',
      },
      {
        question: 'Quand arrêter les tests et facturer ?',
        answer:
          'Quand la cause racine est identifiée ou que le prochain test dépasse ce qui a été validé. On explique alors le choix et le coût avant de continuer.',
      },
    ],
    rubric: [
      'Trois plans de tests écrits avant analyse.',
      'Trois fiches d’intervention complètes, avec cause racine.',
      'Une explication client par cas, en langage simple.',
      'Auto-évaluation honnête, referais pareil / différemment.',
    ],
  },
];

const ATELIER_BY_WEEK = new Map(SAV_ATELIERS.map((atelier) => [atelier.week, atelier]));

export function atelierForWeek(week: number): SAVAtelier | undefined {
  return ATELIER_BY_WEEK.get(week);
}

/** Durée totale de travail de l’atelier, en minutes. */
export function atelierMinutes(atelier: SAVAtelier): number {
  return atelier.steps.reduce((total, step) => total + step.minutes, 0);
}
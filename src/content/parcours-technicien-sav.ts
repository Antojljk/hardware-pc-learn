// =============================================================================
// Parcours « Technicien SAV en 12 semaines »
// =============================================================================
// Le catalogue (47 cours, 4 parcours) est réorganisé en un
// programme métier de 12 semaines. Chaque semaine combine :
//   - des cours existants (slugs de src/content/courses.ts),
//   - un atelier pratique,
//   - un angle relation client,
//   - un livrable concret,
//   - éventuellement un scénario de diagnostic et un examen blanc.
//
// Aucun cours n'est dupliqué : ce fichier ne fait que référencer les slugs.
// Pour vérifier la couverture : SAV_COURSE_SLUGS doit contenir les 47 cours.
// =============================================================================

import { COURSES, type Course } from './courses';

/** Une étape concrète du plan de la semaine (durée en minutes). */
export type SAVWeeklyStep = {
  label: string;
  detail: string;
  minutes: number;
};

export type SAVModule = {
  week: number;
  slug: string;
  title: string;
  objective: string;
  courseSlugs: string[];
  diagnosticSlugs: string[];
  examSlug?: string;
  practice: string;
  clientSkill: string;
  deliverable: string;
  /** Travail guidé de la semaine : 4 étapes, 2 h 30 à 3 h au total. */
  weeklyPlan: SAVWeeklyStep[];
};

export type SAVCaseStudy = {
  slug: string;
  title: string;
  level: 'intermediaire' | 'avance' | 'expert';
  context: string;
  symptoms: string[];
  mission: string;
  clues: string[];
  expectedDiagnosis: string;
  expectedSolution: string;
  skills: string[];
  clientAngle: string;
  diagnosticSlug: string;
};

export const SAV_MODULES: SAVModule[] = [
  {
    week: 1,
    slug: 'metier-et-machine',
    title: 'Le métier de technicien et la machine',
    objective:
      "Comprendre ce qu'un technicien SAV vend réellement : un diagnostic, une intervention et une explication. Savoir ce qui se passe dans un PC avant de toucher au moindre composant.",
    courseSlugs: ['comment-fonctionne-un-ordinateur', 'peripheriques'],
    diagnosticSlugs: [],
    practice:
      "Choisis trois pannes réelles (forum, avis, entourage) et reformule chacune en trois phrases : symptôme observable, question à poser au client, première hypothèse.",
    clientSkill:
      "Accueillir une demande, écouter sans interrompre, reformuler la panne avec les mots du client.",
    deliverable: "Une fiche d'accueil de panne utilisable dès le premier rendez-vous.",
    weeklyPlan: [
      {
        label: 'Lire « Comment fonctionne un ordinateur »',
        detail:
          'Note les cinq étapes entre l’appui sur le bouton et l’affichage du bureau.',
        minutes: 45,
      },
      {
        label: 'Lire « Les périphériques »',
        detail:
          'Repère l’entrée, la sortie et le stockage, et l’erreur typique de chaque famille.',
        minutes: 30,
      },
      {
        label: 'Atelier : trois pannes reformulées',
        detail:
          'Applique la méthode : symptôme observable, question au client, première hypothèse.',
        minutes: 45,
      },
      {
        label: 'Rédiger la fiche d’accueil',
        detail: 'Remplis ta fiche sur une vraie demande et fais-la relire à quelqu’un.',
        minutes: 30,
      },
    ],
  },
  {
    week: 2,
    slug: 'identifier-les-composants',
    title: 'Identifier les composants et leur rôle',
    objective:
      "Reconnaître CPU, GPU, RAM et stockage sur une machine réelle, et expliquer leur rôle sans jargon. Poser les bases du vocabulaire utilisé pendant tout le parcours.",
    courseSlugs: ['cpu', 'gpu', 'ram', 'stockage'],
    diagnosticSlugs: [],
    practice:
      "Ouvre un PC (ou une photo haute résolution) et nomme chaque composant. Écris pour chacun une phrase de rôle et une panne typique.",
    clientSkill:
      "Expliquer un composant à quelqu'un qui n'y connaît rien, sans se moquer de sa question.",
    deliverable: "Une fiche composants avec photo, rôle et panne typique.",
    weeklyPlan: [
      {
        label: 'Lire CPU et GPU',
        detail:
          'Comprends le rôle de chaque puce et retiens les deux erreurs de vocabulaire à éviter.',
        minutes: 80,
      },
      {
        label: 'Lire RAM et stockage',
        detail:
          'Distingue mémoire vive et disque, puis note pourquoi la RAM se remplace si souvent.',
        minutes: 60,
      },
      {
        label: 'Atelier : nommer les composants',
        detail:
          'Ouvre un PC (ou une photo nette) et nomme chaque pièce à voix haute sans hésiter.',
        minutes: 20,
      },
      {
        label: 'Compléter la fiche composants',
        detail: 'Une photo, un rôle, une panne typique par composant.',
        minutes: 20,
      },
    ],
  },
  {
    week: 3,
    slug: 'plateforme',
    title: 'La plateforme : carte mère, chipset, boîtier, alimentation',
    objective:
      "Comprendre comment les composants communiquent et ce qui rend une configuration cohérente : socket, chipset, format, connecteurs et puissance.",
    courseSlugs: ['carte-mere', 'chipsets', 'boitier', 'alimentation'],
    diagnosticSlugs: [],
    practice:
      "Prends deux configurations du commerce et vérifie socket, chipset, format de carte mère, dimensions du boîtier et puissance de l'alimentation. Note ce qui ne rentre pas.",
    clientSkill:
      "Éviter de promettre une compatibilité sans l'avoir vérifiée ; expliquer un refus de devis.",
    deliverable: "Une fiche de compatibilité en cinq lignes.",
    weeklyPlan: [
      {
        label: 'Lire carte mère et chipset',
        detail:
          'Comprends le socket, le format et le rôle du chipset dans la communication entre pièces.',
        minutes: 75,
      },
      {
        label: 'Lire boîtier et alimentation',
        detail:
          'Relie dimensions, flux d’air et puissance : ce qui fait qu’une configuration tient ensemble.',
        minutes: 45,
      },
      {
        label: 'Atelier : vérifier une configuration',
        detail:
          'Prends deux configurations du commerce et coche socket, format, boîtier et puissance.',
        minutes: 40,
      },
      {
        label: 'Rédiger la fiche compatibilité',
        detail: 'Cinq lignes : ce qui est compatible, ce qui ne l’est pas, et pourquoi.',
        minutes: 20,
      },
    ],
  },
  {
    week: 4,
    slug: 'refroidissement',
    title: 'Refroidir et stabiliser la machine',
    objective:
      "Relier température, bruit et performances. Savoir quand un throttling est normal, quand il est un symptôme, et ce qu'on peut corriger sans changer tout le PC.",
    courseSlugs: ['refroidissement', 'thermal-throttling'],
    diagnosticSlugs: ['surchauffe-cpu', 'gpu-chaud'],
    examSlug: 'examen-debutant',
    practice:
      "Traite les deux scénarios de diagnostic thermique. Pour chacun, propose un plan d'action ordonné du moins coûteux au plus coûteux.",
    clientSkill:
      "Expliquer une limite thermique sans inquiéter, et proposer une solution proportionnée.",
    deliverable: "Un rapport thermique simple : relevés, cause probable, action proposée.",
    weeklyPlan: [
      {
        label: 'Lire refroidissement et throttling',
        detail:
          'Comprends quand une chaleur est normale, quand elle est un symptôme, et ce qu’on peut corriger.',
        minutes: 40,
      },
      {
        label: 'Traiter les deux diagnostics thermiques',
        detail:
          'Surchauffe CPU et GPU chaud : plan d’action du moins coûteux au plus coûteux.',
        minutes: 50,
      },
      {
        label: 'Passer l’examen débutant',
        detail:
          'Fais-le sans notes, puis relis seulement les questions ratées.',
        minutes: 50,
      },
      {
        label: 'Rédiger le rapport thermique',
        detail: 'Relevés, cause probable, action proposée — une page maximum.',
        minutes: 30,
      },
    ],
  },
  {
    week: 5,
    slug: 'architecture-cpu',
    title: 'Architecture CPU : lire les specs sans se tromper',
    objective:
      "Comprendre cœurs, threads, fréquences, cache et interconnexions pour comparer deux processeurs sur des critères utiles au client, pas sur des chiffres marketing.",
    courseSlugs: [
      'architecture-cpu',
      'zen-architecture',
      'infinity-fabric',
      'cache',
      'frequences-cpu',
      'coeurs-threads',
    ],
    diagnosticSlugs: [],
    practice:
      "Compare deux CPU du catalogue et explique trois différences qui changent réellement l'usage (jeu, bureautique, création).",
    clientSkill:
      "Conseiller un achat honnête : dire quand un CPU moins cher suffit.",
    deliverable: "Un comparatif CPU en trois lignes, orienté usage.",
    weeklyPlan: [
      {
        label: 'Lire architecture CPU, Zen et Infinity Fabric',
        detail:
          'Comprends les cœurs, les chiplets et le lien entre le CPU et le reste de la carte.',
        minutes: 90,
      },
      {
        label: 'Lire cache, fréquences et cœurs/threads',
        detail:
          'Apprends à lire une fiche technique sans tomber dans les chiffres marketing.',
        minutes: 45,
      },
      {
        label: 'Atelier : comparer deux CPU',
        detail:
          'Choisis deux modèles et note trois différences qui changent vraiment l’usage.',
        minutes: 20,
      },
      {
        label: 'Écrire le comparatif',
        detail: 'Trois lignes orientées usage : jeu, bureautique, création.',
        minutes: 20,
      },
    ],
  },
  {
    week: 6,
    slug: 'architecture-gpu',
    title: 'Architecture GPU, VRAM et fluidité',
    objective:
      "Distinguer puissance GPU, quantité de VRAM, bottleneck et frametime. Savoir expliquer pourquoi un jeu saccade même quand les FPS moyens semblent bons.",
    courseSlugs: ['architectures-gpu', 'vram', 'bottleneck', 'frametime'],
    diagnosticSlugs: ['performances-faibles'],
    practice:
      "Analyse une courbe de frametime et identifie si le problème vient du CPU, du GPU, de la RAM ou du logiciel.",
    clientSkill:
      "Expliquer la différence entre FPS moyens, 1 % low et frametime avec des mots simples.",
    deliverable: "Une fiche de lecture frametime et bottleneck.",
    weeklyPlan: [
      {
        label: 'Lire architectures GPU et VRAM',
        detail:
          'Comprends ce que contient une carte graphique et pourquoi la VRAM limite les textures.',
        minutes: 70,
      },
      {
        label: 'Lire bottleneck et frametime',
        detail:
          'Distingue FPS moyens, 1 % low et saccades : trois mesures, trois diagnostics.',
        minutes: 45,
      },
      {
        label: 'Traiter le diagnostic « performances faibles »',
        detail:
          'Isoler CPU, GPU, RAM ou logiciel dans une courbe et justifier ton choix.',
        minutes: 45,
      },
      {
        label: 'Rédiger la fiche frametime',
        detail: 'Deux copies d’écran annotées et une conclusion en trois phrases.',
        minutes: 20,
      },
    ],
  },
  {
    week: 7,
    slug: 'montage',
    title: 'Monter un PC de A à Z',
    objective:
      "Assembler une machine propre, câblée et documentée. Comprendre les erreurs de montage qui provoquent ensuite des pannes difficiles à diagnostiquer.",
    courseSlugs: ['montage-complet', 'remplacement-composants', 'pcie', 'pcie-lanes-bifurcation'],
    diagnosticSlugs: [],
    practice:
      "Réalise un montage (ou un montage à blanc hors boîtier) en suivant une checklist. Photographie chaque étape et note les pièges rencontrés.",
    clientSkill:
      "Annoncer un délai de montage réaliste et les risques de casse ou d'incompatibilité.",
    deliverable: "Une checklist de montage avec photos et points de contrôle.",
    weeklyPlan: [
      {
        label: 'Lire montage complet et remplacement de composants',
        detail:
          'Suis l’ordre d’assemblage et note les gestes qui évitent l’électricité statique et la casse.',
        minutes: 75,
      },
      {
        label: 'Lire PCIe, lanes et bifurcation',
        detail:
          'Comprends pourquoi un slot M.2 peut désactiver un port SATA.',
        minutes: 60,
      },
      {
        label: 'Atelier : monter une machine',
        detail:
          'Monte le PC (ou à blanc) avec photos à chaque étape et note les pièges.',
        minutes: 25,
      },
      {
        label: 'Finaliser la checklist',
        detail: 'Une case par étape : vérifié, à vérifier, refaire.',
        minutes: 20,
      },
    ],
  },
  {
    week: 8,
    slug: 'demarrage-post-bios',
    title: 'Démarrage, POST et BIOS/UEFI',
    objective:
      "Savoir ce qui se passe entre l'appui sur le bouton et l'affichage du système. Utiliser codes, LED et build minimal pour isoler une panne de démarrage.",
    courseSlugs: ['bios-uefi', 'post-codes-erreur'],
    diagnosticSlugs: ['ecran-noir', 'pc-mort'],
    examSlug: 'examen-assembleur',
    practice:
      "Reproduis un POST qui ne passe pas, puis isole la cause avec un build minimal (carte mère, CPU, une barrette, GPU).",
    clientSkill:
      "Rassurer un client dont le PC ne démarre plus et expliquer pourquoi on teste avant de remplacer.",
    deliverable: "Un arbre de décision « le PC ne démarre pas ».",
    weeklyPlan: [
      {
        label: 'Lire BIOS/UEFI et codes POST',
        detail:
          'Retiens ce qui se passe entre le bouton et l’affichage, et comment lire les signaux.',
        minutes: 40,
      },
      {
        label: 'Traiter écran noir et PC mort',
        detail:
          'Isole la panne avec un build minimal : carte mère, CPU, une barrette, GPU.',
        minutes: 50,
      },
      {
        label: 'Passer l’examen assembleur',
        detail: 'Fais-le en conditions réelles, sans rouvrir le cours pendant l’épreuve.',
        minutes: 50,
      },
      {
        label: 'Dessiner l’arbre de décision',
        detail: 'Une question, un test, une conclusion par branche. Cinq étapes maximum.',
        minutes: 30,
      },
    ],
  },
  {
    week: 9,
    slug: 'ram-et-stockage',
    title: 'RAM et stockage : les pannes silencieuses',
    objective:
      "Diagnostiquer une instabilité mémoire ou un SSD non détecté, sans réinstaller Windows par réflexe. Comprendre dual channel, XMP, lanes M.2 et compatibilité.",
    courseSlugs: ['ddr4-vs-ddr5', 'nvme-vs-sata', 'problemes-ram', 'problemes-stockage'],
    diagnosticSlugs: ['ram-instable', 'ssd-non-detecte', 'bsod-frequent'],
    practice:
      "Teste une barrette à la fois, vérifie le dual channel et diagnostique un SSD absent du BIOS. Documente chaque étape.",
    clientSkill:
      "Parler de perte de données sans dramatiser, et proposer une sauvegarde avant toute manipulation.",
    deliverable: "Une check-list mémoire et stockage avec tests ordonnés.",
    weeklyPlan: [
      {
        label: 'Lire DDR4/DDR5 et NVMe/SATA',
        detail:
          'Comprends dual channel, XMP, lanes M.2 et ce qui change vraiment en usage réel.',
        minutes: 70,
      },
      {
        label: 'Lire pannes RAM et stockage',
        detail:
          'Reconnais une instabilité mémoire et un SSD absent avant de réinstaller Windows.',
        minutes: 60,
      },
      {
        label: 'Traiter les trois diagnostics',
        detail:
          'RAM instable, SSD non détecté, BSOD fréquent : un test à la fois, du moins intrusif au plus intrusif.',
        minutes: 30,
      },
      {
        label: 'Rédiger la check-list',
        detail: 'Ordre des tests, critère de réussite, moment où l’on sauvegarde.',
        minutes: 20,
      },
    ],
  },
  {
    week: 10,
    slug: 'alimentation-vrm',
    title: 'Alimentation, VRM et stabilité sous charge',
    objective:
      "Comprendre pourquoi un PC redémarre en charge sans BSOD. Différencier une alimentation insuffisante, un VRM faible, un OC instable et un problème de RAM.",
    courseSlugs: ['vrm-intro', 'vrm-phases', 'power-limits', 'alimentation-defaillante', 'overclocking'],
    diagnosticSlugs: ['redemarrages-aleatoires'],
    practice:
      "Calcule la marge d'alimentation d'une configuration et repère un VRM faible sur une carte mère d'entrée de gamme. Propose une correction réaliste.",
    clientSkill:
      "Refuser un overclock risqué et proposer une alternative qui protège la garantie.",
    deliverable: "Une fiche « alimentation et stabilité » avec calcul de marge.",
    weeklyPlan: [
      {
        label: 'Lire VRM, phases et limites de puissance',
        detail:
          'Comprends pourquoi une carte mère d’entrée de gamme peut être le vrai coupable.',
        minutes: 85,
      },
      {
        label: 'Lire alimentation défaillante et overclocking',
        detail:
          'Distingue une alimentation insuffisante, un VRM faible, un OC instable et la RAM.',
        minutes: 30,
      },
      {
        label: 'Traiter le diagnostic redémarrages',
        detail:
          'Une coupure sans BSOD sous charge : classe tes hypothèses et propose deux tests.',
        minutes: 40,
      },
      {
        label: 'Calculer la marge d’alimentation',
        detail: 'Puissance consommée, marge de sécurité, correction proposée au client.',
        minutes: 25,
      },
    ],
  },
  {
    week: 11,
    slug: 'systeme-maintenance-mesure',
    title: 'Système, affichage et mesure',
    objective:
      "Installer proprement un système, entretenir une machine et mesurer ses performances. Diagnostiquer les problèmes GPU et produire des chiffres fiables.",
    courseSlugs: [
      'installation-windows',
      'ecrans-bleus-bsod',
      'pilotes-conflits',
      'windows-lent-malwares',
      'problemes-gpu',
      'maintenance-preventive',
      'benchmarks-fiables',
    ],
    diagnosticSlugs: ['artefacts-gpu'],
    practice:
      "Installe Windows, applique une routine de maintenance, puis produis un rapport de benchmark reproductible avant/après.",
    clientSkill:
      "Restituer une intervention avec des preuves, facturer sans surpromettre, expliquer la garantie.",
    deliverable: "Un rapport d'installation et de maintenance prêt à remettre au client.",
    weeklyPlan: [
      {
        label: 'Lire installation Windows, BSOD et pilotes',
        detail:
          'Installe proprement : support, pilotes, mises à jour, et les erreurs qui cassent tout.',
        minutes: 100,
      },
      {
        label: 'Lire entretien et performance',
        detail:
          'Windows lent, malwares, maintenance préventive : ce qu’on vérifie en dix minutes.',
        minutes: 30,
      },
      {
        label: 'Traiter artefacts GPU et benchmarks',
        detail:
          'Diagnostique les artefacts, puis produis un benchmark avant/après reproductible.',
        minutes: 30,
      },
      {
        label: 'Rédiger le rapport d’intervention',
        detail: 'Ce qui a été fait, mesures, résultat, garantie et conseils au client.',
        minutes: 20,
      },
    ],
  },
  {
    week: 12,
    slug: 'capstone-relation-client',
    title: 'Diagnostic final, relation client et restitution',
    objective:
      "Mobiliser tout le parcours sur trois interventions complètes. Rédiger une fiche d'intervention, expliquer la panne au client et passer l'examen technicien.",
    courseSlugs: [
      'methode-diagnostic',
      'accueil-et-fiche-intervention',
      'expliquer-une-panne-client-mecontent',
    ],
    diagnosticSlugs: [
      'ecran-noir',
      'redemarrages-aleatoires',
      'ssd-non-detecte',
      'ram-instable',
      'performances-faibles',
    ],
    examSlug: 'examen-technicien',
    practice:
      "Traite les trois études de cas ci-dessous comme de vraies interventions : diagnostic ordonné, tests limités, cause racine, solution et explication client.",
    clientSkill:
      "Gérer un client pressé ou mécontent, annoncer une mauvaise nouvelle et clôturer l'intervention.",
    deliverable: "Trois fiches d'intervention complètes + résultat de l'examen technicien.",
    weeklyPlan: [
      {
        label: 'Lire méthode, accueil et gestion client mécontent',
        detail:
          'Les trois derniers cours : méthode de diagnostic, fiche d’intervention, explication d’une panne difficile.',
        minutes: 45,
      },
      {
        label: 'Traiter les trois études de cas',
        detail:
          'Diagnostic ordonné, cinq tests maximum, cause racine, solution et explication client.',
        minutes: 80,
      },
      {
        label: 'Passer l’examen technicien',
        detail: 'L’épreuve finale du parcours : mobilise tout ce que tu as appris.',
        minutes: 30,
      },
      {
        label: 'Finaliser les trois fiches d’intervention',
        detail: 'Une fiche propre par cas, prête à être montrée à un employeur.',
        minutes: 25,
      },
    ],
  },
];

export const SAV_CASES: SAVCaseStudy[] = [
  {
    slug: 'redemarrages-en-jeu',
    title: 'Le PC gaming qui redémarre en jeu',
    level: 'avance',
    context:
      "Un client apporte un PC monté il y a 18 mois. Il redémarre net après 20 à 30 minutes de jeu, sans écran bleu. Il est convaincu que le GPU est mort et veut le remplacer.",
    symptoms: [
      "Coupure nette sous charge, aucun BSOD",
      "Redémarrage reproductible en jeu et en benchmark",
      "Fonctionne normalement en bureautique",
    ],
    mission:
      "Rédige une fiche d'intervention : hypothèses classées, cinq tests maximum, décision finale et explication au client.",
    clues: [
      "Alimentation 550 W 80+ Bronze, RTX 3070, i5-12400F",
      "Une seule barrette de 16 Go (single channel)",
      "CPU 78 °C, GPU 80 °C, VRM 105 °C relevés par le client sous HWiNFO",
      "Aucun événement BSOD dans l'Observateur d'événements",
    ],
    expectedDiagnosis:
      "Coupure d'alimentation sous charge : alimentation proche de sa limite, VRM chaud et RAM en single channel. Une coupure sans BSOD oriente vers l'alimentation ou le VRM, pas vers le GPU.",
    expectedSolution:
      "Tester une alimentation de 650–750 W de qualité, ajouter une barrette identique pour le dual channel, améliorer l'airflow et désactiver XMP pour isoler. Ne remplacer le GPU qu'après preuve de défaillance.",
    skills: ['redemarrages-aleatoires', 'vrm', 'alimentation', 'bottleneck'],
    clientAngle:
      "Expliquer que le GPU n'est pas forcément coupable et justifier le test de l'alimentation avant tout achat.",
    diagnosticSlug: 'redemarrages-aleatoires',
  },
  {
    slug: 'ecran-noir-premier-demarrage',
    title: "Écran noir au premier démarrage d'un montage",
    level: 'intermediaire',
    context:
      "Un client a monté son PC lui-même. Les ventilateurs et les LEDs s'allument, mais l'écran reste noir. Il a déjà réinstallé Windows sans succès et a commandé un nouveau GPU.",
    symptoms: [
      "Aucun affichage, aucun bip",
      "Ventilateurs et LEDs actifs",
      "Écran branché en HDMI puis en VGA",
    ],
    mission:
      "Écris une séquence de vérification en cinq étapes maximum, puis explique au client ce qui s'est réellement passé.",
    clues: [
      "Câble HDMI branché sur la carte mère, CPU sans iGPU",
      "GPU alimenté et correctement enfiché",
      "RAM dans les slots A1/B1, manuel recommandant A2/B2",
      "Écran réglé sur l'entrée VGA",
    ],
    expectedDiagnosis:
      "La sortie vidéo utilisée est inactive car le CPU n'a pas de GPU intégré. La RAM en A1/B1 ne bloque pas l'affichage mais dégrade les performances. L'écran est sur la mauvaise entrée.",
    expectedSolution:
      "Brancher le câble sur le GPU, sélectionner HDMI sur l'écran, déplacer la RAM en A2/B2, faire un clear CMOS puis retester. Annuler la commande du GPU si possible.",
    skills: ['ecran-noir', 'post', 'montage', 'ram'],
    clientAngle:
      "Faire verbaliser ce qui a été changé, sans culpabiliser, et expliquer chaque geste.",
    diagnosticSlug: 'ecran-noir',
  },
  {
    slug: 'ssd-absent-sauver-les-donnees',
    title: 'SSD NVMe non détecté : sauver les données avant tout',
    level: 'expert',
    context:
      "Un étudiant apporte un PC qui ne détecte plus son SSD NVMe. Un mémoire est à rendre dans 48 heures. Il demande « juste » une réinstallation de Windows.",
    symptoms: [
      "SSD absent du BIOS et de Windows",
      "PC stable par ailleurs, aucun bruit suspect",
      "Une carte SATA est branchée dans la machine",
    ],
    mission:
      "Rédige un plan d'intervention qui protège les données, explique le vrai problème et évite une réinstallation inutile.",
    clues: [
      "Carte mère B550, SSD dans le slot M2_2",
      "Le manuel indique que M2_2 partage ses lanes avec SATA3_4",
      "SSD tiède, BIOS daté de deux ans",
      "La réinstallation est impossible : le SSD n'est pas détecté",
    ],
    expectedDiagnosis:
      "Conflit de lanes entre le slot M2_2 et les ports SATA, ou SSD non initialisé / BIOS ancien. Une réinstallation ne peut pas régler un problème de détection.",
    expectedSolution:
      "Déplacer le SSD vers M2_1 ou débrancher le SATA conflictuel, mettre à jour le BIOS, vérifier la détection, sauvegarder les données avant toute manipulation, puis réinstaller seulement si nécessaire.",
    skills: ['ssd-non-detecte', 'pcie', 'bios', 'maintenance'],
    clientAngle:
      "Prioriser les données, annoncer les risques et ne jamais promettre une récupération à 100 %.",
    diagnosticSlug: 'ssd-non-detecte',
  },
];

export const PARCOURS_TECHNICIEN_SAV = {
  slug: 'technicien-sav',
  title: 'Devenir technicien SAV en 12 semaines',
  tagline:
    "De la panne à la restitution client : matériel, montage, diagnostic, intervention et relation client.",
  durationWeeks: 12,
  weeklyHours: 3,
  modules: SAV_MODULES,
} as const;

/** Les 47 cours mobilisés par le parcours, sans doublon. */
export const SAV_COURSE_SLUGS: string[] = Array.from(
  new Set(SAV_MODULES.flatMap((m) => m.courseSlugs)),
);

export const SAV_COURSE_COUNT = SAV_COURSE_SLUGS.length;

/**
 * Nombre de leçons ouvertes sans réservation (promesse de la landing).
 * Source unique partagée par la page cours et la page leçon.
 */
export const FREE_PREVIEW_COUNT = 8;

const COURSE_BY_SLUG = new Map(COURSES.map((c) => [c.slug, c]));

/** Slugs référencés dans le programme qui n'existent pas dans le catalogue. */
export const SAV_MISSING_COURSE_SLUGS = SAV_COURSE_SLUGS.filter(
  (slug) => !COURSE_BY_SLUG.has(slug),
);

export function coursesForModule(module: SAVModule): Course[] {
  return module.courseSlugs
    .map((slug) => COURSE_BY_SLUG.get(slug))
    .filter((course): course is Course => Boolean(course));
}

/** Total de travail guidé de la semaine, en minutes. */
export function weeklyPlanMinutes(module: SAVModule): number {
  return module.weeklyPlan.reduce((total, step) => total + step.minutes, 0);
}

/** Durée lisible pour l'affichage : « 2 h 30 », « 3 h ». */
export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, '0')}`;
}
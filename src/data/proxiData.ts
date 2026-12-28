import { CompletedWork, PlaceCategory, Provider, Publication, ReviewItem } from '../types/proxi';
import workMasonryImg from '../assets/images/work_masonry_wall_1798091276808.jpg';
import workPlumbingImg from '../assets/images/work_plumbing_sink_1798091279224.jpg';
import workElectricImg from '../assets/images/work_electric_panel_1798091276530.jpg';
import workCleaningImg from '../assets/images/work_cleaning_room_1798091277468.jpg';

export const TRADE_COLORS: Record<string, string> = {
  Menuisier: '#78350f',
  Maçon: '#b91c1c',
  Nettoyeur: '#0284c7',
  Ménager: '#059669',
  Nounou: '#db2777',
  Servant: '#0d9488',
  Informaticien: '#0e7490',
  Développeur: '#1d4ed8',
  Graphiste: '#7c3aed',
  Animateur: '#c026d3',
  Leader: '#b45309',
  Pasteur: '#334155',
  Instrumentiste: '#4338ca',
  Chantre: '#9333ea',
  Pianiste: '#1e293b',
  Dessinateur: '#9a3412',
  Professeur: '#4f46e5',
  'Maître de maison': '#6b3e26',
  Formateur: '#0f766e',
};

export const TRADE_AD_COLORS: Record<string, string> = {
  ...TRADE_COLORS,
};

export const TRADE_PRICES: Record<string, number> = {
  Menuisier: 10000,
  Maçon: 15000,
  Nettoyeur: 5000,
  Ménager: 4000,
  Nounou: 4000,
  Servant: 5000,
  Informaticien: 8000,
  Développeur: 25000,
  Graphiste: 15000,
  Animateur: 20000,
  Leader: 20000,
  Pasteur: 10000,
  Instrumentiste: 15000,
  Chantre: 15000,
  Pianiste: 18000,
  Dessinateur: 12000,
  Professeur: 6000,
  'Maître de maison': 25000,
  Formateur: 20000,
};

export const TRADE_SERVICES: Record<string, string[]> = {
  Menuisier: ['Portes & fenêtres', 'Placards sur mesure', 'Réparation meubles'],
  Maçon: ['Murs & clôtures', 'Dalle béton', 'Rénovation façade'],
  Nettoyeur: ['Nettoyage complet', 'Bureaux & locaux', 'Vitres & sols'],
  Ménager: ['Entretien maison', 'Lessive & repassage', 'Rangement'],
  Nounou: ['Garde d’enfants', 'Sortie d’école', 'Accompagnement soir'],
  Servant: ['Service à domicile', 'Accueil & table', 'Aide quotidienne'],
  Informaticien: ['Dépannage PC', 'Réseaux Wi-Fi', 'Maintenance matériel'],
  Développeur: ['Sites web', 'Applications mobiles', 'Correction & API'],
  Graphiste: ['Logos & identité', 'Affiches & flyers', 'Visuels réseaux'],
  Animateur: ['Animation événements', 'Maître de cérémonie', 'Soirées'],
  Leader: ['Coaching d’équipe', 'Stratégie projet', 'Prise de parole'],
  Pasteur: ['Accompagnement spirituel', 'Conseil familial', 'Cérémonies'],
  Instrumentiste: ['Prestation live', 'Enregistrement studio', 'Accompagnement'],
  Chantre: ['Louange & cérémonies', 'Mariages & cultes', 'Voix studio'],
  Pianiste: ['Piano live', 'Cérémonies & réceptions', 'Cours de piano'],
  Dessinateur: ['Plans & croquis', 'Illustrations', 'Portraits sur mesure'],
  Professeur: ['Soutien scolaire', 'Langues & maths', 'Préparation examens'],
  'Maître de maison': ['Gestion résidence', 'Supervision équipe', 'Intendance'],
  Formateur: ['Ateliers pratiques', 'Formation métier', 'Coaching groupe'],
};

export const CORE_TRADES = Array.from(
  new Set([...Object.keys(TRADE_SERVICES), ...Object.keys(TRADE_COLORS)]),
).sort((a, b) => a.localeCompare(b, 'fr'));

const LOCAL_PROVIDERS: Array<[string, string, number, number, string]> = [
  ['Moussa', 'Menuisier', 361, 8, 'Marché de Cocody, Abidjan'],
  ['Mamadou', 'Maçon', 515, 9, 'Gare Sud, Yopougon'],
  ['Fatou', 'Ménager', 632, 5, 'Pharmacie Latrille, Cocody'],
  ['Mariam', 'Nounou', 711, 6, 'II Plateaux Vallon, Cocody'],
  ['Samuel', 'Informaticien', 762, 7, 'Carrefour Solibra, Marcory'],
  ['Claire', 'Graphiste', 894, 4, 'Rue des Jardins, Riviera 2'],
  ['Aline', 'Chantre', 943, 6, 'Angré 8e Tranche, Abidjan'],
  ['Cédric', 'Professeur', 1120, 8, 'Cocody Danga, Abidjan'],
];

const EXTENDED_PROVIDERS: Array<[string, string, number, string]> = [
  ['Koffi', 'Menuisier', 2400, 'Riviera Palmeraie, Cocody'],
  ['Bakary', 'Maçon', 3100, 'Abobo Baoulé, Abidjan'],
  ['Binta', 'Nettoyeur', 2900, 'Biétry Boulevard de Marseille'],
  ['Clarisse', 'Ménager', 4200, 'Quartier France, Grand-Bassam'],
  ['Awa', 'Nounou', 3500, 'Riviera 3, Cocody, Abidjan'],
  ['Oumar', 'Servant', 4100, 'Niangon Nord, Yopougon'],
  ['Yao', 'Informaticien', 4500, 'Mairie de Cocody, Abidjan'],
  ['Ibrahim', 'Développeur', 5200, 'Avenue Chardy, Plateau, Abidjan'],
  ['Salimata', 'Graphiste', 4800, 'Adjamé Forum, Abidjan'],
  ['Kevin', 'Animateur', 6100, 'Marcory Zone 4, Abidjan'],
  ['Serge', 'Leader', 5600, 'Angré Château, Cocody'],
  ['Pasteur Alain', 'Pasteur', 6800, 'Anoumabo, Marcory, Abidjan'],
  ['Junior', 'Instrumentiste', 7400, 'Yopougon Maroc, Abidjan'],
  ['Grâce', 'Chantre', 3900, 'Angré 7e Tranche, Cocody'],
  ['Armand', 'Pianiste', 8500, 'Quartier Commerce, Bouaké'],
  ['Nadia', 'Dessinateur', 5900, 'Plateau Avenue Chardy, Abidjan'],
  ['Aminata', 'Professeur', 4400, 'Riviera Golf, Cocody, Abidjan'],
  ['Hervé', 'Maître de maison', 7800, 'Blockhaus, Cocody'],
  ['Laure', 'Formateur', 6400, 'Saint-Jean, Cocody, Abidjan'],
];

const BOOSTED_PORTRAITS: Record<number, string> = {
  0: '/src/assets/images/pro_awa_hairstylist_1798086211717.jpg',
  1: '/src/assets/images/pro_koffi_plumber_1798086211248.jpg',
  2: '/src/assets/images/pro_moussa_local_plumber_1798090086123.jpg',
  3: '/src/assets/images/pro_fatou_cleaning_1798086212388.jpg',
  4: '/src/assets/images/pro_yao_electrician_1798086212123.jpg',
  5: '/src/assets/images/pro_mariam_cleaning_1798090085245.jpg',
  6: '/src/assets/images/pro_ibrahim_electrician_1798090085282.jpg',
  7: '/src/assets/images/pro_aline_hairstylist_1798090085750.jpg',
  12: '/src/assets/images/pro_salimata_tailor_1798088257591.jpg',
  13: '/src/assets/images/pro_junior_mechanic_1798088255410.jpg',
  17: '/src/assets/images/pro_moussa_carpenter_1798088255187.jpg',
  22: '/src/assets/images/pro_abdoul_agri_1798088255096.jpg',
  31: '/src/assets/images/pro_aminata_chef_1798088255969.jpg',
  36: '/src/assets/images/pro_samuel_it_1798088255394.jpg',
  39: '/src/assets/images/pro_claire_photo_1798088256040.jpg',
  42: '/src/assets/images/pro_alain_locksmith_1798088257441.jpg',
};

const FEMALE_PORTRAITS = [
  '/src/assets/images/pro_awa_hairstylist_1798086211717.jpg',
  '/src/assets/images/pro_fatou_cleaning_1798086212388.jpg',
  '/src/assets/images/pro_mariam_cleaning_1798090085245.jpg',
  '/src/assets/images/pro_aline_hairstylist_1798090085750.jpg',
  '/src/assets/images/pro_salimata_tailor_1798088257591.jpg',
  '/src/assets/images/pro_aminata_chef_1798088255969.jpg',
  '/src/assets/images/pro_claire_photo_1798088256040.jpg',
];

const MALE_PORTRAITS = [
  '/src/assets/images/pro_koffi_plumber_1798086211248.jpg',
  '/src/assets/images/pro_moussa_local_plumber_1798090086123.jpg',
  '/src/assets/images/pro_yao_electrician_1798086212123.jpg',
  '/src/assets/images/pro_ibrahim_electrician_1798090085282.jpg',
  '/src/assets/images/pro_junior_mechanic_1798088255410.jpg',
  '/src/assets/images/pro_moussa_carpenter_1798088255187.jpg',
  '/src/assets/images/pro_abdoul_agri_1798088255096.jpg',
  '/src/assets/images/pro_samuel_it_1798088255394.jpg',
  '/src/assets/images/pro_alain_locksmith_1798088257441.jpg',
];

const FEMALE_NAMES = new Set([
  'Awa',
  'Fatou',
  'Mariam',
  'Aline',
  'Grâce',
  'Salimata',
  'Nadège',
  'Clarisse',
  'Fama',
  'Nadia',
  'Binta',
  'Mireille',
  'Aminata',
  'Laure',
  'Claire',
  'Dr. Bénédicte',
]);

function pickHumanPortrait(id: number, name: string): string {
  if (BOOSTED_PORTRAITS[id]) return BOOSTED_PORTRAITS[id];
  const pool = FEMALE_NAMES.has(name) ? FEMALE_PORTRAITS : MALE_PORTRAITS;
  return pool[id % pool.length];
}

const SEED_BASE_PROVIDERS: Provider[] = [
  ...LOCAL_PROVIDERS.map((a, i) => ({
    id: i,
    nom: a[0],
    m: a[1],
    d: a[2],
    ans: a[3],
    q: a[4],
    tel: `07 00 00 00 0${i + 1}`,
    prix: TRADE_PRICES[a[1]] ?? 5000,
    bio: `Je travaille à domicile depuis ${a[3]} ans. Ponctualité et travail soigné.`,
    sv: (TRADE_SERVICES[a[1]] ?? [a[1]]).join(', '),
    boosted: i === 1 || i === 0 || i === 3 || i === 4,
    img: pickHumanPortrait(i, a[0]),
  })),
  ...EXTENDED_PROVIDERS.map((a, k) => ({
    id: 8 + k,
    nom: a[0],
    m: a[1],
    d: a[2],
    q: a[3],
    ans: 2 + (k % 7),
    tel: `07 00 00 00 ${10 + k}`,
    prix: TRADE_PRICES[a[1]] ?? 5000,
    bio: 'Profil d’exemple. Travail soigné et ponctuel.',
    sv: (TRADE_SERVICES[a[1]] ?? [a[1]]).join(', '),
    img: pickHumanPortrait(8 + k, a[0]),
  })),
];

const EXTRA_MALE_NAMES = [
  'Konan', 'Cheick', 'Sory', 'Fabrice', 'Romaric', 'Didier', 'Yannick', 'Issiaka',
  'Lassina', 'Gilles', 'Stéphane', 'Martial', 'Rodrigue', 'Ousmane', 'Thierry', 'Hermann',
  'Célestin', 'Arnaud', 'Élie', 'Brice', 'Kader', 'Landry', 'Souleymane', 'Toussaint',
];

const EXTRA_FEMALE_NAMES = [
  'Aïcha', 'Kadiatou', 'Sita', 'Chantal', 'Estelle', 'Carine', 'Rosine', 'Mireille',
  'Natacha', 'Prisca', 'Sonia', 'Ahou', 'Djénéba', 'Nadine', 'Paule', 'Vanessa',
  'Félicité', 'Ramatou', 'Christelle', 'Sandrine', 'Béatrice', 'Évelyne', 'Noëlle', 'Hélène',
];

const REALISTIC_QUARTIERS = [
  'Riviera 2, Cocody',
  'Angré 7e Tranche, Cocody',
  'II Plateaux Vallon, Cocody',
  'Yopougon Selmer, Abidjan',
  'Yopougon Niangon, Abidjan',
  'Marcory Zone 4, Abidjan',
  'Marcory Résidentiel, Abidjan',
  'Plateau Avenue Chardy, Abidjan',
  'Abobo Gare, Abidjan',
  'Adjamé 220 Logements, Abidjan',
  'Treichville Avenue 16, Abidjan',
  'Koumassi Remblais, Abidjan',
  'Bingerville Akandjé',
  'Grand-Bassam Quartier France',
  'Yamoussoukro Habitat',
  'Bouaké Commerce',
];

const FEMALE_FIRST_TRADES = new Set([
  'Ménager',
  'Nounou',
  'Servant',
  'Nettoyeur',
  'Chantre',
  'Graphiste',
]);

function buildTenProfilesPerTrade(existing: Provider[]): Provider[] {
  const result = [...existing];
  let nextId = 100; // Reserve id 99 for the logged-in provider profile

  for (let tIdx = 0; tIdx < CORE_TRADES.length; tIdx += 1) {
    const trade = CORE_TRADES[tIdx];
    const currentCount = result.filter((p) => p.m === trade).length;
    const needed = Math.max(0, 10 - currentCount);
    const basePrice = TRADE_PRICES[trade] ?? 5000;
    const services = (TRADE_SERVICES[trade] ?? [trade]).join(', ');

    for (let j = 0; j < needed; j += 1) {
      const seed = tIdx * 17 + j * 13;
      const preferFemale = FEMALE_FIRST_TRADES.has(trade)
        ? j % 4 !== 3
        : j % 5 === 2;
      const namePool = preferFemale ? EXTRA_FEMALE_NAMES : EXTRA_MALE_NAMES;
      const name = namePool[seed % namePool.length];
      const portraitPool = preferFemale ? FEMALE_PORTRAITS : MALE_PORTRAITS;
      const img = portraitPool[(seed + j) % portraitPool.length];
      const q = REALISTIC_QUARTIERS[(tIdx * 3 + j * 5) % REALISTIC_QUARTIERS.length];
      const ans = 2 + ((tIdx + j * 2) % 10);
      const priceFactor = 0.85 + ((j * 7 + tIdx) % 5) * 0.1;
      const prix = Math.max(1500, Math.round((basePrice * priceFactor) / 500) * 500);
      const d = 650 + ((tIdx * 230 + j * 1150) % 14500);
      const telSuffix = String(10 + ((nextId * 7) % 89)).padStart(2, '0');
      const telMid = String(20 + ((nextId * 3) % 79)).padStart(2, '0');

      result.push({
        id: nextId,
        nom: name,
        m: trade,
        d,
        ans,
        q,
        tel: `07 ${telMid} 00 00 ${telSuffix}`,
        prix,
        bio: `${name}, spécialiste en ${trade.toLowerCase()} à ${q} depuis ${ans} ans. Travail rapide, propre et tarif clair.`,
        sv: services,
        img,
      });
      nextId += 1;
    }
  }

  return result;
}

export const BASE_PROVIDERS: Provider[] = buildTenProfilesPerTrade(SEED_BASE_PROVIDERS);

export const ORDER_STATUS_LABELS = [
  'En attente',
  'Acceptée, en route',
  'Arrivé',
  'En cours',
  'Terminée',
];

export const CLIENT_SIGNUP_STEPS: Array<{
  key: 'nom' | 'tel' | 'q' | 'email' | 'mdp';
  label: string;
  type: 'text' | 'tel' | 'email' | 'password';
  placeholder: string;
}> = [
  { key: 'nom', label: 'Comment vous appelez-vous ?', type: 'text', placeholder: 'Ex. Aïcha Koné' },
  { key: 'tel', label: 'Votre numéro de téléphone', type: 'tel', placeholder: 'Ex. 07 12 34 56 78' },
  { key: 'q', label: 'Votre quartier', type: 'text', placeholder: 'Ex. Angré, Cocody' },
  { key: 'email', label: 'Votre adresse Gmail', type: 'email', placeholder: 'Ex. nom@gmail.com' },
  { key: 'mdp', label: 'Choisissez un mot de passe', type: 'password', placeholder: '6 caractères minimum' },
];

export const BASE_REVIEWS: ReviewItem[] = [
  [0, 5, 'Nadia', 'Placard sur mesure impeccable et à l’heure.'],
  [0, 4, 'Serge', 'Bon travail de menuiserie.'],
  [1, 5, 'Carine', 'Mur monté rapidement et proprement.'],
  [2, 5, 'Aïcha', 'Maison très propre et bien rangée.'],
  [3, 5, 'Estelle', 'Nounou douce, ponctuelle et attentive.'],
  [4, 4, 'Didier', 'Dépannage PC et Wi-Fi réglé vite.'],
  [5, 5, 'Paul', 'Visuels modernes et livrés dans les temps.'],
  [6, 5, 'Rose', 'Magnifique prestation de louange.'],
].map((a) => ({
  p: Number(a[0]),
  note: Number(a[1]),
  client: `${a[2]} (exemple)`,
  com: String(a[3]),
}));

export const BASE_PUBLICATIONS: Publication[] = [
  { id: 1, p: 0, txt: 'Nouvelles portes en bois massif réalisées cette semaine.' },
  { id: 2, p: 1, txt: 'Clôture et enduit terminés ce matin à Cocody.' },
  { id: 3, p: 2, txt: 'Offre de grand ménage et entretien maison pour le week-end.' },
];

export const PHARMACIES_GARDE: Record<string, string[][]> = {
  Cocody: [
    ['Malika (ex Ste Marie)', '27 22 48 69 20', '07 00 77 74 12'],
    ['Latrille', '27 22 46 40 04', '07 57 49 08 40'],
    ['Sainte Cécile', '27 22 42 63 35', '07 03 93 83 97'],
    ['du Lycée Technique', '27 22 44 60 77', '07 07 03 77 72'],
    ['de la Riviera', '07 58 17 62 14'],
  ],
  Yopougon: [['Beyniouah', '27 23 46 01 02', '07 79 33 82 24']],
  Abobo: [['Sainte Anne', '07 07 87 31 47']],
  Bouaké: [
    ['Koko', '07 57 14 38 35'],
    ['Moderne Kennedy', '27 31 62 42 04'],
    ['Laël', '07 47 12 00 27'],
  ],
};

export const PLACE_CATEGORIES: PlaceCategory[] = [
  'Pharmacies',
  'Restaurants',
  'Hôtels',
  'Supermarchés',
  'Hôpitaux',
];

export const INFO_PAGES: Record<string, string> = {
  'À propos':
    '1. Qui sommes-nous ?\nDoubognon relie rapidement les particuliers aux prestataires et professionnels qualifiés près de chez eux.\n\n2. Comment ça marche ?\nRecherchez un métier, comparez les profils et affiches, puis contactez ou réservez en quelques secondes.\n\n3. Confiance & transparence\nLes tarifs, l’expérience, les réalisations et les avis clients sont affichés clairement.\n\n4. Pour les prestataires\nPubliez votre photo de profil, votre couverture et votre affiche pour apparaître à la une.\n\n5. Proximité & disponibilité\nDes artisans disponibles pour une mission ponctuelle comme pour un contrat mensuel ou annuel.',
  'Nos rôles':
    'Mettre en relation clients et prestataires.\n\nAfficher les prestataires présents, du plus proche au plus éloigné.\n\nSuivre chaque mission et recueillir les avis.',
  'En savoir plus':
    '1. Créez votre compte.\n2. Choisissez un métier et un prestataire.\n3. Commandez puis suivez l’arrivée.\n4. Notez le travail réalisé.',
  Recommandations:
    'Décrivez précisément votre besoin.\n\nConvenez du prix de la mission avant le début des travaux.\n\nPayez après avoir vérifié le résultat.',
  Conseils:
    'Vérifiez l’identité de la personne à la porte.\n\nPrévenez un proche et restez joignable.\n\nRangez vos objets de valeur.\n\nEn cas de danger, appelez la police au 170 ou 111.',
  'Notre équipe': 'Des ouvriers et des personnels de service aux savoir-faire variés.',
  Contact: 'Téléphone : 07 00 00 00 00 (fictif)\nE-mail : contact@exemple.com',
};

export interface TrustSection {
  title: string;
  summary: string;
  points: Array<[string, string]>;
  duo: Array<{ color: string; trade: string; label: string; female?: boolean }>;
}

export const TRUST_SECTIONS: TrustSection[] = [
  {
    title: 'Des prestataires identifiés',
    summary:
      'Le numéro d’une pièce d’identité est demandé à l’inscription. Sa vérification sera obligatoire au lancement.',
    points: [
      [
        'Ce que nous demandons',
        'Chaque prestataire saisit son nom, son téléphone, son quartier et un numéro de pièce d’identité.',
      ],
      [
        'Ce qui sera fait avant le lancement',
        'La pièce et un selfie devront être contrôlés avant la publication du profil.',
      ],
      [
        'Votre réflexe',
        'À la porte, demandez à voir la pièce et comparez le nom et le visage.',
      ],
    ],
    duo: [
      { color: '#059669', trade: 'Ménager', label: 'Ménager', female: true },
      { color: '#b91c1c', trade: 'Maçon', label: 'Maçon' },
    ],
  },
  {
    title: 'Des missions traçables',
    summary:
      'Chaque commande garde le nom, le téléphone et le suivi, pour agir en cas de problème.',
    points: [
      [
        'Chaque commande est suivie',
        'En attente, acceptée, arrivée, en cours, terminée : vous voyez où en est la mission.',
      ],
      [
        'En cas de problème',
        'Le nom et le téléphone du prestataire restent liés à la commande.',
      ],
      [
        'Au lancement',
        'Un serveur sécurisé devra conserver cet historique et un bouton d’urgence sera à prévoir.',
      ],
    ],
    duo: [
      { color: '#0e7490', trade: 'Informaticien', label: 'Informaticienne', female: true },
      { color: '#78350f', trade: 'Menuisier', label: 'Menuisier' },
    ],
  },
  {
    title: 'Des avis après la mission',
    summary: 'Les notes des clients aident à choisir en connaissance de cause.',
    points: [
      [
        'Noter en quelques secondes',
        'Après la prestation, donnez une note sur 5 et un commentaire.',
      ],
      [
        'Choisir en connaissance de cause',
        'Les notes et commentaires sont visibles sur la page du prestataire.',
      ],
      [
        'Un avis utile',
        'Parlez de la ponctualité, de la qualité et du respect du prix convenu.',
      ],
    ],
    duo: [
      { color: '#db2777', trade: 'Nounou', label: 'Nounou', female: true },
      { color: '#7c3aed', trade: 'Graphiste', label: 'Graphiste' },
    ],
  },
  {
    title: 'Vos précautions',
    summary:
      'Vérifiez l’identité à la porte, gardez un proche informé et rangez vos objets de valeur.',
    points: [
      ['Avant', 'Convenez du prix et prévenez un proche de l’heure de passage.'],
      ['Pendant', 'Restez joignable et rangez argent et objets de valeur.'],
      ['En cas de danger', 'Mettez-vous à l’abri et appelez la police au 170 ou 111.'],
    ],
    duo: [
      { color: '#059669', trade: 'Ménager', label: 'Ménagère', female: true },
      { color: '#78350f', trade: 'Menuisier', label: 'Menuisier' },
    ],
  },
];

export const TEAM_ILLUSTRATIONS: Array<{
  color: string;
  trade: string;
  label: string;
  female?: boolean;
}> = [
  { color: '#78350f', trade: 'Menuisier', label: 'Menuisier' },
  { color: '#db2777', trade: 'Nounou', label: 'Nounou', female: true },
  { color: '#059669', trade: 'Ménager', label: 'Ménagère', female: true },
  { color: '#0e7490', trade: 'Informaticien', label: 'Informaticien' },
  { color: '#b91c1c', trade: 'Maçon', label: 'Maçon' },
  { color: '#7c3aed', trade: 'Graphiste', label: 'Graphiste' },
];

export const HOW_IT_WORKS_STEPS = [
  { title: 'Elle commande depuis chez elle', sub: 'Choix du métier et du prestataire le plus proche' },
  { title: 'Le prestataire vient à la maison', sub: 'Suivi de distance et heure d’arrivée estimée' },
  { title: 'Il fait le travail', sub: 'Prestation réalisée selon le prix convenu' },
  { title: 'Elle note le prestataire', sub: 'Avis et commentaire utiles pour la communauté' },
];

export const normalizeText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const formatKm = (meters: number): string =>
  `${(meters / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} km`;

export const formatPrice = (price: number): string =>
  `FCFA ${price.toLocaleString('fr-FR')}`;

export const zoneOf = (provider: Provider): string => {
  if (provider.d <= 1500) return 'Dans votre quartier';
  if (provider.d <= 8000) return 'Dans votre commune';
  if (provider.d <= 30000) return 'Dans votre ville';
  if (provider.q.includes(',') && provider.d > 400000) return 'Dans d’autres pays';
  return 'Dans d’autres villes';
};

export const PRESENCE_TTL_MS = 86_400_000;

export const isProviderPresent = (provider: Provider, now = Date.now()): boolean =>
  provider.id !== 99 || now - (provider.vu || 0) < PRESENCE_TTL_MS;

export const getRemainingPresenceLabel = (vu?: number, now = Date.now()): string => {
  if (!vu) return 'Absent';
  const remaining = vu + PRESENCE_TTL_MS - now;
  if (remaining <= 0) return 'Expiré (24 h écoulées)';
  const hours = Math.floor(remaining / 3_600_000);
  const mins = Math.floor((remaining % 3_600_000) / 60_000);
  if (hours > 0) return `${hours} h ${String(mins).padStart(2, '0')} min restantes`;
  return `${Math.max(1, mins)} min restantes`;
};

export const getBaseWorksForProvider = (provider: Provider): CompletedWork[] => {
  if (provider.id === 99) return [];

  const trade = normalizeText(provider.m);
  const place = provider.q || 'Abidjan';

  const pickPair = (): Array<{ title: string; img: string; lieu: string; date: string }> => {
    if (
      trade.includes('macon') ||
      trade.includes('menuis') ||
      trade.includes('dessin')
    ) {
      return [
        {
          title: 'Mur de clôture enduit et aménagement',
          img: workMasonryImg,
          lieu: place,
          date: '18 déc. 2026',
        },
        {
          title: 'Rénovation complète d’intérieur & finitions',
          img: workCleaningImg,
          lieu: `${place.split(',')[0].trim()} · Résidence privée`,
          date: '9 déc. 2026',
        },
      ];
    }

    if (
      trade.includes('inform') ||
      trade.includes('develop') ||
      trade.includes('graph')
    ) {
      return [
        {
          title: 'Installation réseau & poste de travail',
          img: workElectricImg,
          lieu: place,
          date: '21 déc. 2026',
        },
        {
          title: 'Aménagement espace numérique pro',
          img: workCleaningImg,
          lieu: `${place.split(',')[0].trim()} · Bureau`,
          date: '11 déc. 2026',
        },
      ];
    }

    if (
      trade.includes('nettoy') ||
      trade.includes('menag') ||
      trade.includes('nounou') ||
      trade.includes('servant') ||
      trade.includes('maitre de maison')
    ) {
      return [
        {
          title: 'Remise en état complète du séjour',
          img: workCleaningImg,
          lieu: place,
          date: '20 déc. 2026',
        },
        {
          title: 'Entretien cuisine et salle d’eau',
          img: workPlumbingImg,
          lieu: `${place.split(',')[0].trim()} · Appartement T3`,
          date: '12 déc. 2026',
        },
      ];
    }

    return [
      {
        title: 'Remise en état complète du séjour après intervention',
        img: workCleaningImg,
        lieu: place,
        date: '19 déc. 2026',
      },
      {
        title: 'Aménagement et finition espace extérieur',
        img: workMasonryImg,
        lieu: `${place.split(',')[0].trim()} · Cour familiale`,
        date: '10 déc. 2026',
      },
    ];
  };

  return pickPair().map((item, idx) => ({
    id: -(provider.id * 10 + idx + 1),
    p: provider.id,
    title: `${provider.m} · ${item.title}`,
    lieu: item.lieu,
    img: item.img,
    date: item.date,
  }));
};

export const estimateTravelMinutes = (distanceMeters: number, mode: 'pied' | 'véhicule'): number =>
  Math.ceil(distanceMeters / (mode === 'véhicule' ? 333 : 80));

export const formatDuration = (minutes: number): string =>
  minutes < 60 ? `${minutes} min` : `${Math.round(minutes / 60)} h`;

export const formatCompactCount = (value: number): string => {
  const n = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  if (n >= 1_000_000) {
    const m = (n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1).replace('.', ',');
    return `${m.replace(/,0$/, '')}M`;
  }
  if (n >= 1_000) {
    const k = (n / 1_000).toFixed(n % 1_000 === 0 ? 0 : 1).replace('.', ',');
    return `${k.replace(/,0$/, '')}k`;
  }
  return String(n);
};

export const sanitizeDigits = (value: string): string => value.replace(/\D/g, '');

export const cropImageToDataUrl = (file: File, size = 500, quality = 0.8): Promise<string | null> =>
  new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const m = Math.min(img.width, img.height);
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });

export const resizeImageToDataUrl = (file: File, maxWidth = 700, quality = 0.7): Promise<string | null> =>
  new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });

/**
 * Organ positions on the wiki body silhouette.
 * viewBox="-30 0 1030 980" → rendered as fraction (0-1) of that viewport.
 * x: left→right over width=1030, y: top→bottom over height=980
 * SVG body center x ≈ 485, head top ≈ y=20, pelvis ≈ y=800
 */
export const ORGAN_POS = {
  // HEAD/BRAIN
  'Mózg':                  { x: 0.50, y: 0.08 },
  'Móżdżek':               { x: 0.50, y: 0.13 },
  'Przysadka':             { x: 0.50, y: 0.09 },
  'Czaszka':               { x: 0.50, y: 0.06 },
  'Oko':                   { x: 0.46, y: 0.12 },
  'Ucho':                  { x: 0.38, y: 0.13 },
  'Nos':                   { x: 0.50, y: 0.15 },
  'Usta':                  { x: 0.50, y: 0.17 },
  'Język':                 { x: 0.50, y: 0.17 },
  'Siatkówka':             { x: 0.46, y: 0.12 },
  'Receptory':             { x: 0.46, y: 0.12 },

  // NECK
  'Ślinianki':             { x: 0.43, y: 0.21 },
  'Krtań':                 { x: 0.50, y: 0.23 },
  'Tarczyca':              { x: 0.50, y: 0.25 },
  'Migdałki':              { x: 0.50, y: 0.22 },
  'Tchawica':              { x: 0.50, y: 0.28 },
  'Przełyk':               { x: 0.50, y: 0.30 },
  'Węzły_chłonne':         { x: 0.50, y: 0.26 },

  // CHEST
  'Serce':                 { x: 0.42, y: 0.37 },
  'Mięsień_sercowy':       { x: 0.42, y: 0.37 },
  'Płuca':                 { x: 0.57, y: 0.35 },
  'Pęcherzyki_płucne':     { x: 0.57, y: 0.37 },
  'Oskrzela':              { x: 0.50, y: 0.34 },
  'Przepona':              { x: 0.50, y: 0.43 },
  'Żebra':                 { x: 0.65, y: 0.36 },
  'Grasica':               { x: 0.50, y: 0.32 },
  'Tętnice':               { x: 0.38, y: 0.38 },
  'Żyły':                  { x: 0.63, y: 0.38 },
  'Kapilary':              { x: 0.65, y: 0.41 },
  'Erytrocyty':            { x: 0.37, y: 0.41 },
  'Osocze':                { x: 0.37, y: 0.43 },
  'Chłonka':               { x: 0.64, y: 0.32 },
  'Naczynia_limfatyczne':  { x: 0.64, y: 0.36 },

  // UPPER ABDOMEN
  'Wątroba':               { x: 0.60, y: 0.48 },
  'Żołądek':               { x: 0.41, y: 0.47 },
  'Śledziona':             { x: 0.34, y: 0.46 },
  'Trzustka':              { x: 0.50, y: 0.51 },

  // ABDOMEN
  'Jelito_cienkie':        { x: 0.50, y: 0.59 },
  'Jelito_grube':          { x: 0.59, y: 0.62 },
  'Nerki':                 { x: 0.50, y: 0.54 },
  'Nerka':                 { x: 0.61, y: 0.54 },
  'Nadnercza':             { x: 0.61, y: 0.50 },
  'Tętnica_nerkowa':       { x: 0.62, y: 0.54 },
  'Nefron':                { x: 0.64, y: 0.56 },
  'Moczowody':             { x: 0.59, y: 0.61 },
  'Kręgosłup':             { x: 0.50, y: 0.49 },
  'Rdzeń_kręgowy':         { x: 0.50, y: 0.45 },

  // PELVIS
  'Pęcherz_moczowy':       { x: 0.50, y: 0.69 },
  'Cewka_moczowa':         { x: 0.50, y: 0.71 },
  'Macica':                { x: 0.50, y: 0.68 },
  'Jajniki':               { x: 0.42, y: 0.66 },
  'Komórka_jajowa':        { x: 0.42, y: 0.66 },
  'Zapłodnienie':          { x: 0.50, y: 0.68 },
  'Jądra':                 { x: 0.50, y: 0.74 },
  'Plemniki':              { x: 0.50, y: 0.74 },
  'Miednica':              { x: 0.50, y: 0.67 },

  // SKELETON
  'Kość_udowa':            { x: 0.44, y: 0.82 },
  'Rzepka':                { x: 0.44, y: 0.88 },
  'Chrząstka':             { x: 0.44, y: 0.88 },
  'Stawy':                 { x: 0.44, y: 0.88 },

  // ARMS/MUSCLES
  'Triceps':               { x: 0.79, y: 0.43 },
  'Mięśnie_poprzecznie_prążkowane': { x: 0.77, y: 0.48 },
  'Mięśnie_gładkie':       { x: 0.50, y: 0.59 },
  'Ścięgna':               { x: 0.79, y: 0.53 },

  // NERVOUS
  'Nerwy':                 { x: 0.73, y: 0.58 },
  'Neurony':               { x: 0.50, y: 0.08 },
  'Synapsy':               { x: 0.50, y: 0.08 },
  'Synapsa':               { x: 0.50, y: 0.08 },
  'Neurotransmiter':       { x: 0.50, y: 0.08 },
  'Odruchy':               { x: 0.50, y: 0.45 },

  // ENDOCRINE
  'Hormony':               { x: 0.50, y: 0.25 },
  'Glukagon':              { x: 0.50, y: 0.51 },
  'Insulina':              { x: 0.50, y: 0.51 },

  // SKIN
  'Skóra':                 { x: 0.73, y: 0.37 },
  'Naskórek':              { x: 0.73, y: 0.37 },
  'Skóra_właściwa':        { x: 0.74, y: 0.39 },
  'Tkanka_podskórna':      { x: 0.75, y: 0.41 },
  'Włosy':                 { x: 0.50, y: 0.03 },
  'Paznokcie':             { x: 0.25, y: 0.68 },
  'Gruczoły_potowe':       { x: 0.73, y: 0.38 },
  'Gruczoły_łojowe':       { x: 0.74, y: 0.39 },
};

/**
 * Organ sizes on body silhouette — fraction of BODY_W (220px).
 * Anatomically proportional to real human body.
 */
export const ORGAN_SIZE = {
  // HEAD
  'Mózg':                  0.28,
  'Móżdżek':               0.18,
  'Przysadka':             0.08,
  'Czaszka':               0.30,
  'Oko':                   0.08,
  'Ucho':                  0.08,
  'Nos':                   0.10,
  'Usta':                  0.14,
  'Język':                 0.12,
  'Siatkówka':             0.08,
  'Receptory':             0.10,
  // NECK
  'Ślinianki':             0.12,
  'Krtań':                 0.12,
  'Tarczyca':              0.14,
  'Migdałki':              0.10,
  'Tchawica':              0.10,
  'Przełyk':               0.10,
  'Węzły_chłonne':         0.10,
  // CHEST
  'Serce':                 0.22,
  'Mięsień_sercowy':       0.22,
  'Płuca':                 0.38,
  'Pęcherzyki_płucne':     0.14,
  'Oskrzela':              0.20,
  'Przepona':              0.35,
  'Żebra':                 0.40,
  'Grasica':               0.14,
  'Tętnice':               0.16,
  'Żyły':                  0.16,
  'Kapilary':              0.12,
  'Erytrocyty':            0.14,
  'Osocze':                0.14,
  'Chłonka':               0.12,
  'Naczynia_limfatyczne':  0.14,
  // UPPER ABDOMEN
  'Wątroba':               0.38,
  'Żołądek':               0.26,
  'Śledziona':             0.16,
  'Trzustka':              0.30,
  // ABDOMEN
  'Jelito_cienkie':        0.32,
  'Jelito_grube':          0.38,
  'Nerki':                 0.28,
  'Nerka':                 0.14,
  'Nadnercza':             0.10,
  'Tętnica_nerkowa':       0.14,
  'Nefron':                0.14,
  'Moczowody':             0.10,
  'Kręgosłup':             0.10,
  'Rdzeń_kręgowy':         0.10,
  // PELVIS
  'Pęcherz_moczowy':       0.16,
  'Cewka_moczowa':         0.08,
  'Macica':                0.18,
  'Jajniki':               0.14,
  'Komórka_jajowa':        0.10,
  'Zapłodnienie':          0.12,
  'Jądra':                 0.14,
  'Plemniki':              0.10,
  'Miednica':              0.34,
  // SKELETON
  'Kość_udowa':            0.14,
  'Rzepka':                0.10,
  'Chrząstka':             0.10,
  'Stawy':                 0.12,
  // ARMS/MUSCLES
  'Triceps':               0.16,
  'Mięśnie_poprzecznie_prążkowane': 0.20,
  'Mięśnie_gładkie':       0.16,
  'Ścięgna':               0.12,
  // NERVOUS
  'Nerwy':                 0.14,
  'Neurony':               0.14,
  'Synapsy':               0.12,
  'Synapsa':               0.12,
  'Neurotransmiter':       0.12,
  'Odruchy':               0.14,
  // ENDOCRINE
  'Hormony':               0.14,
  'Glukagon':              0.12,
  'Insulina':              0.12,
  // SKIN
  'Skóra':                 0.20,
  'Naskórek':              0.18,
  'Skóra_właściwa':        0.18,
  'Tkanka_podskórna':      0.18,
  'Włosy':                 0.14,
  'Paznokcie':             0.08,
  'Gruczoły_potowe':       0.12,
  'Gruczoły_łojowe':       0.12,
};

/** Polish → ASCII transliteration for storage filenames */
const PL_MAP = {
  'ą':'a','ć':'c','ę':'e','ł':'l','ń':'n','ó':'o','ś':'s','ź':'z','ż':'z',
  'Ą':'A','Ć':'C','Ę':'E','Ł':'L','Ń':'N','Ó':'O','Ś':'S','Ź':'Z','Ż':'Z',
};
export function toAscii(str) {
  return str.split('').map(c => PL_MAP[c] || c).join('');
}

const SUPABASE = 'https://srxnyexprlymtmorknan.supabase.co';
export function organImgUrl(key) {
  const filename = toAscii(key.replace(/ /g, '_')) + '.png';
  return `${SUPABASE}/storage/v1/object/public/illustrations/${filename}`;
}

/**
 * Map TAP `ok` values → organ key in ORGAN_POS
 */
const OK_MAP = {
  'Trzustka': 'Trzustka', 'trzustka': 'Trzustka',
  'Wątroba': 'Wątroba', 'wątroba': 'Wątroba',
  'Żołądek': 'Żołądek', 'żołądek': 'Żołądek',
  'Serce': 'Serce', 'serce': 'Serce',
  'Mózg': 'Mózg', 'mózg': 'Mózg',
  'Nerki': 'Nerki', 'nerki': 'Nerki',
  'Nerka': 'Nerka', 'nerka': 'Nerka',
  'Płuca': 'Płuca', 'płuca': 'Płuca',
  'Tchawica': 'Tchawica', 'tchawica': 'Tchawica',
  'Pęcherz moczowy': 'Pęcherz_moczowy',
  'Przełyk': 'Przełyk', 'przełyk': 'Przełyk',
  'Krtań': 'Krtań',
  'Śledziona': 'Śledziona',
  'Tarczyca': 'Tarczyca',
  'Kolano': 'Rzepka', 'Staw kolanowy': 'Stawy', 'staw kolanowy': 'Stawy',
  'Czaszka': 'Czaszka',
  'Kość udowa': 'Kość_udowa',
  'Rdzeń kręgowy': 'Rdzeń_kręgowy', 'rdzeń kręgowy': 'Rdzeń_kręgowy',
  'kręgosłup': 'Kręgosłup', 'Kręgosłup': 'Kręgosłup',
  'Nos': 'Nos', 'Oko': 'Oko', 'Ucho': 'Ucho', 'Język': 'Język',
  'szyja': 'Tarczyca',
  'Żebra': 'Żebra', 'żebra': 'Żebra',
  'Migdałki': 'Migdałki',
  'Jądra': 'Jądra', 'moszna': 'Jądra', 'moszna/jądra': 'Jądra',
  'Jajniki': 'Jajniki', 'jajniki': 'Jajniki',
  'Macica': 'Macica', 'macica': 'Macica',
  'Aorta': 'Tętnice', 'aorta': 'Tętnice',
  'biceps': 'Triceps', 'Biceps': 'Triceps',
  'Przepona': 'Przepona', 'przepona': 'Przepona',
  'moczowód': 'Moczowody', 'Moczowód': 'Moczowody',
  'cewka moczowa': 'Cewka_moczowa',
  'Grasica': 'Grasica', 'grasica': 'Grasica',
};

export function resolveOrganKey(ok) {
  if (!ok) return null;
  if (OK_MAP[ok]) return OK_MAP[ok];
  const lower = ok.toLowerCase();
  for (const [k, v] of Object.entries(OK_MAP)) {
    if (k.toLowerCase() === lower) return v;
  }
  return null;
}

// Word stems / keyword fragments → organ key (handles Polish declension)
const STEM_MAP = [
  ['trzustk',      'Trzustka'],
  ['wątro',        'Wątroba'],
  ['żołąd',        'Żołądek'],
  ['serce',        'Serce'], ['serca',    'Serce'],
  ['mózg',         'Mózg'],  ['mózgu',    'Mózg'],
  ['móżdżk',       'Móżdżek'],
  ['nerk',         'Nerka'],
  ['płuc',         'Płuca'],
  ['tchawic',      'Tchawica'],
  ['przełyk',      'Przełyk'],
  ['krtań',        'Krtań'],  ['krtani',   'Krtań'],
  ['śledzion',     'Śledziona'], ['śledzian', 'Śledziona'],
  ['tarczyc',      'Tarczyca'],
  ['czaszk',       'Czaszka'],
  ['kość udow',    'Kość_udowa'], ['kości udow', 'Kość_udowa'],
  ['rdzeń kręgow', 'Rdzeń_kręgowy'], ['rdzeni', 'Rdzeń_kręgowy'],
  ['kręgosłup',    'Kręgosłup'],
  ['nos',          'Nos'],
  ['oko',          'Oko'],   ['siatkówk',  'Siatkówka'],
  ['ucho',         'Ucho'],  ['ucha',      'Ucho'],
  ['język',        'Język'],
  ['żebr',         'Żebra'],
  ['migdał',       'Migdałki'],
  ['ślinianki',    'Ślinianki'], ['ślinianki', 'Ślinianki'],
  ['jądr',         'Jądra'],  ['moszcz', 'Jądra'], ['moszn', 'Jądra'],
  ['jajnik',       'Jajniki'],
  ['macic',        'Macica'],
  ['pęcherz',      'Pęcherz_moczowy'],
  ['moczowód',     'Moczowody'], ['moczowod', 'Moczowody'],
  ['cewk',         'Cewka_moczowa'],
  ['nefron',       'Nefron'],
  ['tętnic',       'Tętnice'],  ['tętno', 'Tętnice'], ['aort', 'Tętnice'],
  ['żył',          'Żyły'],
  ['kapilar',      'Kapilary'],
  ['erytrocyt',    'Erytrocyty'],
  ['osocz',        'Osocze'],
  ['chłonk',       'Chłonka'],
  ['węzł',         'Węzły_chłonne'],
  ['śledzion',     'Śledziona'],
  ['grasic',       'Grasica'],  ['grascę', 'Grasica'], ['grasc', 'Grasica'],
  ['przepon',      'Przepona'],
  ['oskrzel',      'Oskrzela'],
  ['pęcherzyk',    'Pęcherzyki_płucne'],
  ['biceps',       'Triceps'],  ['triceps', 'Triceps'], ['ramienn', 'Triceps'],
  ['ścięgn',       'Ścięgna'],
  ['nerw',         'Nerwy'],
  ['neuron',       'Neurony'],
  ['synaps',       'Synapsy'],
  ['neurotransmit','Neurotransmiter'],
  ['hormon',       'Hormony'],
  ['insulina',     'Insulina'], ['insulin', 'Insulina'],
  ['glukagon',     'Glukagon'],
  ['skór',         'Skóra'],
  ['naskórek',     'Naskórek'], ['naskórk', 'Naskórek'],
  ['tkanka podskór','Tkanka_podskórna'],
  ['włos',         'Włosy'],
  ['paznokci',     'Paznokcie'],
  ['gruczoł pot',  'Gruczoły_potowe'],
  ['gruczoł łoj',  'Gruczoły_łojowe'],
  ['przysadk',     'Przysadka'],
  ['zapłodni',     'Zapłodnienie'],
  ['plemnk',       'Plemniki'], ['plemnik', 'Plemniki'],
  ['komórk jajow', 'Komórka_jajowa'],
  ['miednic',      'Miednica'],
  ['rzepk',        'Rzepka'],
  ['staw ',        'Stawy'],
  ['naczynia limf','Naczynia_limfatyczne'],
  ['naczynia krw', 'Tętnice'],
  ['rdzenia kręgow', 'Rdzeń_kręgowy'],
  ['kości udow',   'Kość_udowa'],
  ['największy staw', 'Stawy'],
  ['staw kolanow', 'Stawy'],
  ['gruczołów pot', 'Gruczoły_potowe'],
];

/**
 * Try to find an organ key by scanning the question text (p field).
 * Handles Polish declension via stem matching.
 */
export function resolveFromQuestion(p) {
  if (!p) return null;
  const lower = p.toLowerCase();
  // Try exact ORGAN_POS keys
  for (const key of Object.keys(ORGAN_POS)) {
    const kl = key.replace(/_/g, ' ').toLowerCase();
    if (lower.includes(kl)) return key;
  }
  // Try OK_MAP keys
  for (const [k, v] of Object.entries(OK_MAP)) {
    if (lower.includes(k.toLowerCase())) return v;
  }
  // Try stem matching
  for (const [stem, key] of STEM_MAP) {
    if (lower.includes(stem.toLowerCase())) return key;
  }
  return null;
}

/**
 * Resolve organ key from TAP exercise — tries ok field, then question text.
 */
export function resolveTapOrgan(ex) {
  return resolveOrganKey(ex.ok) || resolveFromQuestion(ex.p) || null;
}

/**
 * iconMapping.js
 *
 * Mapowanie pojęć anatomicznych → ikony z Iconify.
 * Format: 'NazwaAscii': 'prefix:nazwa-ikony'
 *
 * Zasada: każde pojęcie powinno mieć UNIKALNĄ ikonę
 * lub dzielić ikonę tylko z pojęciem z tej samej kategorii
 * (np. Nerka/Nerki, Synapsa/Synapsy).
 *
 * Źródła ikon:
 *   healthicons  — WHO Health Icons (MIT license, no attribution required)
 *   game-icons   — Game Icons (CC BY 3.0)
 *   medical-icon — Medical Icons (MIT)
 */

export const ICON_MAP = {

  // ── GŁOWA / MÓZG ──────────────────────────────────────────────
  'Mozg':          'healthicons:neurology',          // mózg = brain
  'Mozdzek':       'healthicons:head',               // móżdżek = tylna część głowy
  'Przysadka':     'healthicons:enzyme',             // gruczoł endokrynny = cząsteczka
  'Czaszka':       'healthicons:skull',              // czaszka = skull
  'Oko':           'healthicons:eye',                // oko
  'Ucho':          'healthicons:ear',                // ucho
  'Nos':           'healthicons:nose',               // nos
  'Usta':          'healthicons:mouth',              // usta/wargi
  'Jezyk':         'game-icons:tongue',              // język = tongue (z ustami)
  'Siatkowka':     'healthicons:eye',                // siatkówka ≈ oko (brak lepszej ikony)
  'Receptory':     'healthicons:nerve',              // receptory = zakończenia nerwowe

  // ── SZYJA ──────────────────────────────────────────────────────
  'Slinianki':     'healthicons:tooth',              // ślinianki = gruczoły w okolicach szczęki
  'Krtan':         'medical-icon:ear-nose-throat',   // krtań = ENT
  'Tarczyca':      'healthicons:thyroid',            // tarczyca = thyroid
  'Migdalki':      'healthicons:lymph-nodes',        // migdałki = tkanka limfoidalna
  'Tchawica':      'healthicons:lungs',              // tchawica = widoczna w ikonie płuc
  'Przelyk':       'healthicons:stomach',            // przełyk → prowadzi do żołądka
  'Wezly_chlonne': 'healthicons:lymph-nodes',        // węzły chłonne

  // ── KLATKA PIERSIOWA ──────────────────────────────────────────
  'Serce':                      'healthicons:heart-organ',   // serce
  'Miesien_sercowy':            'healthicons:heart-organ',   // mięsień sercowy ≈ serce
  'Pluca':                      'healthicons:lungs',         // płuca
  'Pecherzyki_plucne':          'healthicons:bacteria',      // pęcherzyki płucne = mikroskopowe kuleczki
  'Oskrzela':                   'healthicons:lungs',         // oskrzela = część płuc
  'Przepona':                   'healthicons:body',          // przepona = środkowa część sylwetki
  'Zebra':                      'healthicons:skeleton',      // żebra = szkielet
  'Grasica':                    'healthicons:antibody',      // grasica = produkuje limfocyty T (immunologia)
  'Tetnice':                    'healthicons:blood-vessel',  // tętnice = naczynia krwionośne (pełne)
  'Zyly':                       'healthicons:blood-vessel',  // żyły → użyje wariantu outline w CSS
  'Kapilary':                   'healthicons:blood-cells',   // kapilary = mikroskopowe, jak krwinki
  'Erytrocyty':                 'healthicons:blood-cells',   // erytrocyty = krwinki czerwone ✓
  'Osocze':                     'healthicons:blood-drop',    // osocze = ciecz/kropla
  'Chlonka':                    'healthicons:lymph-nodes',   // chłonka ≈ węzły chłonne
  'Naczynia_limfatyczne':       'healthicons:blood-vessel',  // naczynia limfatyczne = sieć naczyń

  // ── GÓRNA JAMA BRZUSZNA ───────────────────────────────────────
  'Watroba':       'healthicons:liver',              // wątroba
  'Zoladek':       'healthicons:stomach',            // żołądek
  'Sledziona':     'healthicons:spleen',             // śledziona
  'Trzustka':      'healthicons:pancreas',           // trzustka

  // ── JAMA BRZUSZNA ─────────────────────────────────────────────
  'Jelito_cienkie':        'healthicons:intestine',  // jelito cienkie
  'Jelito_grube':          'healthicons:colon',      // jelito grube
  'Nerki':                 'healthicons:kidneys',    // nerki (obie)
  'Nerka':                 'healthicons:kidneys',    // nerka (jedna)
  'Nadnercza':             'healthicons:gallbladder',// nadnercza = gruczoły na nerkach (jak pęcherzyk na wątrobie)
  'Tetnica_nerkowa':       'healthicons:blood-vessel',// tętnica nerkowa = naczynie
  'Nefron':                'healthicons:cell-nuclei',// nefron = mikroskopowa jednostka nerki
  'Moczowody':             'healthicons:bladder',    // moczowody → pęcherz
  'Kregoslup':             'healthicons:spine',      // kręgosłup
  'Rdzen_kregowy':         'healthicons:spine',      // rdzeń kręgowy ≈ kręgosłup

  // ── MIEDNICA ──────────────────────────────────────────────────
  'Pecherz_moczowy':       'healthicons:bladder',    // pęcherz moczowy ✓
  'Cewka_moczowa':         'healthicons:bladder',    // cewka moczowa ≈ pęcherz
  'Macica':                'healthicons:female-reproductive-system', // macica
  'Jajniki':               'healthicons:female-reproductive-system', // jajniki
  'Komorka_jajowa':        'healthicons:dna',        // komórka jajowa = poziom komórkowy/DNA
  'Zaplodnienie':          'healthicons:dna',        // zapłodnienie = połączenie DNA
  'Jadra':                 'healthicons:testicles',  // jądra
  'Plemniki':              'healthicons:testicles',  // plemniki ≈ jądra
  'Miednica':              'healthicons:skeleton',   // miednica = kość

  // ── SZKIELET ──────────────────────────────────────────────────
  'Kosc_udowa':    'healthicons:leg',                // kość udowa = noga
  'Rzepka':        'healthicons:joints',             // rzepka = staw
  'Chrzastka':     'healthicons:joints',             // chrząstka ≈ staw
  'Stawy':         'healthicons:joints',             // stawy ✓

  // ── MIĘŚNIE ───────────────────────────────────────────────────
  'Triceps':                          'healthicons:arm',        // triceps = ramię
  'Miesnie_poprzecznie_prazkowane':   'healthicons:arm',        // mięśnie poprz. = ramię
  'Miesnie_gladkie':                  'healthicons:intestine',  // mięśnie gładkie = jelita (klasyczne gładkie)
  'Sciegna':                          'healthicons:arm',        // ścięgna = ramię

  // ── UKŁAD NERWOWY ─────────────────────────────────────────────
  'Nerwy':          'healthicons:nerve',             // nerwy = neuron
  'Neurony':        'healthicons:nerve',             // neurony = neuron (nie mózg!)
  'Synapsy':        'healthicons:cell-nuclei',       // synapsy = poziom komórkowy (≠ neuron)
  'Synapsa':        'healthicons:cell-nuclei',       // synapsa = jak wyżej
  'Neurotransmiter':'healthicons:enzyme',            // neurotransmiter = cząsteczka chemiczna
  'Odruchy':        'healthicons:spine',             // odruchy = rdzeń kręgowy (łuk odruchowy)

  // ── UKŁAD HORMONALNY ──────────────────────────────────────────
  'Hormony':        'healthicons:antibody',          // hormony = cząsteczki sygnałowe (Y-shape)
  'Glukagon':       'healthicons:dna',               // glukagon = hormon (inaczej niż insulina)
  'Insulina':       'game-icons:syringe',            // insulina = strzykawka (wszyscy kojarzą)

  // ── SKÓRA ─────────────────────────────────────────────────────
  'Skora':                 'healthicons:tissue',     // skóra = tkanka
  'Naskorek':              'healthicons:bacteria',   // naskórek = zewnętrzna warstwa, płaskie komórki
  'Skora_wlasciwa':        'healthicons:tissue',     // skóra właściwa ≈ tkanka (brak lepszej)
  'Tkanka_podskorna':      'healthicons:body',       // tkanka podskórna = głęboka warstwa ciała
  'Wlosy':                 'healthicons:head',       // włosy = na głowie
  'Paznokcie':             'healthicons:foot',       // paznokcie = na stopie/dłoni
  'Gruczoly_potowe':       'healthicons:blood-drop', // gruczoły potowe = wydzielają krople
  'Gruczoly_lojowe':       'healthicons:gallbladder',// gruczoły łojowe = wydzielają sebum (jak pęcherzyk żółciowy)
};

/**
 * Zwraca URL Iconify SVG dla danej nazwy pojęcia (klucz ASCII).
 */
export function getIconUrl(asciiKey, color = '4A6FA5', size = 256) {
  const icon = ICON_MAP[asciiKey];
  if (!icon) return null;
  const [prefix, name] = icon.split(':');
  return `https://api.iconify.design/${prefix}/${name}.svg?color=%23${color}&width=${size}&height=${size}`;
}

/**
 * Zwraca URL Supabase Storage dla danej nazwy pojęcia.
 */
const SUPABASE = 'https://srxnyexprlymtmorknan.supabase.co';
export function getStorageUrl(asciiKey) {
  return `${SUPABASE}/storage/v1/object/public/illustrations/${asciiKey}.png`;
}

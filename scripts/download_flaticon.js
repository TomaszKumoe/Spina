#!/usr/bin/env node
/**
 * download_flaticon.js
 * Szuka ikonek na Flaticon (darmowe, flat+color) i pobiera PNG 512px z CDN.
 * Nie wymaga API key — CDN jest publiczny.
 */
const https = require('https');
const fs    = require('fs');
const path  = require('path');

const OUT = path.join(__dirname, '..', 'icons_clean');
fs.mkdirSync(OUT, { recursive: true });

// Polish concept key → English search term
const SEARCH_MAP = {
  'Mozg':          'brain anatomy',
  'Mozdzek':       'cerebellum',
  'Przysadka':     'pituitary gland',
  'Czaszka':       'skull',
  'Oko':           'eye anatomy',
  'Ucho':          'ear anatomy',
  'Nos':           'nose anatomy',
  'Usta':          'mouth lips',
  'Jezyk':         'tongue anatomy',
  'Siatkowka':     'retina eye',
  'Receptory':     'nerve receptor',
  'Slinianki':     'salivary gland',
  'Krtan':         'larynx throat',
  'Tarczyca':      'thyroid gland',
  'Migdalki':      'tonsils',
  'Tchawica':      'trachea',
  'Przelyk':       'esophagus',
  'Wezly_chlonne': 'lymph node',
  'Serce':         'heart organ',
  'Miesien_sercowy':'heart muscle',
  'Pluca':         'lungs',
  'Pecherzyki_plucne':'alveoli lungs',
  'Oskrzela':      'bronchi',
  'Przepona':      'diaphragm',
  'Zebra':         'ribs skeleton',
  'Grasica':       'thymus',
  'Tetnice':       'artery blood',
  'Zyly':          'vein blood',
  'Kapilary':      'capillary',
  'Erytrocyty':    'red blood cells',
  'Osocze':        'blood drop',
  'Chlonka':       'lymph',
  'Naczynia_limfatyczne':'lymph vessel',
  'Watroba':       'liver organ',
  'Zoladek':       'stomach organ',
  'Sledziona':     'spleen',
  'Trzustka':      'pancreas',
  'Jelito_cienkie':'small intestine',
  'Jelito_grube':  'colon large intestine',
  'Nerki':         'kidneys',
  'Nerka':         'kidney organ',
  'Nadnercza':     'adrenal gland',
  'Tetnica_nerkowa':'kidney artery',
  'Nefron':        'nephron kidney',
  'Moczowody':     'ureter',
  'Kregoslup':     'spine vertebra',
  'Rdzen_kregowy': 'spinal cord',
  'Pecherz_moczowy':'bladder urinary',
  'Cewka_moczowa': 'urethra',
  'Macica':        'uterus',
  'Jajniki':       'ovary',
  'Komorka_jajowa':'egg cell ovum',
  'Zaplodnienie':  'fertilization sperm',
  'Jadra':         'testicles',
  'Plemniki':      'sperm',
  'Miednica':      'pelvis bone',
  'Kosc_udowa':    'femur bone',
  'Rzepka':        'kneecap patella',
  'Chrzastka':     'cartilage joint',
  'Stawy':         'joint knee',
  'Triceps':       'arm muscle triceps',
  'Miesnie_poprzecznie_prazkowane':'skeletal muscle',
  'Miesnie_gladkie':'smooth muscle intestine',
  'Sciegna':       'tendon',
  'Nerwy':         'nerve',
  'Neurony':       'neuron brain',
  'Synapsy':       'synapse neuron',
  'Synapsa':       'synapse',
  'Neurotransmiter':'neurotransmitter molecule',
  'Odruchy':       'reflex nervous system',
  'Hormony':       'hormone molecule',
  'Glukagon':      'glucagon pancreas',
  'Insulina':      'insulin syringe injection',
  'Skora':         'skin dermis',
  'Naskorek':      'skin layer epidermis',
  'Skora_wlasciwa':'dermis skin',
  'Tkanka_podskorna':'tissue fat subcutaneous',
  'Wlosy':         'hair follicle',
  'Paznokcie':     'fingernail',
  'Gruczoly_potowe':'sweat gland',
  'Gruczoly_lojowe':'sebaceous gland',
};

function get(url) {
  return new Promise((resolve, reject) => {
    const opts = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      }
    };
    const req = https.get(url, opts, res => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return resolve(get(res.headers.location));
      }
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.setTimeout(15000, () => { req.destroy(); reject(new Error('timeout')); });
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const opts = {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    };
    const file = fs.createWriteStream(dest);
    https.get(url, opts, res => {
      if (res.statusCode !== 200) { file.close(); reject(new Error('HTTP ' + res.statusCode)); return; }
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', reject);
  });
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function findIconId(term) {
  const url = `https://www.flaticon.com/search?word=${encodeURIComponent(term)}&license=free&color=color&style=flat`;
  try {
    const { status, body } = await get(url);
    if (status !== 200) return null;
    // Extract first PNG from CDN
    const match = body.match(/cdn-icons-png\.flaticon\.com\/128\/(\d+)\/(\d+)\.png/);
    if (match) return { pack: match[1], id: match[2] };
  } catch(e) {}

  // Fallback: without style=flat filter
  try {
    const url2 = `https://www.flaticon.com/search?word=${encodeURIComponent(term)}&license=free&color=color`;
    const { status, body } = await get(url2);
    if (status !== 200) return null;
    const match = body.match(/cdn-icons-png\.flaticon\.com\/128\/(\d+)\/(\d+)\.png/);
    if (match) return { pack: match[1], id: match[2] };
  } catch(e) {}

  return null;
}

async function main() {
  console.log(`\n${'─'.repeat(60)}`);
  console.log(` download_flaticon — pobieranie ${Object.keys(SEARCH_MAP).length} ikon`);
  console.log(`${'─'.repeat(60)}\n`);
  console.log(` Output: ${OUT}\n`);

  let ok = 0, fail = 0;
  const failed = [];

  for (const [key, term] of Object.entries(SEARCH_MAP)) {
    process.stdout.write(`  ${key.padEnd(35)} (${term})\n`);

    const found = await findIconId(term);
    await sleep(500);

    if (!found) {
      process.stdout.write(`    ✗ nie znaleziono\n`);
      fail++;
      failed.push(key);
      continue;
    }

    const cdnUrl = `https://cdn-icons-png.flaticon.com/512/${found.pack}/${found.id}.png`;
    const dest = path.join(OUT, key + '.png');

    try {
      await downloadFile(cdnUrl, dest);
      const size = fs.statSync(dest).size;
      process.stdout.write(`    ✓ ${found.pack}/${found.id}.png (${(size/1024).toFixed(1)}KB)\n`);
      ok++;
    } catch(e) {
      process.stdout.write(`    ✗ download error: ${e.message}\n`);
      fail++;
      failed.push(key);
    }

    await sleep(300);
  }

  console.log(`\n${'─'.repeat(60)}`);
  console.log(` OK: ${ok}  Błędy: ${fail}`);
  if (failed.length) console.log(` Brakuje: ${failed.join(', ')}`);
  console.log(`${'─'.repeat(60)}\n`);
}

main().catch(console.error);

#!/usr/bin/env node
const https = require('https');
const fs    = require('fs');
const path  = require('path');

const OUT = path.join(__dirname, '..', 'icons_clean');
fs.mkdirSync(OUT, { recursive: true });

const URLS = {
  'Mozg':         'https://cdn-icons-png.flaticon.com/512/12194/12194061.png',
  'Mozdzek':      'https://cdn-icons-png.flaticon.com/512/6969/6969711.png',
  'Przysadka':    'https://cdn-icons-png.flaticon.com/512/18048/18048596.png',
  'Czaszka':      'https://cdn-icons-png.flaticon.com/512/2864/2864368.png',
  'Oko':          'https://cdn-icons-png.flaticon.com/512/6969/6969757.png',
  'Ucho':         'https://cdn-icons-png.flaticon.com/512/508/508740.png',
  'Nos':          'https://cdn-icons-png.flaticon.com/512/10509/10509975.png',
  'Usta':         'https://cdn-icons-png.flaticon.com/512/4702/4702203.png',
  'Jezyk':        'https://cdn-icons-png.flaticon.com/512/2985/2985722.png',
  'Siatkowka':    'https://cdn-icons-png.flaticon.com/512/6800/6800904.png',
  'Receptory':    'https://cdn-icons-png.flaticon.com/512/8046/8046097.png',
  'Slinianki':    'https://cdn-icons-png.flaticon.com/512/5877/5877844.png',
  'Krtan':        'https://cdn-icons-png.flaticon.com/512/18053/18053282.png',
  'Tarczyca':     'https://cdn-icons-png.flaticon.com/512/6432/6432064.png',
  'Migdalki':     'https://cdn-icons-png.flaticon.com/512/6672/6672777.png',
  'Tchawica':     'https://cdn-icons-png.flaticon.com/512/4710/4710043.png',
  'Przelyk':      'https://cdn-icons-png.flaticon.com/512/4710/4710031.png',
  'Wezly_chlonne':'https://cdn-icons-png.flaticon.com/512/7372/7372108.png',
  'Serce':        'https://cdn-icons-png.flaticon.com/512/7292/7292483.png',
  'Miesien_sercowy':'https://cdn-icons-png.flaticon.com/512/18905/18905298.png',
  'Pluca':        'https://cdn-icons-png.flaticon.com/512/7787/7787783.png',
  'Pecherzyki_plucne':'https://cdn-icons-png.flaticon.com/512/9286/9286170.png',
  'Oskrzela':     'https://cdn-icons-png.flaticon.com/512/2259/2259768.png',
  'Przepona':     'https://cdn-icons-png.flaticon.com/512/13514/13514171.png',
  'Zebra':        'https://cdn-icons-png.flaticon.com/512/6800/6800956.png',
  'Grasica':      'https://cdn-icons-png.flaticon.com/512/18163/18163794.png',
  'Tetnice':      'https://cdn-icons-png.flaticon.com/512/3817/3817891.png',
  'Zyly':         'https://cdn-icons-png.flaticon.com/512/2864/2864320.png',
  'Kapilary':     'https://cdn-icons-png.flaticon.com/512/3904/3904449.png',
  'Erytrocyty':   'https://cdn-icons-png.flaticon.com/512/10784/10784622.png',
  'Osocze':       'https://cdn-icons-png.flaticon.com/512/18232/18232792.png',
  'Chlonka':      'https://cdn-icons-png.flaticon.com/512/18420/18420985.png',
  'Naczynia_limfatyczne':'https://cdn-icons-png.flaticon.com/512/3323/3323154.png',
  'Watroba':      'https://cdn-icons-png.flaticon.com/512/8855/8855321.png',
  'Zoladek':      'https://cdn-icons-png.flaticon.com/512/508/508794.png',
  'Sledziona':    'https://cdn-icons-png.flaticon.com/512/4702/4702268.png',
  'Trzustka':     'https://cdn-icons-png.flaticon.com/512/2864/2864303.png',
  'Jelito_cienkie':'https://cdn-icons-png.flaticon.com/512/13576/13576259.png',
  'Jelito_grube': 'https://cdn-icons-png.flaticon.com/512/8855/8855323.png',
  'Nerki':        'https://cdn-icons-png.flaticon.com/512/954/954394.png',
  'Nerka':        'https://cdn-icons-png.flaticon.com/512/954/954394.png',
  'Nadnercza':    'https://cdn-icons-png.flaticon.com/512/5877/5877854.png',
  'Tetnica_nerkowa':'https://cdn-icons-png.flaticon.com/512/14283/14283141.png',
  'Nefron':       'https://cdn-icons-png.flaticon.com/512/13513/13513979.png',
  'Moczowody':    'https://cdn-icons-png.flaticon.com/512/13230/13230823.png',
  'Kregoslup':    'https://cdn-icons-png.flaticon.com/512/5877/5877825.png',
  'Rdzen_kregowy':'https://cdn-icons-png.flaticon.com/512/11604/11604209.png',
  'Pecherz_moczowy':'https://cdn-icons-png.flaticon.com/512/17037/17037641.png',
  'Cewka_moczowa':'https://cdn-icons-png.flaticon.com/512/18048/18048624.png',
  'Macica':       'https://cdn-icons-png.flaticon.com/512/3790/3790509.png',
  'Jajniki':      'https://cdn-icons-png.flaticon.com/512/9091/9091574.png',
  'Komorka_jajowa':'https://cdn-icons-png.flaticon.com/512/9091/9091699.png',
  'Zaplodnienie': 'https://cdn-icons-png.flaticon.com/512/4406/4406044.png',
  'Jadra':        'https://cdn-icons-png.flaticon.com/512/7924/7924866.png',
  'Plemniki':     'https://cdn-icons-png.flaticon.com/512/8306/8306787.png',
  'Miednica':     'https://cdn-icons-png.flaticon.com/512/6800/6800948.png',
  'Kosc_udowa':   'https://cdn-icons-png.flaticon.com/512/3816/3816920.png',
  'Rzepka':       'https://cdn-icons-png.flaticon.com/512/1757/1757790.png',
  'Chrzastka':    'https://cdn-icons-png.flaticon.com/512/7924/7924898.png',
  'Stawy':        'https://cdn-icons-png.flaticon.com/512/3782/3782094.png',
  'Triceps':      'https://cdn-icons-png.flaticon.com/512/6584/6584013.png',
  'Miesnie_poprzecznie_prazkowane':'https://cdn-icons-png.flaticon.com/512/1664/1664790.png',
  'Miesnie_gladkie':'https://cdn-icons-png.flaticon.com/512/9286/9286778.png',
  'Sciegna':      'https://cdn-icons-png.flaticon.com/512/14436/14436827.png',
  'Nerwy':        'https://cdn-icons-png.flaticon.com/512/11603/11603985.png',
  'Neurony':      'https://cdn-icons-png.flaticon.com/512/18232/18232999.png',
  'Synapsy':      'https://cdn-icons-png.flaticon.com/512/18232/18232999.png',
  'Synapsa':      'https://cdn-icons-png.flaticon.com/512/18233/18233000.png',
  'Neurotransmiter':'https://cdn-icons-png.flaticon.com/512/1233/1233846.png',
  'Odruchy':      'https://cdn-icons-png.flaticon.com/512/2491/2491360.png',
  'Hormony':      'https://cdn-icons-png.flaticon.com/512/7560/7560188.png',
  'Glukagon':     'https://cdn-icons-png.flaticon.com/512/8730/8730535.png',
  'Insulina':     'https://cdn-icons-png.flaticon.com/512/5940/5940027.png',
  'Skora':        'https://cdn-icons-png.flaticon.com/512/4558/4558350.png',
  'Naskorek':     'https://cdn-icons-png.flaticon.com/512/4148/4148611.png',
  'Skora_wlasciwa':'https://cdn-icons-png.flaticon.com/512/3514/3514001.png',
  'Tkanka_podskorna':'https://cdn-icons-png.flaticon.com/512/9962/9962685.png',
  'Wlosy':        'https://cdn-icons-png.flaticon.com/512/4615/4615577.png',
  'Paznokcie':    'https://cdn-icons-png.flaticon.com/512/16467/16467113.png',
  'Gruczoly_potowe':'https://cdn-icons-png.flaticon.com/512/7922/7922932.png',
  'Gruczoly_lojowe':'https://cdn-icons-png.flaticon.com/512/11211/11211007.png',
};

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      if (res.statusCode !== 200) { file.close(); reject(new Error('HTTP ' + res.statusCode)); return; }
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', reject);
  });
}

async function main() {
  const entries = Object.entries(URLS);
  let ok = 0, fail = 0;
  console.log(`Downloading ${entries.length} icons to ${OUT}\n`);
  for (const [name, url] of entries) {
    const dest = path.join(OUT, name + '.png');
    try {
      await download(url, dest);
      const kb = (fs.statSync(dest).size / 1024).toFixed(1);
      process.stdout.write(`  ✓ ${name.padEnd(35)} ${kb}KB\n`);
      ok++;
    } catch(e) {
      process.stdout.write(`  ✗ ${name}: ${e.message}\n`);
      fail++;
    }
  }
  console.log(`\nDone: ${ok} ok, ${fail} failed`);
}

main();

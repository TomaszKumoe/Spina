#!/usr/bin/env node
/**
 * fix-tap-exercises.js
 *
 * Zamienia ćwiczenia TAP (sylwetka ciała) na ELIM (wybór z obrazkami).
 * Tryb domyślny: --dry-run (tylko raport, bez zapisu)
 * Tryb zapisu:   --apply
 *
 * node scripts/fix-tap-exercises.js --dry-run
 * node scripts/fix-tap-exercises.js --apply
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const SUPABASE_URL = 'https://srxnyexprlymtmorknan.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyeG55ZXhwcmx5bXRtb3JrbmFuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYyNDc0MywiZXhwIjoyMDg1MjAwNzQzfQ.568cuklYMpujKXxv9d0lIY2Gs0MIHyr_i5GonAbhjBw';

const DRY_RUN = !process.argv.includes('--apply');
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

// ── organ resolution ──────────────────────────────────────────────────────────

const ORGAN_NAMES = [
  'Usta','Przełyk','Żołądek','Wątroba','Trzustka','Jelito cienkie','Jelito grube',
  'Śledziona','Serce','Płuca','Nerki','Nerka','Mózg','Móżdżek','Rdzeń kręgowy',
  'Krtań','Tarczyca','Przepona','Tchawica','Nos','Ucho','Oko','Język','Ślinianki',
  'Czaszka','Kość udowa','Rzepka','Pęcherz moczowy','Moczowody','Cewka moczowa',
  'Macica','Jajniki','Jądra','Nefron','Tętnice','Żyły','Aorta','Kapilary',
  'Erytrocyty','Osocze','Grasica','Migdałki','Skóra','Naskórek','Kręgosłup',
  'Węzły chłonne','Ścięgna','Siatkówka','Nadnercza','Przysadka','Insulina',
  'Glukagon','Hormony','Żebra','Oskrzela','Śledziona','Przepona','Biceps','Triceps',
  'Chłonka','Naczynia limfatyczne','Skóra właściwa','Tkanka podskórna',
  'Gruczoły potowe','Gruczoły łojowe','Włosy','Paznokcie','Receptory','Miednica',
  'Pęcherzyki płucne','Komórka jajowa','Plemniki','Zapłodnienie',
];

const STEM_MAP = [
  ['trzustk','Trzustka'],['wątro','Wątroba'],['żołąd','Żołądek'],
  ['serce','Serce'],['mózg','Mózg'],['móżdżk','Móżdżek'],
  ['nerk','Nerki'],['płuc','Płuca'],['tchawic','Tchawica'],
  ['przełyk','Przełyk'],['krtań','Krtań'],['krtani','Krtań'],
  ['śledzion','Śledziona'],['tarczyc','Tarczyca'],['czaszk','Czaszka'],
  ['kość udow','Kość udowa'],['rdzeń kręgow','Rdzeń kręgowy'],
  ['kręgosłup','Kręgosłup'],['usta','Usta'],['ust ','Usta'],
  ['nos','Nos'],['oko','Oko'],['ucho','Ucho'],['język','Język'],
  ['ślinianki','Ślinianki'],['żebr','Żebra'],['migdał','Migdałki'],
  ['jądr','Jądra'],['moszn','Jądra'],['jajnik','Jajniki'],['macic','Macica'],
  ['pęcherz moczow','Pęcherz moczowy'],['moczowód','Moczowody'],
  ['cewk','Cewka moczowa'],['nefron','Nefron'],['tętnic','Tętnice'],
  ['aort','Tętnice'],['żył','Żyły'],['kapilar','Kapilary'],
  ['erytrocyt','Erytrocyty'],['osocz','Osocze'],['chłonk','Chłonka'],
  ['węzł','Węzły chłonne'],['grasic','Grasica'],['przepon','Przepona'],
  ['oskrzel','Oskrzela'],['biceps','Biceps'],['triceps','Triceps'],
  ['ścięgn','Ścięgna'],['siatkówk','Siatkówka'],['naskórek','Naskórek'],
  ['naskórk','Naskórek'],['skóra właściw','Skóra właściwa'],
  ['tkanka podskór','Tkanka podskórna'],['gruczoł pot','Gruczoły potowe'],
  ['gruczoł łoj','Gruczoły łojowe'],['przysadk','Przysadka'],
  ['insulina','Insulina'],['insulin','Insulina'],['glukagon','Glukagon'],
  ['hormon','Hormony'],['płuca','Płuca'],['miednic','Miednica'],
  ['pęcherzyk płuc','Pęcherzyki płucne'],['serce','Serce'],['serca','Serce'],
  ['skóra','Skóra'],['skór','Skóra'],['nadnerczy','Nadnercza'],
  ['nadnerczach','Nadnercza'],['nadnercz','Nadnercza'],
  ['śledzian','Śledziona'],
  ['nerw','Nerwy'],['neuron','Neurony'],['synaps','Synapsy'],['aksonu','Neurony'],
  ['kolano','Rzepka'],['kolanow','Rzepka'],['rzepk','Rzepka'],
  ['udo ','Kość udowa'],['udow','Kość udowa'],
  ['mięśni szkielet','Triceps'],['mięśni gładk','Mięśnie gładkie'],
  ['mięśni poprzecz','Triceps'],
  ['jajowód','Jajniki'],['zapłodni','Jajniki'],['plemnik','Jądra'],
  ['grascę','Grasica'],['grascą','Grasica'],['rdzenia','Rdzeń kręgowy'],
];

const NAME_MAP = {};
ORGAN_NAMES.forEach(n => { NAME_MAP[n.toLowerCase()] = n; });

function resolveOrgan(ok, p) {
  // 1. direct name match in ok
  const okLow = (ok || '').toLowerCase().trim();
  if (NAME_MAP[okLow]) return NAME_MAP[okLow];

  // 2. stem match in ok
  for (const [stem, name] of STEM_MAP) {
    if (okLow.includes(stem)) return name;
  }

  // 3. stem match in p (question)
  const pLow = (p || '').toLowerCase();
  for (const name of ORGAN_NAMES) {
    if (pLow.includes(name.toLowerCase())) return name;
  }
  for (const [stem, name] of STEM_MAP) {
    if (pLow.includes(stem)) return name;
  }

  return null;
}

// ── distractor pool per body system ──────────────────────────────────────────

const SYSTEM_POOLS = {
  digestive: ['Usta','Przełyk','Żołądek','Wątroba','Trzustka','Jelito cienkie','Jelito grube','Śledziona'],
  respiratory: ['Płuca','Tchawica','Krtań','Oskrzela','Przepona','Nos'],
  circulatory: ['Serce','Tętnice','Żyły','Kapilary','Erytrocyty','Aorta'],
  nervous: ['Mózg','Móżdżek','Rdzeń kręgowy','Nerwy','Neurony'],
  urinary: ['Nerki','Pęcherz moczowy','Moczowody','Cewka moczowa','Nefron'],
  endocrine: ['Tarczyca','Przysadka','Trzustka','Nadnercza','Insulina','Glukagon'],
  skeletal: ['Czaszka','Kość udowa','Rzepka','Kręgosłup','Żebra'],
  lymphatic: ['Śledziona','Grasica','Migdałki','Węzły chłonne','Chłonka'],
  sensory: ['Oko','Ucho','Nos','Język','Siatkówka','Ślinianki'],
  skin: ['Skóra','Naskórek','Skóra właściwa','Tkanka podskórna','Gruczoły potowe'],
  reproductive: ['Jądra','Jajniki','Macica','Miednica'],
  muscle: ['Biceps','Triceps','Ścięgna','Przepona'],
};

const GLOBAL_POOL = ['Serce','Mózg','Wątroba','Płuca','Nerki','Żołądek','Trzustka','Jelito grube'];

function findPool(organ) {
  for (const pool of Object.values(SYSTEM_POOLS)) {
    if (pool.includes(organ)) return pool;
  }
  return GLOBAL_POOL;
}

function pickDistractors(organ, lessonOrganPool, count = 2) {
  // Prefer organs from same lesson (contextually relevant)
  const fromLesson = lessonOrganPool.filter(o => o !== organ);
  // Then fill from system pool
  const fromSystem = findPool(organ).filter(o => o !== organ && !fromLesson.includes(o));
  // Then global fallback
  const fromGlobal = GLOBAL_POOL.filter(o => o !== organ && !fromLesson.includes(o) && !fromSystem.includes(o));

  const combined = [...fromLesson, ...fromSystem, ...fromGlobal];
  // Pick unique, shuffle deterministically enough
  const unique = [...new Set(combined)];
  return unique.slice(0, count);
}

// ── collect lesson-level organ pool ──────────────────────────────────────────

function collectLessonOrgans(exercises) {
  const organs = new Set();
  exercises.forEach(e => {
    if (e.t === 'IDENTIFY' && e.w) organs.add(e.w);
    if (e.t === 'ELIM' && e.ok) organs.add(e.ok);
    if (e.t === 'FUNC1' && e.org) organs.add(e.org);
    if (e.t === 'FUNC3' && e.data) e.data.forEach(d => d.o && organs.add(d.o));
    if (e.t === 'MATCH' && e.pairs) e.pairs.forEach(p => organs.add(p));
  });
  return [...organs].filter(o => NAME_MAP[o.toLowerCase()] || ORGAN_NAMES.includes(o));
}

// ── convert single TAP → ELIM ─────────────────────────────────────────────────

function convertTap(ex, lessonOrganPool) {
  const organ = resolveOrgan(ex.ok, ex.p);
  if (!organ) return null; // can't resolve → skip

  const distractors = pickDistractors(organ, lessonOrganPool, 2);
  if (distractors.length < 2) return null; // not enough distractors

  return {
    t: 'ELIM',
    p: ex.p || `Który organ to ${organ}?`,
    ok: organ,
    no: distractors,
    why: '',
  };
}

// ── main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(DRY_RUN ? '=== DRY RUN (bez zmian w DB) ===' : '=== APPLY MODE — zapis do DB ===');

  const backup = JSON.parse(fs.readFileSync('backups/lessons_v3_backup_2026-04-14T14-16-56.json', 'utf8'));

  let converted = 0, skipped = 0, failedResolve = 0;
  const updates = [];

  backup.forEach(row => {
    let content;
    try { content = typeof row.content === 'string' ? JSON.parse(row.content) : row.content; }
    catch (e) { return; }
    if (!Array.isArray(content)) return;

    const hasTap = content.some(e => e && e.t === 'TAP');
    if (!hasTap) return;

    const lessonPool = collectLessonOrgans(content);
    let changed = false;

    const newContent = content.map(ex => {
      if (!ex || ex.t !== 'TAP') return ex;
      const replacement = convertTap(ex, lessonPool);
      if (replacement) {
        converted++;
        changed = true;
        if (DRY_RUN && converted <= 10) {
          console.log(`  ch=${row.chapter_number} ${row.part} | TAP ok="${ex.ok}" → ELIM ok="${replacement.ok}" no=[${replacement.no}]`);
        }
        return replacement;
      } else {
        failedResolve++;
        changed = true;
        if (DRY_RUN) console.log(`  REMOVE ch=${row.chapter_number} ${row.part} | ok="${ex.ok}" p="${ex.p}"`);
        return null; // remove from content
      }
    }).filter(Boolean);

    if (changed) {
      updates.push({ id: row.id, chapter_number: row.chapter_number, part: row.part, content: newContent });
    }
  });

  console.log(`\nWynik: ${converted} TAP → ELIM | ${failedResolve} nierozwiązanych (zostają TAP) | ${updates.length} lekcji do aktualizacji`);

  if (DRY_RUN) {
    console.log('\nUruchom z --apply żeby zapisać do DB.');
    return;
  }

  // Apply updates in batches
  let saved = 0;
  for (const u of updates) {
    const { error } = await sb.from('lessons_v3').update({ content: u.content }).eq('id', u.id);
    if (error) {
      console.error(`  ERR ch=${u.chapter_number} ${u.part}: ${error.message}`);
    } else {
      saved++;
      if (saved % 20 === 0) console.log(`  ${saved}/${updates.length} zapisano...`);
    }
  }
  console.log(`\n✓ Zaktualizowano ${saved}/${updates.length} lekcji.`);
}

main().catch(console.error);

#!/usr/bin/env node
// Fixes logical fallacies, wrong ok values, typos, and factual errors in lessons_v3
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://srxnyexprlymtmorknan.supabase.co',
  process.env.SUPABASE_SERVICE_KEY
);

// Each fix: { id, ex, field, value } or { id, ex, transform: (exercise) => exercise }
// field can be 'ok','no','p','answer','why'
const FIXES = [
  // ── ELIM exercises with wrong ok (question says "identify X" but ok≠X) ──────

  // id=9 ch=1 part=4A
  { id: 9,  ex: 1, field: 'ok', value: 'Wątroba' },          // "Znajdź wątrobę" → ok=Wątroba
  { id: 9,  ex: 4, field: 'ok', value: 'Trzustka' },          // "Znajdź trzustkę" → ok=Trzustka

  // id=11 ch=1 part=5A
  { id: 11, ex: 1, field: 'ok', value: 'Trzustka' },          // "Gdzie jest trzustka?" ok=Wątroba → Trzustka

  // id=12 ch=1 part=5B
  { id: 12, ex: 1, field: 'ok', value: 'Trzustka' },          // "Dotknij trzustki" ok=Żołądek → Trzustka

  // id=13 ch=1 part=6A
  { id: 13, ex: 1, field: 'ok', value: 'Żołądek' },           // "Gdzie jest żołądek?" ok=Żebra → Żołądek

  // id=15 ch=1 part=7A
  { id: 15, ex: 1, field: 'ok', value: 'Wątroba' },           // "Znajdź wątrobę" ok=Żebra → Wątroba
  { id: 15, ex: 4, field: 'ok', value: 'Ślinianki' },         // "Znajdź ślinianki" ok=Oko → Ślinianki

  // id=37 ch=3 part=3A
  { id: 37, ex: 3, field: 'ok', value: 'Oskrzela' },          // "Wskaż gdzie rozdzielają się oskrzela" ok=Tchawica → Oskrzela

  // id=43 ch=3 part=6A
  { id: 43, ex: 1, field: 'ok', value: 'Przepona' },          // "Gdzie jest przepona?" ok=Płuca → Przepona

  // id=54 ch=4 part=4A
  { id: 54, ex: 1, field: 'ok', value: 'Móżdżek' },           // "Wskaż móżdżek" ok=Czaszka → Móżdżek

  // id=66 ch=5 part=2B — "Dotknij moczowodu" ok=Nerki → ok=Moczowody, no must not include Moczowody
  { id: 66, ex: 1, transform: ex => ({
      ...ex,
      ok: 'Moczowody',
      no: ['Nerki', 'Cewka moczowa'],
  })},

  // id=69 ch=5 part=4A — "Wskaż lokalizację nerek" ok=Kręgosłup → Nerki
  { id: 69, ex: 1, field: 'ok', value: 'Nerki' },

  // id=70 ch=5 part=4B — "Wskaż pęcherz moczowy" ok=Miednica → Pęcherz moczowy
  { id: 70, ex: 1, transform: ex => ({
      ...ex,
      ok: 'Pęcherz moczowy',
      no: ['Miednica', 'Jądra'],
  })},

  // id=71 ch=5 part=5A — "Dotknij naczynie prowadzące krew do nerki" ok=Nerki → fix question
  { id: 71, ex: 1, transform: ex => ({
      ...ex,
      p: 'Wskaż nerkę na sylwetce ciała',
      ok: 'Nerki',
  })},

  // id=76 ch=5 part=7B — "Wskaż tętnicę nerkową" ok=Nerki → fix question
  { id: 76, ex: 1, transform: ex => ({
      ...ex,
      p: 'Wskaż nerkę na sylwetce ciała',
      ok: 'Nerki',
  })},

  // id=77 ch=5 part=8 — "Wskaż pęcherz moczowy" ok=Miednica → Pęcherz moczowy
  { id: 77, ex: 6, transform: ex => ({
      ...ex,
      ok: 'Pęcherz moczowy',
      no: ['Miednica', 'Moczowody'],
  })},

  // id=82 ch=6 part=3A — "Wskaż tętnicę płucną" ok=Płuca → fix question to match ok
  { id: 82, ex: 1, transform: ex => ({
      ...ex,
      p: 'Wskaż płuca na sylwetce',
      ok: 'Płuca',
      no: ['Serce', 'Tchawica'],
  })},

  // id=92 ch=6 part=8 — "Znajdź tętnice" ok=Serce → Tętnice
  { id: 92, ex: 1, transform: ex => ({
      ...ex,
      ok: 'Tętnice',
      no: ['Serce', 'Żyły'],
  })},

  // id=116 ch=8 part=5A — "Znajdź język" ok=Usta, no includes Język → fix
  { id: 116, ex: 2, transform: ex => ({
      ...ex,
      ok: 'Język',
      no: ['Usta', 'Nos'],
  })},

  // id=129 ch=9 part=4A — "Wskaż trzustkę" ok=Żołądek, no includes Trzustka → fix
  { id: 129, ex: 1, transform: ex => ({
      ...ex,
      ok: 'Trzustka',
      no: ['Żołądek', 'Insulina'],
  })},

  // id=161 ch=11 part=5A — "Wskaż śledzienę" ok=Żebra, no includes Śledziona → fix
  { id: 161, ex: 1, transform: ex => ({
      ...ex,
      ok: 'Śledziona',
      no: ['Żebra', 'Grasica'],
  })},

  // id=168 ch=12 part=1A — "Gdzie są jajniki?" ok=Macica, no includes Jajniki → fix
  { id: 168, ex: 1, transform: ex => ({
      ...ex,
      ok: 'Jajniki',
      no: ['Macica', 'Komórka jajowa'],
  })},

  // id=172 ch=12 part=3A — "Wskaż jajniki" ok=Miednica, no includes Jajniki → fix
  { id: 172, ex: 2, transform: ex => ({
      ...ex,
      ok: 'Jajniki',
      no: ['Miednica', 'Jądra'],
  })},

  // ── Language / typo errors ────────────────────────────────────────────────

  // id=7 ch=1 part=3A ex[2] — "Rozmawiają enzymem amylazę" makes no sense
  { id: 7, ex: 2, field: 'ok', value: 'Wytwarzają enzym amylazę, która rozkłada węglowodany' },

  // id=16 ch=1 part=7B ex[2] — "funkcja ślin" → "śliny"
  { id: 16, ex: 2, field: 'p', value: 'Jaka jest główna funkcja śliny?' },

  // id=23 ch=2 part=3B ex[6] — "spojrzenie" → "połączenie"
  { id: 23, ex: 6, field: 'p', value: 'Wpisz nazwę: elastyczne połączenie między kościami w kręgosłupie' },

  // id=40 ch=3 part=4B — "połowy głosowe" → "struny głosowe"
  { id: 40, ex: 0, field: 'ok', value: 'Struktura zawierająca struny głosowe' },
  { id: 40, ex: 0, field: 'no', value: ['Tchawica zawiera struny głosowe', 'Oskrzela zawierają struny głosowe'] },
  { id: 40, ex: 7, field: 'p',  value: 'Wpisz nazwę: struktura zawierająca struny głosowe.' },

  // id=59 ch=4 part=6B ex[6] — answer="Synaps" → "Synapsa"
  { id: 59, ex: 6, field: 'answer', value: 'Synapsa' },

  // id=99 ch=7 part=4A ex[0] — "ścianach jeżeli" → "ścianach jelita"
  { id: 99, ex: 0, field: 'ok',
    value: 'Mięśnie pracujące bez naszej świadomości, kurczące się w ścianach jelita, przełyku i naczyń krwionośnych' },

  // id=99 ch=7 part=4A ex[1] — "Niechętne" → "Automatyczne"
  { id: 99, ex: 1, field: 'ok', value: 'Automatyczne kurczenie się narządów wewnętrznych' },

  // id=104 ch=7 part=6B ex[5] — English phrase
  { id: 104, ex: 5, field: 'ok', value: 'Mimowolny mięsień sercowy, działa automatycznie' },

  // id=140 ch=10 part=2A ex[4] — Russian text
  { id: 140, ex: 4, field: 'ok', value: 'Produkcja keratyny do wzmocnienia włosów' },

  // id=143 ch=10 part=3B ex[5] — English "originating"
  { id: 143, ex: 5, field: 'ok', value: 'Przydatki skóry wyrastające ze skóry właściwej' },

  // id=143 ch=10 part=3B ex[1] — "Wskaż Skórę właściwą" ok=Naskórek → fix
  { id: 143, ex: 1, transform: ex => ({
      ...ex,
      ok: 'Skóra właściwa',
      no: ['Paznokcie', 'Naskórek'],
  })},

  // ── Factual errors ───────────────────────────────────────────────────────

  // id=69 ch=5 part=4A ex[5] — "krew bogatą w urea" is wrong; tętnica nerkowa carries oxygenated blood
  { id: 69, ex: 5, field: 'ok', value: 'Dostarcza krew bogatą w tlen do nerki' },

  // id=100 ch=7 part=4B ex[4] — cardiac muscle ≠ smooth muscle
  { id: 100, ex: 4, field: 'why',
    value: 'Mięsień sercowy to osobny typ — działa automatycznie bez naszej woli, inaczej niż mięśnie szkieletowe' },

  // id=101 ch=7 part=5A ex[4] — same
  { id: 101, ex: 4, field: 'why',
    value: 'Mięsień sercowy to osobny typ — działa automatycznie, inaczej niż mięśnie szkieletowe' },

  // id=103 ch=7 part=6A ex[4] — "nie ma pasków poprzecznych" is wrong (cardiac IS striated)
  { id: 103, ex: 4, field: 'why',
    value: 'Mięsień sercowy ma inną budowę niż mięśnie szkieletowe i działa bez kontroli świadomej' },

  // ── Logically problematic: "Wszystkie odpowiedzi są poprawne" ────────────

  // id=130 ch=9 part=4B ex[3]
  { id: 130, ex: 3, transform: ex => ({
      ...ex,
      ok: 'Cukier we krwi byłby zbyt wysoki — komórki nie mogłyby pobierać glukozy',
      no: ['Mięśnie stałyby się silniejsze', 'Wzrosłaby produkcja hormonu tarczycowego'],
  })},

  // id=131 ch=9 part=5A ex[6]
  { id: 131, ex: 6, transform: ex => ({
      ...ex,
      ok: 'Cukier gromadziłby się we krwi, prowadząc do hiperglikemii',
      no: ['Cukier we krwi byłby zbyt niski', 'Metabolizm tłuszczów uległby zahamowaniu'],
  })},
];

async function main() {
  const { data: lessons, error } = await supabase
    .from('lessons_v3')
    .select('id, content');
  if (error) { console.error(error.message); process.exit(1); }

  // Index by id
  const map = {};
  for (const l of lessons) map[l.id] = l;

  // Group fixes by lesson id
  const byLesson = {};
  for (const fix of FIXES) {
    if (!byLesson[fix.id]) byLesson[fix.id] = [];
    byLesson[fix.id].push(fix);
  }

  let updated = 0, skipped = 0;

  for (const [lessonId, fixes] of Object.entries(byLesson)) {
    const lesson = map[Number(lessonId)];
    if (!lesson) { console.log(`  MISSING lesson id=${lessonId}`); skipped++; continue; }

    let content;
    try {
      content = typeof lesson.content === 'string'
        ? JSON.parse(lesson.content)
        : lesson.content;
    } catch(e) {
      console.log(`  PARSE ERROR id=${lessonId}: ${e.message}`);
      skipped++;
      continue;
    }

    let changed = false;
    for (const fix of fixes) {
      const ex = content[fix.ex];
      if (!ex) { console.log(`  MISSING ex[${fix.ex}] in lesson ${lessonId}`); continue; }

      if (fix.transform) {
        content[fix.ex] = fix.transform(ex);
        changed = true;
      } else {
        const old = ex[fix.field];
        if (JSON.stringify(old) !== JSON.stringify(fix.value)) {
          console.log(`  id=${lessonId} ex[${fix.ex}].${fix.field}: ${JSON.stringify(old)} → ${JSON.stringify(fix.value)}`);
          content[fix.ex] = { ...ex, [fix.field]: fix.value };
          changed = true;
        } else {
          console.log(`  id=${lessonId} ex[${fix.ex}].${fix.field}: already correct, skip`);
        }
      }
    }

    if (changed) {
      const { error: upErr } = await supabase
        .from('lessons_v3')
        .update({ content: JSON.stringify(content) })
        .eq('id', Number(lessonId));
      if (upErr) {
        console.log(`  UPDATE ERROR id=${lessonId}: ${upErr.message}`);
        skipped++;
      } else {
        console.log(`  ✓ Updated id=${lessonId}`);
        updated++;
      }
    }
  }

  console.log(`\nDone: ${updated} lessons updated, ${skipped} errors`);
}

main();

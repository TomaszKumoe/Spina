#!/usr/bin/env node
/**
 * parse-lessons.js
 *
 * Używa Claude do parsowania markdown → JSON dla każdego wiersza w lessons_v3.
 * Claude rozumie kontekst i wybiera poprawną odpowiedź — nie ma problemu z kolejnością opcji.
 *
 * Użycie (PowerShell):
 *   $env:SUPABASE_SERVICE_KEY="klucz"; $env:ANTHROPIC_API_KEY="klucz"; node scripts/parse-lessons.js --dry-run
 *   $env:SUPABASE_SERVICE_KEY="klucz"; $env:ANTHROPIC_API_KEY="klucz"; node scripts/parse-lessons.js
 */

const { createClient } = require('@supabase/supabase-js');
const Anthropic = require('@anthropic-ai/sdk');
const fs   = require('fs');
const path = require('path');

const SUPABASE_URL         = 'https://srxnyexprlymtmorknan.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const ANTHROPIC_API_KEY    = process.env.ANTHROPIC_API_KEY;
const DRY_RUN              = process.argv.includes('--dry-run');

if (!SUPABASE_SERVICE_KEY || !ANTHROPIC_API_KEY) {
  console.error([
    '',
    'Brak kluczy. Uruchom tak (PowerShell):',
    '',
    '  $env:SUPABASE_SERVICE_KEY="twój_klucz"',
    '  $env:ANTHROPIC_API_KEY="twój_klucz"',
    '  node scripts/parse-lessons.js --dry-run',
    '',
  ].join('\n'));
  process.exit(1);
}

const supabase  = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
const anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY });

// ─── prompt ───────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `Jesteś parserem lekcji edukacyjnych. Konwertujesz markdown lekcji na JSON array ćwiczeń.

SCHEMAT (zwróć TYLKO array JSON, bez komentarzy, bez markdown):

IDENTIFY — rozpoznawanie organu/pojęcia:
{"t":"IDENTIFY","w":"nazwa organu","ok":"poprawna definicja","no":["błędna definicja 1"]}

FUNC1 — pytanie jednokrotnego wyboru:
{"t":"FUNC1","p":"treść pytania","ok":"poprawna odpowiedź","no":["zła 1","zła 2"]}

TAP — wskazanie na ilustracji:
{"t":"TAP","p":"treść polecenia","ok":"nazwa celu"}

ELIM — który NIE należy:
{"t":"ELIM","p":"treść pytania","ok":"poprawna odpowiedź","no":["zła 1","zła 2"],"why":"wyjaśnienie"}

WRITE — wpisz odpowiedź:
{"t":"WRITE","p":"treść polecenia","answer":"oczekiwana odpowiedź"}

ZASADY:
- WHATIF mapuj na FUNC1
- Dla IDENTIFY: "w" = nazwa organu z nagłówka ćwiczenia
- Dla IDENTIFY: poprawna odpowiedź to ta która faktycznie opisuje dany organ
- Dla FUNC1/WHATIF: wybierz opcję która jest merytorycznie poprawna — nie zawsze pierwsza
- Dla ELIM: "ok" to element który NIE pasuje do reszty (intruz)
- MATCH i ORD pomiń — brak obsługi w aplikacji
- Pomiń INTRO i OUTRO
- Zwróć TYLKO surowy JSON array — żadnego tekstu przed ani po`;

async function parseWithClaude(markdown) {
  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: markdown }],
  });

  const text = response.content.find(b => b.type === 'text')?.text?.trim();
  if (!text) throw new Error('Brak odpowiedzi od Claude');

  // Usuń ewentualne otoczki ```json ... ```
  const clean = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();

  return JSON.parse(clean);
}

// ─── main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n' + '─'.repeat(56));
  console.log(` parse-lessons (Claude)  [${DRY_RUN ? 'DRY RUN' : 'ZAPIS DO DB'}]`);
  console.log('─'.repeat(56) + '\n');

  const { data: rows, error } = await supabase
    .from('lessons_v3')
    .select('id, chapter_number, part, content');

  if (error) { console.error('Błąd fetch:', error.message); process.exit(1); }
  console.log(`Znaleziono: ${rows.length} wiersz(y)\n`);

  // Backup lokalny
  const dir = path.join(__dirname, '..', 'backups');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `lessons_v3_backup_${Date.now()}.json`);
  fs.writeFileSync(file, JSON.stringify(rows, null, 2));
  console.log(`Backup: ${file}\n`);

  let updated = 0, skipped = 0, failed = 0;

  for (const row of rows) {
    const label = `rozdz.${row.chapter_number} część ${row.part}`;

    if (Array.isArray(row.content)) {
      console.log(`SKIP   ${label} — już JSON array (${row.content.length} ćwiczeń)`);
      skipped++; continue;
    }

    const raw = typeof row.content === 'string' ? row.content : JSON.stringify(row.content);

    process.stdout.write(`Parsowanie: ${label}… `);

    let exercises;
    try {
      exercises = await parseWithClaude(raw);
    } catch (e) {
      console.log(`BŁĄD — ${e.message}`);
      failed++; continue;
    }

    console.log(`${exercises.length} ćwiczeń`);

    if (DRY_RUN) {
      console.log(JSON.stringify(exercises, null, 2) + '\n');
      continue;
    }

    const { error: err } = await supabase
      .from('lessons_v3')
      .update({ content: exercises })
      .eq('id', row.id);

    if (err) {
      console.error(`FAIL   ${label} — ${err.message}`);
      failed++;
    } else {
      console.log(`OK     ${label}`);
      updated++;
    }
  }

  console.log('\n' + '─'.repeat(56));
  console.log(` Zaktualizowano: ${updated}  Pominięto: ${skipped}  Błędy: ${failed}`);
  console.log('─'.repeat(56) + '\n');
}

main();

#!/usr/bin/env node
/**
 * update-icons-in-lessons.js
 *
 * Dla każdego wiersza w lessons_v3:
 * - parsuje content (JSON array ćwiczeń)
 * - dla ćwiczeń IDENTIFY/WRITE/FUNC1/ELIM/MATCH które mają pole `w` lub `org` (nazwa pojęcia)
 *   ustawia `img` na URL Supabase Storage z nową ikoną healthicons
 * - zapisuje z powrotem do Supabase
 */

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://srxnyexprlymtmorknan.supabase.co';
const SERVICE_KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyeG55ZXhwcmx5bXRtb3JrbmFuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYyNDc0MywiZXhwIjoyMDg1MjAwNzQzfQ.568cuklYMpujKXxv9d0lIY2Gs0MIHyr_i5GonAbhjBw';
const BUCKET       = 'illustrations';
const DRY_RUN      = process.argv.includes('--dry-run');

const sb = createClient(SUPABASE_URL, SERVICE_KEY);

const PL_MAP = {
  'ą':'a','ć':'c','ę':'e','ł':'l','ń':'n','ó':'o','ś':'s','ź':'z','ż':'z',
  'Ą':'A','Ć':'C','Ę':'E','Ł':'L','Ń':'N','Ó':'O','Ś':'S','Ź':'Z','Ż':'Z',
};
function toAscii(str) {
  return str.split('').map(c => PL_MAP[c] || c).join('');
}
function iconUrl(organName) {
  const filename = toAscii(organName.replace(/ /g, '_')) + '.png';
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodeURIComponent(filename)}`;
}

// Które pola zawierają nazwę pojęcia
function getOrganName(ex) {
  return ex.w || ex.org || null;
}

// Typy ćwiczeń które pokazują ilustrację pojęcia
const VISUAL_TYPES = new Set(['IDENTIFY', 'WRITE', 'FUNC1', 'ELIM', 'FUNC3', 'MATCH', 'ORD']);

async function main() {
  console.log(`\n${'─'.repeat(56)}`);
  console.log(` update-icons-in-lessons  [${DRY_RUN ? 'DRY RUN' : 'LIVE'}]`);
  console.log(`${'─'.repeat(56)}\n`);

  const { data: lessons, error } = await sb.from('lessons_v3').select('*');
  if (error) { console.error('Fetch error:', error.message); process.exit(1); }
  console.log(`Fetched ${lessons.length} lessons\n`);

  let updatedLessons = 0, updatedExercises = 0;
  const updates = [];

  for (const lesson of lessons) {
    let content;
    try { content = JSON.parse(lesson.content); }
    catch { console.warn(`  Lesson ${lesson.id}: invalid JSON, skipping`); continue; }

    let changed = false;
    const newContent = content.map(ex => {
      const organName = getOrganName(ex);
      if (!organName) return ex;
      if (!VISUAL_TYPES.has(ex.t)) return ex;

      const url = iconUrl(organName);
      if (ex.img === url) return ex; // already set
      updatedExercises++;
      changed = true;
      return { ...ex, img: url };
    });

    if (changed) {
      updates.push({ id: lesson.id, content: JSON.stringify(newContent) });
      updatedLessons++;
      console.log(`  Lesson ${lesson.id} (${lesson.title} ${lesson.part}): updated`);
    }
  }

  console.log(`\nLessons to update: ${updatedLessons}, exercises: ${updatedExercises}`);

  if (DRY_RUN) {
    console.log('\nDry run — nothing written.\n');
    return;
  }

  // Write updates in batches
  let saved = 0;
  for (const u of updates) {
    const { error: ue } = await sb.from('lessons_v3')
      .update({ content: u.content })
      .eq('id', u.id);
    if (ue) console.error(`  ERROR lesson ${u.id}:`, ue.message);
    else saved++;
  }

  console.log(`\nSaved: ${saved}/${updates.length} lessons`);
  console.log(`${'─'.repeat(56)}\n`);
}

main();

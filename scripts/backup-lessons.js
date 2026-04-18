#!/usr/bin/env node
/**
 * backup-lessons.js
 * Zrzuca całą tabelę lessons_v3 do pliku JSON z timestampem.
 * Użycie: node scripts/backup-lessons.js
 */

const { createClient } = require('@supabase/supabase-js');
const fs   = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://srxnyexprlymtmorknan.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyeG55ZXhwcmx5bXRtb3JrbmFuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYyNDc0MywiZXhwIjoyMDg1MjAwNzQzfQ.568cuklYMpujKXxv9d0lIY2Gs0MIHyr_i5GonAbhjBw';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

async function main() {
  console.log('Pobieranie lessons_v3...');

  const { data, error } = await sb
    .from('lessons_v3')
    .select('*')
    .order('chapter_number', { ascending: true });

  if (error) {
    console.error('Błąd:', error.message);
    process.exit(1);
  }

  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `lessons_v3_backup_${ts}.json`;
  const outPath  = path.join(__dirname, '..', 'backups', filename);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(data, null, 2), 'utf8');

  console.log(`✓ Zapisano ${data.length} lekcji → backups/${filename}`);
}

main();

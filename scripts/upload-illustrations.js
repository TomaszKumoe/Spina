#!/usr/bin/env node
/**
 * upload-illustrations.js
 *
 * Uploaduje wszystkie PNG z illustrations/ do Supabase Storage (bucket: illustrations).
 * Pomija pliki ComfyUI_* i inne bez właściwej nazwy organu.
 *
 * Użycie (PowerShell):
 *   $env:SUPABASE_SERVICE_KEY="klucz"; node scripts/upload-illustrations.js
 *   $env:SUPABASE_SERVICE_KEY="klucz"; node scripts/upload-illustrations.js --dry-run
 */

const { createClient } = require('@supabase/supabase-js');
const fs   = require('fs');
const path = require('path');

const SUPABASE_URL         = 'https://srxnyexprlymtmorknan.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const BUCKET               = 'illustrations';
const DRY_RUN              = process.argv.includes('--dry-run');

if (!SUPABASE_SERVICE_KEY) {
  console.error([
    '',
    'Brak klucza serwisowego. Uruchom tak (PowerShell):',
    '',
    '  $env:SUPABASE_SERVICE_KEY="twój_service_key"',
    '  node scripts/upload-illustrations.js --dry-run',
    '',
  ].join('\n'));
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const ILLUSTRATIONS_DIR = path.join(__dirname, '..', 'illustrations');

async function main() {
  console.log('\n' + '─'.repeat(56));
  console.log(` upload-illustrations  [${DRY_RUN ? 'DRY RUN' : 'UPLOAD DO SUPABASE'}]`);
  console.log('─'.repeat(56) + '\n');

  // Pobierz wszystkie PNG z właściwą nazwą organu (bez ComfyUI_* i .jpeg)
  const files = fs.readdirSync(ILLUSTRATIONS_DIR)
    .filter(f => f.endsWith('.png') && !f.startsWith('ComfyUI') && !f.includes('kopia'));

  console.log(`Znaleziono ${files.length} plików PNG\n`);

  if (!DRY_RUN) {
    // Utwórz bucket jeśli nie istnieje (ignoruj błąd jeśli już jest)
    const { error: bucketErr } = await supabase.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: 5 * 1024 * 1024, // 5MB
    });
    if (bucketErr && !bucketErr.message.includes('already exists')) {
      console.error('Błąd tworzenia bucketa:', bucketErr.message);
      process.exit(1);
    }
    console.log(`Bucket "${BUCKET}" gotowy\n`);
  }

  let uploaded = 0, skipped = 0, failed = 0;

  for (const filename of files) {
    const filepath   = path.join(ILLUSTRATIONS_DIR, filename);
    const storagePath = filename; // np. "Usta.png", "Jelito_cienkie.png"

    if (DRY_RUN) {
      const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodeURIComponent(storagePath)}`;
      console.log(`  ${filename}  →  ${publicUrl}`);
      uploaded++;
      continue;
    }

    process.stdout.write(`  ${filename}… `);

    const fileData = fs.readFileSync(filepath);

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, fileData, {
        contentType: 'image/png',
        upsert: true, // nadpisz jeśli istnieje
      });

    if (error) {
      console.log(`BŁĄD — ${error.message}`);
      failed++;
    } else {
      console.log('OK');
      uploaded++;
    }
  }

  console.log('\n' + '─'.repeat(56));
  if (DRY_RUN) {
    console.log(` Znaleziono: ${uploaded} plików (dry run — nic nie wysłano)`);
  } else {
    console.log(` Wysłano: ${uploaded}  Pominięto: ${skipped}  Błędy: ${failed}`);
    if (uploaded > 0) {
      console.log(`\n Publiczne URL mają format:`);
      console.log(` ${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/Usta.png`);
    }
  }
  console.log('─'.repeat(56) + '\n');
}

main();

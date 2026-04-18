#!/usr/bin/env node
// Exports all lessons in compact readable format for logical review
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  'https://srxnyexprlymtmorknan.supabase.co',
  process.env.SUPABASE_SERVICE_KEY
);

async function main() {
  const { data, error } = await supabase
    .from('lessons_v3')
    .select('id, chapter_number, part, content')
    .order('chapter_number')
    .order('part');

  if (error) { console.error(error.message); process.exit(1); }

  const lines = [];
  for (const lesson of data) {
    let content;
    try {
      content = typeof lesson.content === 'string'
        ? JSON.parse(lesson.content)
        : lesson.content;
    } catch(e) {
      lines.push(`  [PARSE ERROR] ${e.message.slice(0,80)}`);
      lines.push(`  RAW: ${String(lesson.content).slice(0,200)}`);
      continue;
    }
    if (!Array.isArray(content)) {
      lines.push(`  [NOT ARRAY] type=${typeof content}`);
      continue;
    }

    lines.push(`\n=== LESSON id=${lesson.id} ch=${lesson.chapter_number} part=${lesson.part} ===`);
    for (let i = 0; i < content.length; i++) {
      const ex = content[i];
      if (ex.t === 'IDENTIFY') {
        lines.push(`  [${i}] IDENTIFY w="${ex.w}" ok="${ex.ok}" no=${JSON.stringify(ex.no)}`);
      } else if (ex.t === 'ELIM') {
        lines.push(`  [${i}] ELIM p="${ex.p}" ok="${ex.ok}" no=${JSON.stringify(ex.no)} why="${ex.why||''}"`);
      } else if (ex.t === 'FUNC1') {
        lines.push(`  [${i}] FUNC1 p="${ex.p}" ok="${ex.ok}" no=${JSON.stringify(ex.no)}`);
      } else if (ex.t === 'WRITE') {
        lines.push(`  [${i}] WRITE p="${ex.p}" answer="${ex.answer}"`);
      } else {
        lines.push(`  [${i}] ${ex.t} ${JSON.stringify(ex)}`);
      }
    }
  }

  const out = path.join(__dirname, 'lessons_audit.txt');
  fs.writeFileSync(out, lines.join('\n'), 'utf8');
  console.log(`Written ${data.length} lessons to ${out}`);
  console.log(`File size: ${(fs.statSync(out).size/1024).toFixed(1)}KB`);
}

main();

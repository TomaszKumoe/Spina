const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://srxnyexprlymtmorknan.supabase.co',
  process.env.SUPABASE_SERVICE_KEY
);

async function main() {
  const { data, error } = await supabase
    .from('lessons_v3')
    .select('id, chapter_number, part, content')
    .limit(1)
    .single();

  if (error) { console.error(error.message); process.exit(1); }

  console.log('=== META ===');
  console.log('id:', data.id);
  console.log('chapter_number:', data.chapter_number);
  console.log('part:', data.part);
  console.log('content type:', typeof data.content);
  console.log('is array:', Array.isArray(data.content));
  console.log('\n=== RAW CONTENT ===\n');
  console.log(typeof data.content === 'string' ? data.content : JSON.stringify(data.content, null, 2));
}

main();

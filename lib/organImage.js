const SUPABASE_URL = 'https://srxnyexprlymtmorknan.supabase.co';
const BUCKET      = 'illustrations';

/**
 * Returns the Supabase Storage public URL for a given organ name.
 * Organ names use spaces (e.g. "Jelito cienkie"), filenames use underscores.
 */
export function organImageUrl(name) {
  if (!name) return null;
  const filename = name.replace(/ /g, '_') + '.png';
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodeURIComponent(filename)}`;
}

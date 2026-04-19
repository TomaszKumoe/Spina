import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL  = 'https://srxnyexprlymtmorknan.supabase.co';
const SUPABASE_ANON_KEY    = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyeG55ZXhwcmx5bXRtb3JrbmFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk2MjQ3NDMsImV4cCI6MjA4NTIwMDc0M30.GdlhljbEZU99SpoPKXEGYHwIuYDNX_okEl53s-xyA0U';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

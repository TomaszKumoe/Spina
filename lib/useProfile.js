import { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabase';
import { onUserPlayedToday } from './notifications';

let _cachedProfile  = null;
let _cachedProgress = [];

export function clearProfileCache() {
  _cachedProfile  = null;
  _cachedProgress = [];
}

export function useProfile() {
  const [profile,        setProfile]        = useState(_cachedProfile);
  const [lessonProgress, setLessonProgress] = useState(_cachedProgress);
  const [loading,        setLoading]        = useState(_cachedProfile === null);

  const fetchProfile = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    // stwórz wiersz użytkownika jeśli nie istnieje
    await supabase.from('users')
      .upsert({ id: user.id, email: user.email }, { onConflict: 'id' });

    const [{ data: usr }, { data: xp }, { data: streakRow }, { data: progress }] = await Promise.all([
      supabase.from('users').select('*').eq('id', user.id).single(),
      supabase.from('user_xp').select('total_xp').eq('user_id', user.id).single(),
      supabase.from('user_streaks').select('current_streak, longest_streak, last_active').eq('user_id', user.id).single(),
      supabase.from('user_progress').select('lesson_id, completed_at, xp_earned').eq('user_id', user.id).eq('completed', true),
    ]);

    const todayStr     = new Date().toISOString().split('T')[0];
    const yesterdayStr = new Date(Date.now() - 86_400_000).toISOString().split('T')[0];
    const lastActive   = streakRow?.last_active;
    const effectiveStreak = (lastActive === todayStr || lastActive === yesterdayStr)
      ? (streakRow?.current_streak ?? 0)
      : 0;

    let parsedFollowing = [];
    try { parsedFollowing = usr?.following ? JSON.parse(usr.following) : []; } catch {}

    const freshProfile = {
      ...usr,
      xp:            xp?.total_xp           ?? 0,
      streak:        effectiveStreak,
      longestStreak: streakRow?.longest_streak ?? 0,
      authCreatedAt: user.created_at,
      following:     parsedFollowing,
      nationality:   usr?.nationality ?? null,
    };
    _cachedProfile  = freshProfile;
    _cachedProgress = progress || [];
    setProfile(freshProfile);
    setLessonProgress(_cachedProgress);
    setLoading(false);
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const saveLessonComplete = async (lessonKey, xpEarned) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Nie zalogowany');

    // upewnij się że wiersz w public.users istnieje
    await supabase.from('users')
      .upsert({ id: user.id, email: user.email }, { onConflict: 'id' });

    // 1. Oznacz lekcję jako ukończoną
    const { error: e1 } = await supabase
      .from('user_progress')
      .upsert(
        { user_id: user.id, lesson_id: lessonKey, completed: true, completed_at: new Date().toISOString(), xp_earned: xpEarned },
        { onConflict: 'user_id,lesson_id' }
      );
    if (e1) throw e1;

    // 2. Dodaj XP (upsert — stwórz wiersz jeśli nie istnieje, inaczej dodaj)
    const { data: currentXp } = await supabase
      .from('user_xp').select('total_xp').eq('user_id', user.id).single();

    const { error: e2 } = await supabase
      .from('user_xp')
      .upsert(
        { user_id: user.id, total_xp: (currentXp?.total_xp ?? 0) + xpEarned, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      );
    if (e2) throw e2;

    // 3. Zaktualizuj streak
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().split('T')[0];

    const { data: streak } = await supabase
      .from('user_streaks').select('*').eq('user_id', user.id).single();

    const lastActive = streak?.last_active;
    let newStreak = streak?.current_streak ?? 0;
    let longest   = streak?.longest_streak ?? 0;

    if      (lastActive === today)     { /* ten sam dzień */ }
    else if (lastActive === yesterday) { newStreak += 1; }
    else                               { newStreak = 1; }

    longest = Math.max(longest, newStreak);

    await supabase.from('user_streaks').upsert(
      { user_id: user.id, current_streak: newStreak, longest_streak: longest, last_active: today },
      { onConflict: 'user_id' }
    );

    onUserPlayedToday();
    await fetchProfile();
  };

  const saveUsername = async (name) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('users').update({ username: name }).eq('id', user.id);
    await fetchProfile();
  };

  const saveAvatar = async (avatarUrl) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from('users').update({ avatar_url: avatarUrl }).eq('id', user.id);
    if (error) throw new Error('DB update: ' + error.message);
    await fetchProfile();
  };

  const saveFollowing = async (list) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('users').update({ following: JSON.stringify(list) }).eq('id', user.id);
  };

  const saveNationality = async (code) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setProfile(p => p ? { ...p, nationality: code } : p);
    await supabase.from('users').update({ nationality: code }).eq('id', user.id);
  };

  return { profile, lessonProgress, loading, saveLessonComplete, saveUsername, saveAvatar, saveFollowing, saveNationality, refetch: fetchProfile };
}

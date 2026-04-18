import { useState, useEffect } from 'react';
import { supabase } from './supabase';

export function useLessons(chapterNumber) {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!chapterNumber) return;

    const fetchLessons = async () => {
      const { data, error } = await supabase
        .from('lessons')
        .select('*')
        .eq('chapter_number', chapterNumber)
        .order('lesson_number', { ascending: true });

      if (!error) setLessons(data);
      setLoading(false);
    };

    fetchLessons();
  }, [chapterNumber]);

  return { lessons, loading };
}

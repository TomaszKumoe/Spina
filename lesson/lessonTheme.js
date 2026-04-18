import { useTheme } from '../theme/ThemeContext';

export const LC = {
  bg0: '#0F0508', bg1: '#1C0A14', bg2: '#2A0D1C', card: '#221028',
  cardHi: '#2E1535', bone: '#F0E6D0', mut: '#8B7060', faint: 'rgba(240,230,208,0.06)',
  green: '#3DDB7A', gDk: '#1DB954', red: '#FF5C5C', blue: '#5B9CF6',
  amber: '#FFAA44', stroke: 'rgba(240,230,208,0.10)',
};

export function useLessonColors() {
  const { colors: C } = useTheme();
  return {
    bg0:    C.bg,
    bg1:    C.bg1,
    bg2:    C.bg2,
    card:   C.surface,
    cardHi: C.surface2,
    bone:   C.text,
    mut:    C.muted,
    faint:  C.border,
    green:  C.greenLt,
    gDk:    C.green,
    red:    C.red,
    blue:   C.blue,
    amber:  C.amber,
    stroke: C.border,
  };
}

export const COL = {
  'Usta': '#D97B7B', 'Przełyk': '#B5698A', 'Żołądek': '#C46050',
  'Jelito cienkie': '#D4956A', 'Jelito grube': '#A87850',
};

export const ALL5 = ['Usta', 'Przełyk', 'Żołądek', 'Jelito cienkie', 'Jelito grube'];

export const FUNC = {
  'Usta': 'Żuje i rozdrabnia jedzenie',
  'Przełyk': 'Przenosi jedzenie w dół',
  'Żołądek': 'Rozkłada jedzenie kwasem',
};

export const fT = s => `${Math.floor(s / 60)}:${(s % 60) < 10 ? '0' : ''}${s % 60}`;

// Levenshtein dla WriteEx
export function lev(a, b) {
  const norm = s => s.toLowerCase().trim().replace(/[ąćęłńóśźż]/g, c =>
    ({ ą:'a', ć:'c', ę:'e', ł:'l', ń:'n', ó:'o', ś:'s', ź:'z', ż:'z' }[c] || c));
  a = norm(a); b = norm(b); if (a === b) return 0;
  const m = a.length, k = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(k).fill(0)]);
  for (let j = 0; j <= k; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= k; j++)
      dp[i][j] = a[i-1] === b[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  return dp[m][k];
}

import React, { createContext, useContext, useState, useMemo } from 'react';
import { darkColors, lightColors } from './colors';

const ThemeContext = createContext({
  colors: darkColors,
  isDark: true,
  toggle: () => {},
});

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(true);

  const value = useMemo(() => ({
    colors: isDark ? darkColors : lightColors,
    isDark,
    toggle: () => setIsDark(d => !d),
  }), [isDark]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

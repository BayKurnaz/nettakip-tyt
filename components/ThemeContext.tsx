import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeColor, ThemeContextType } from '../types';
import { COLOR_THEMES } from '../constants';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme_dark');
    return saved ? JSON.parse(saved) : true; // Default to dark
  });
  
  const [colorTheme, setColorTheme] = useState<ThemeColor>(() => {
    const saved = localStorage.getItem('theme_color');
    return (saved as ThemeColor) || 'violet';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme_dark', JSON.stringify(isDark));
  }, [isDark]);

  useEffect(() => {
    const colors = COLOR_THEMES[colorTheme];
    const root = document.documentElement;
    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-primary-hover', colors.hover);
    localStorage.setItem('theme_color', colorTheme);
  }, [colorTheme]);

  const toggleDark = () => setIsDark(prev => !prev);

  return (
    <ThemeContext.Provider value={{ isDark, toggleDark, colorTheme, setColorTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};

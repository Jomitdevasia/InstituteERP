import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

// Default theme – pure black & white (grayscale) for a professional, neutral look
const defaultTheme = {
  // Primary accent (dark gray / near‑black)
  '--primary-gold': '#8f97be',
  '--primary-gold-dark': '#acc4e6',
  // Secondary accent (medium gray)
  '--secondary-crimson': '#737373',
  '--secondary-crimson-dark': '#525252',
  // Neutrals – full grayscale
  '--white-pure': '#ffffff',
  '--gray-light': '#f6f4ec',
  '--gray-medium': '#463d3d',
  '--gray-dark': '#3f3434',
  '--black-soft': '#1a1a1a',
  // Typography
  '--font-heading': "'Inter', sans-serif",
  '--font-body': "'Inter', sans-serif",
  // Border radius
  '--radius-sm': '0.25rem',
  '--radius-md': '0.5rem',
  '--radius-lg': '0.75rem',
  '--radius-xl': '1rem',
  // Shadows – keep as is (they are grayscale already)
  '--shadow-sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  '--shadow-md': '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  '--shadow-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  // Spacing – unchanged
  '--spacing-xs': '0.25rem',
  '--spacing-sm': '0.5rem',
  '--spacing-md': '1rem',
  '--spacing-lg': '1.5rem',
  '--spacing-xl': '2rem',
  '--spacing-2xl': '3rem',
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(defaultTheme);

  const applyTheme = useCallback((newTheme) => {
    const root = document.documentElement;
    Object.entries(newTheme).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });
  }, []);

  // Load saved theme on mount
  useEffect(() => {
    const saved = localStorage.getItem('institute_theme');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTheme(parsed);
        applyTheme(parsed);
      } catch (e) {
        console.error('Failed to load saved theme', e);
        applyTheme(defaultTheme);
      }
    } else {
      applyTheme(defaultTheme);
    }
  }, [applyTheme]);

  const updateTheme = useCallback((newTheme) => {
    setTheme(newTheme);
    applyTheme(newTheme);
    localStorage.setItem('institute_theme', JSON.stringify(newTheme));
  }, [applyTheme]);

  const updateVariable = useCallback((variable, value) => {
    const newTheme = { ...theme, [variable]: value };
    updateTheme(newTheme);
  }, [theme, updateTheme]);

  const resetTheme = useCallback(() => {
    updateTheme(defaultTheme);
  }, [updateTheme]);

  return (
    <ThemeContext.Provider value={{ theme, updateVariable, resetTheme, defaultTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
import React, { createContext, useContext, useState, useEffect } from 'react';
import i18n from '../i18n/config';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(true);
  const [isArabic, setIsArabic] = useState(false);
  const [isPink, setIsPink] = useState(false);
  const [previousIsDark, setPreviousIsDark] = useState(true);

  useEffect(() => {
    // Apply theme to document
    if (isPink) {
      document.documentElement.classList.add('pink');
      document.documentElement.classList.remove('light');
    } else if (isDark) {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.remove('pink');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('pink');
    }
  }, [isDark, isPink]);

  useEffect(() => {
    // Apply language direction and change i18n language
    if (isArabic) {
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.lang = 'ar';
      document.documentElement.classList.add('font-arabic');
      i18n.changeLanguage('ar');
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
      document.documentElement.lang = 'en';
      document.documentElement.classList.remove('font-arabic');
      i18n.changeLanguage('en');
    }
  }, [isArabic]);

  const toggleTheme = () => {
    setIsDark(!isDark);
    setIsPink(false);
  };

  const toggleLanguage = () => {
    setIsArabic(!isArabic);
  };

  const togglePinkTheme = () => {
    if (!isPink) {
      setPreviousIsDark(isDark);
      setIsDark(false);
      setIsPink(true);
      return;
    }

    setIsPink(false);
    setIsDark(previousIsDark);
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, isArabic, toggleLanguage, isPink, togglePinkTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

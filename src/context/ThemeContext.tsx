// src/context/ThemeContext.tsx
import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

// Tema için tip tanımı
interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

// Varsayılan değerler
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Tema Provider Component'i
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // localStorage'dan veya sistem tercihinden temayı başlat
  const getInitialTheme = (): 'light' | 'dark' => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedTheme = localStorage.getItem('app-theme') as 'light' | 'dark';
      if (storedTheme) {
        return storedTheme;
      }
    }
    // Sistem tercihini kontrol et (varsayılan olarak açık mod)
    if (typeof window !== 'undefined' && window.matchMedia) {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light'; // Varsayılan olarak açık mod
  };

  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);

  // Tema değiştiğinde body sınıfını güncelle ve localStorage'a kaydet
  useEffect(() => {
    document.body.className = theme === 'dark' ? 'dark-mode' : '';
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  // Temayı değiştirme fonksiyonu
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Temayı kullanmak için özel hook
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
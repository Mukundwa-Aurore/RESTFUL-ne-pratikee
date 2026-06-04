import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const ThemeContext = createContext(null);

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export const ThemeProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [theme, setThemeState] = useState(() => localStorage.getItem('theme') || 'light');

  const applyTheme = useCallback((t) => {
    const root = document.documentElement;
    if (t === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', t);
    setThemeState(t);
  }, []);

  useEffect(() => {
    if (user?.themePreference) {
      applyTheme(user.themePreference === 'DARK' ? 'dark' : 'light');
    }
  }, [user?.themePreference, applyTheme]);

  useEffect(() => {
    applyTheme(theme);
  }, []);

  const toggleTheme = async () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    if (token) {
      try {
        await api.put('/users/profile', { themePreference: next === 'dark' ? 'DARK' : 'LIGHT' });
      } catch {
        /* keep local preference */
      }
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme, setTheme: applyTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

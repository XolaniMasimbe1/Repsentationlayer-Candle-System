import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext(null);

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

const lightColors = {
  background: '#FFFFFF',
  card: '#FFFFFF',
  text: '#111827',
  mutedText: '#6B7280',
  primary: '#F59E0B',
  border: '#E5E7EB',
};

const darkColors = {
  background: '#0B0F14',
  card: '#111827',
  text: '#F3F4F6',
  mutedText: '#9CA3AF',
  primary: '#F59E0B',
  border: '#1F2937',
};

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme(); // 'light' | 'dark' | null
  const [followSystem, setFollowSystem] = useState(false);
  const [theme, setTheme] = useState('light');

  // Load persisted preference
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('theme_preference');
        if (raw) {
          const saved = JSON.parse(raw);
          setFollowSystem(!!saved.followSystem);
          setTheme(saved.theme === 'dark' ? 'dark' : 'light');
        } else {
          // Default: app-controlled light theme
          setFollowSystem(false);
          setTheme('light');
        }
      } catch (_) {}
    })();
  }, []);

  // Save preference when it changes
  useEffect(() => {
    AsyncStorage.setItem(
      'theme_preference',
      JSON.stringify({ followSystem, theme })
    ).catch(() => {});
  }, [followSystem, theme]);

  // When following system, update on change
  useEffect(() => {
    if (!followSystem) return;
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setTheme(colorScheme || 'light');
    });
    // Initialize from current system if following
    setTheme(systemScheme || 'light');
    return () => sub.remove();
  }, [followSystem, systemScheme]);

  const colors = useMemo(() => (theme === 'dark' ? darkColors : lightColors), [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const value = useMemo(
    () => ({
      theme,
      colors,
      isDark: theme === 'dark',
      followSystem,
      setTheme,
      setFollowSystem,
      toggleTheme,
    }),
    [theme, colors, followSystem]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

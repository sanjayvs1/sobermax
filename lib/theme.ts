import { DarkTheme, DefaultTheme, type Theme as NavTheme } from '@react-navigation/native';
import { useColorScheme } from 'nativewind';

/** The shadcn neutral palette (mirrors global.css) for places that need raw colors. */
export const THEME = {
  light: {
    background: 'hsl(0 0% 100%)',
    foreground: 'hsl(0 0% 3.9%)',
    card: 'hsl(0 0% 100%)',
    primary: 'hsl(0 0% 9%)',
    primaryForeground: 'hsl(0 0% 98%)',
    muted: 'hsl(0 0% 96.1%)',
    mutedForeground: 'hsl(0 0% 45.1%)',
    border: 'hsl(0 0% 89.8%)',
    destructive: 'hsl(0 84.2% 60.2%)',
  },
  dark: {
    background: 'hsl(0 0% 3.9%)',
    foreground: 'hsl(0 0% 98%)',
    card: 'hsl(0 0% 3.9%)',
    primary: 'hsl(0 0% 98%)',
    primaryForeground: 'hsl(0 0% 9%)',
    muted: 'hsl(0 0% 14.9%)',
    mutedForeground: 'hsl(0 0% 63.9%)',
    border: 'hsl(0 0% 14.9%)',
    destructive: 'hsl(0 70.9% 59.4%)',
  },
};

export const NAV_THEME: Record<'light' | 'dark', NavTheme> = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};

export function useScheme(): 'light' | 'dark' {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark' ? 'dark' : 'light';
}

export function useTheme() {
  return THEME[useScheme()];
}

/** Badge styling for each priority (0 high, 1 medium, 2 low). */
export const PRIORITY_CLASSES = [
  { badge: 'border-red-500/30 bg-red-500/10', text: 'text-red-600 dark:text-red-400', dot: 'bg-red-500' },
  { badge: 'border-amber-500/30 bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
  { badge: 'border-green-500/30 bg-green-500/10', text: 'text-green-600 dark:text-green-400', dot: 'bg-green-500' },
] as const;

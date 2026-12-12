import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addToast, setTheme } from '../store/slices/uiSlice';

export function useThemeEffect() {
  const theme = useSelector((state) => state.ui.settings.appearance.theme);
  const dispatch = useDispatch();

  useEffect(() => {
    const root = document.documentElement;
    const apply = (mode) => {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = mode === 'dark' || (mode === 'system' && prefersDark);
      root.classList.toggle('dark', isDark);
    };

    apply(theme);

    if (theme === 'system' && window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => apply('system');
      mql.addEventListener('change', listener);
      return () => mql.removeEventListener('change', listener);
    }
    return undefined;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    dispatch(setTheme(isCurrentlyDark ? 'light' : 'dark'));
  }, [dispatch]);

  return { theme, toggleTheme };
}

export function useDebounce(value, delay = 200) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useToast() {
  const dispatch = useDispatch();
  return useCallback(
    (payload) => {
      dispatch(addToast(payload));
    },
    [dispatch]
  );
}

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { FaMoon, FaSun } from 'react-icons/fa6';
import {
  applyTheme,
  colors,
  currentTheme,
  savedTheme,
  setTheme,
  systemTheme,
  type Theme,
} from '../theme';

export function ThemeToggle() {
  const { t } = useTranslation();
  const [theme, setThemeState] = useState<Theme>(currentTheme);

  // sem escolha salva, acompanha o sistema em tempo real (ex.: modo noturno)
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: light)');
    const onChange = () => {
      if (savedTheme()) return;
      const next = systemTheme();
      applyTheme(next);
      setThemeState(next);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    const swap = () => {
      // flushSync: a View Transition fotografa o DOM logo após este callback
      flushSync(() => setThemeState(next));
      setTheme(next);
    };

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduceMotion) return swap();

    // círculo nasce no centro do botão (vale também para teclado)
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );

    document.startViewTransition(swap).ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 550,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    });
  };

  const label = t(theme === 'dark' ? 'nav.themeLight' : 'nav.themeDark');

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="w-8 h-8 grid place-items-center rounded-sm cursor-pointer transition-colors hover:text-[var(--c-accent)]"
      style={{ border: `1px solid ${colors.border}`, color: colors.text }}
    >
      {theme === 'dark' ? <FaSun size={14} /> : <FaMoon size={14} />}
    </button>
  );
}

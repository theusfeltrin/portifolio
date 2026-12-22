import { useEffect, useState } from 'react';
import { FaList, FaX } from 'react-icons/fa6';
import { useTranslation } from 'react-i18next';
import { colors, tint } from '../theme';
import logo from '../assets/logo-mf.png';
import { setLanguage } from '../i18n';
import { ThemeToggle } from './theme-toggle';

const sectionIds = ['about', 'portfolio', 'contact'];

const languages = [
  { code: 'pt-BR', label: 'PT' },
  { code: 'en', label: 'EN' },
];

export function Navigation() {
  const { t, i18n } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const activeHref = useActiveSection(sectionIds);

  const navItems = [
    { label: t('nav.about'), href: '#about' },
    { label: t('nav.portfolio'), href: '#portfolio' },
    { label: t('nav.contact'), href: '#contact' },
  ];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    e.preventDefault();
    setIsMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className="fixed top-0 inset-x-0 z-50 backdrop-blur-sm"
      style={{
        backgroundColor: tint(colors.panel, 88),
        borderBottom: `1px solid ${colors.border}`,
        height: 52,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
        {/* Logo */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center"
          aria-label={t('nav.home')}
        >
          <img
            src={logo}
            alt="Matheus T. Feltrin"
            className="logo-img h-8 w-auto"
            draggable={false}
          />
        </a>

        <div className="flex items-center gap-4 md:gap-8">
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  aria-current={isActive ? 'location' : undefined}
                  className="relative py-1 text-sm font-medium transition-colors hover:text-[var(--c-text)]"
                  style={{ color: isActive ? colors.text : colors.muted }}
                >
                  {item.label}
                  {/* sublinhado cresce do centro quando a seção fica ativa */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 transition-transform duration-300"
                    style={{
                      backgroundColor: colors.accent,
                      transform: `scaleX(${isActive ? 1 : 0})`,
                    }}
                  />
                </a>
              );
            })}
          </div>

          <ThemeToggle />

          {/* Language Select */}
          <select
            value={i18n.resolvedLanguage}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label={t('nav.language')}
            className="rounded-sm px-2 py-1 font-mono text-sm cursor-pointer focus:outline-none"
            style={{
              backgroundColor: colors.bg,
              border: `1px solid ${colors.border}`,
              color: colors.text,
            }}
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen((v) => !v)}
            aria-label={t(isMenuOpen ? 'nav.closeMenu' : 'nav.openMenu')}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            className="md:hidden transition-colors"
            style={{ color: colors.muted }}
          >
            {isMenuOpen ? <FaX size={20} /> : <FaList size={20} />}
          </button>
        </div>
      </div>

      {/* Progresso de leitura (animação ligada à rolagem, só CSS) */}
      <div
        aria-hidden="true"
        className="scroll-progress absolute inset-x-0 -bottom-px h-0.5"
        style={{ backgroundColor: colors.accent }}
      />

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden px-4 py-4 space-y-3"
          style={{
            backgroundColor: colors.panel,
            borderTop: `1px solid ${colors.border}`,
          }}
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              aria-current={activeHref === item.href ? 'location' : undefined}
              className="block text-sm font-medium py-2 transition-colors"
              style={{
                color: activeHref === item.href ? colors.text : colors.muted,
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}

/** Devolve o `#id` da seção que ocupa o meio da tela, para destacar no menu. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        }
      },
      // faixa fina no meio da viewport: só uma seção cruza por vez
      { rootMargin: '-50% 0px -50% 0px' },
    );
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

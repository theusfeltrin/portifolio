import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'sonner';
import './App.css';
import { colors } from './theme';
import {
  HeroSection,
  AboutSection,
  PortfolioSection,
  ContactSection,
  Footer,
  Navigation,
} from './components';

function App() {
  const { t } = useTranslation();
  useRevealOnScroll();

  return (
    <div
      className="min-h-screen font-sans"
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-sm font-mono text-sm"
        style={{ backgroundColor: colors.accent, color: colors.onAccent }}
      >
        {t('nav.skip')}
      </a>
      <Navigation />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <PortfolioSection />
        <ContactSection />
      </main>
      <Footer />
      {/* canto inferior direito; abaixo de 600px o sonner ocupa a largura toda (centralizado) */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          className: 'font-sans',
          style: {
            background: colors.panel,
            color: colors.text,
            border: `1px solid ${colors.border}`,
          },
        }}
      />
    </div>
  );
}

export default App;

/** Marca `[data-reveal]` com `.is-in` na primeira vez que o bloco aparece. */
function useRevealOnScroll() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    document
      .querySelectorAll('[data-reveal]')
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

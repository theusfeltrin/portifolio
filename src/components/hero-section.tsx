import { track } from '@vercel/analytics';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaArrowDown } from 'react-icons/fa6';
import { profile } from '../config';
import { colors } from '../theme';

const techStack = [
  'TypeScript',
  'Node.js',
  'React',
  'React Native',
  'Vue',
  'Go',
  'Python',
  'PostgreSQL',
];

export function HeroSection() {
  const { t } = useTranslation();

  return (
    <section
      id="home"
      className="min-h-[100svh] flex items-center px-4 pt-28 pb-20 md:pt-24"
    >
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 gap-12 md:gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center">
        <div>
          <div className="flex items-center gap-3.5 sm:gap-6 mb-5">
            <img
              src={profile.photoUrl}
              alt={profile.name}
              width={128}
              height={128}
              fetchPriority="high"
              className="rise shrink-0 w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full object-cover"
              style={{ border: `2px solid ${colors.border}` }}
            />
            <div className="min-w-0">
              <p
                className="rise flex items-center gap-2 mb-2 text-[13px] sm:text-sm md:text-[15px]"
                style={{ color: colors.muted }}
              >
                <span
                  aria-hidden="true"
                  className="pulse w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: colors.ok }}
                />
                {t('hero.available')}
              </p>
              <h1
                className="rise font-bold tracking-[-0.035em] leading-[1.02] text-[clamp(2.25rem,5.5vw,3.75rem)]"
                style={
                  { '--d': '80ms', color: colors.text } as React.CSSProperties
                }
              >
                {profile.name}
              </h1>
            </div>
          </div>

          <p
            className="rise font-medium text-[clamp(1.2rem,2.2vw,1.45rem)] mb-6"
            style={
              { '--d': '160ms', color: colors.muted } as React.CSSProperties
            }
          >
            {t('hero.role')}
          </p>

          <p
            className="rise text-lg leading-relaxed max-w-[34em] mb-9"
            style={
              { '--d': '240ms', color: colors.text } as React.CSSProperties
            }
          >
            {t('hero.description')}
          </p>

          <div
            className="rise flex flex-col sm:flex-row gap-3 mb-9"
            style={{ '--d': '320ms' } as React.CSSProperties}
          >
            <a
              href="#contact"
              onClick={() => track('cta_contact')}
              className="lift inline-flex items-center justify-center min-h-12 px-6 rounded-md font-semibold"
              style={{ backgroundColor: colors.accent, color: colors.onAccent }}
            >
              {t('hero.ctaContact')}
            </a>
            <a
              href="#portfolio"
              className="lift inline-flex items-center justify-center min-h-12 px-6 rounded-md font-semibold"
              style={{
                border: `1px solid ${colors.border}`,
                color: colors.text,
              }}
            >
              {t('hero.ctaPortfolio')}
            </a>
          </div>

          <ul
            className="rise flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-sm"
            style={
              { '--d': '400ms', color: colors.muted } as React.CSSProperties
            }
            aria-label={t('hero.techStack')}
          >
            {techStack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </div>

        <div className="rise" style={{ '--d': '300ms' } as React.CSSProperties}>
          <HireTerminal />
        </div>
      </div>
    </section>
  );
}

// comando "digitado" pedaço a pedaço, cada pedaço com sua cor de sintaxe
const commandParts = [
  { text: 'curl -X POST /api/v1/', color: colors.text },
  { text: 'hire', color: colors.variable },
  { text: ' -d \'{"role": "full-stack"}\'', color: colors.string },
];
// posição de início de cada pedaço no comando inteiro
const command = commandParts.map((part, i) => ({
  ...part,
  start: commandParts.slice(0, i).reduce((n, p) => n + p.text.length, 0),
}));
const commandLength = commandParts.reduce((n, p) => n + p.text.length, 0);
const TYPE_DELAY_MS = 38;
const TYPE_START_MS = 900; // espera a entrada do hero

const prefersReducedMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Resposta de "contratação" em formato de API: leva ao playground real. */
function HireTerminal() {
  const { t } = useTranslation();
  const [typed, setTyped] = useState(() =>
    prefersReducedMotion() ? commandLength : 0,
  );
  const done = typed >= commandLength;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(
      () => setTyped((n) => n + 1),
      typed === 0 ? TYPE_START_MS : TYPE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [typed, done]);

  const visibleCommand = command.map((part) => ({
    ...part,
    text: part.text.slice(0, Math.max(0, typed - part.start)),
  }));

  const response = [
    <span style={{ color: colors.cyan }}>HTTP/1.1 201 Created</span>,
    <>{'{'}</>,
    <>
      {'  '}
      <Key>available</Key>: <span style={{ color: colors.keyword }}>true</span>,
    </>,
    <>
      {'  '}
      <Key>engagement</Key>: [<Str>freelance</Str>, <Str>full-time</Str>],
    </>,
    <>
      {'  '}
      <Key>response_time</Key>: <Str>~24h</Str>,
    </>,
    <>
      {'  '}
      <Key>experience_years</Key>:{' '}
      <span style={{ color: colors.number }}>7</span>
    </>,
    <>{'}'}</>,
  ];

  return (
    <div
      className="terminal rounded-xl overflow-hidden font-mono text-[13px] sm:text-sm shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)]"
      style={{
        backgroundColor: colors.panel,
        border: `1px solid ${colors.border}`,
        color: colors.text,
      }}
    >
      <div
        className="flex items-center gap-2 px-4 py-3 text-xs"
        style={{
          borderBottom: `1px solid ${colors.border}`,
          color: colors.muted,
        }}
        aria-hidden="true"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: colors.border }}
          />
        ))}
        <span className="ml-1">terminal</span>
      </div>

      {/* o texto completo vai para leitores de tela; a animação é só visual */}
      <p className="sr-only">{t('hero.terminal.summary')}</p>

      <pre
        aria-hidden="true"
        className="p-5 leading-7 overflow-x-auto min-h-[19rem]"
      >
        <span style={{ color: colors.comment }}>$ </span>
        {visibleCommand.map((part, i) => (
          <span key={i} style={{ color: part.color }}>
            {part.text}
          </span>
        ))}
        {!done && <span className="caret">▋</span>}
        {done && (
          <>
            {'\n\n'}
            {response.map((line, i) => (
              <span
                key={i}
                className="rise block"
                style={{ '--d': `${i * 90}ms` } as React.CSSProperties}
              >
                {line}
              </span>
            ))}
          </>
        )}
      </pre>

      <div
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
        style={{ borderTop: `1px solid ${colors.border}`, color: colors.muted }}
      >
        <span>{t('hero.terminal.caption')}</span>
        <a
          href="#playground"
          className="inline-flex items-center gap-1.5 font-medium hover:underline"
          style={{ color: colors.variable }}
        >
          {t('hero.terminal.cta')}
          <FaArrowDown aria-hidden="true" className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}

function Key({ children }: { children: string }) {
  return <span style={{ color: colors.variable }}>"{children}"</span>;
}

function Str({ children }: { children: string }) {
  return <span style={{ color: colors.string }}>"{children}"</span>;
}

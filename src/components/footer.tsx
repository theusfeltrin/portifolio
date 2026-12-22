import { useTranslation } from 'react-i18next';
import { FaGithub, FaLinkedin, FaRegEnvelope } from 'react-icons/fa6';
import { profile } from '../config';
import { colors } from '../theme';

const links = [
  { label: 'GitHub', href: profile.github.url, icon: <FaGithub /> },
  { label: 'LinkedIn', href: profile.linkedin.url, icon: <FaLinkedin /> },
  { label: 'Email', href: `mailto:${profile.email}`, icon: <FaRegEnvelope /> },
];

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer
      className="py-8"
      style={{
        backgroundColor: colors.panel,
        borderTop: `1px solid ${colors.border}`,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs">
        <p style={{ color: colors.muted }}>
          © {new Date().getFullYear()} {profile.name}
          <span style={{ color: colors.comment }}>
            {' '}
            // {t('footer.builtWith')}
          </span>
        </p>

        <ul className="flex items-center gap-2">
          {links.map(({ label, href, icon }) => (
            <li key={label}>
              <a
                href={href}
                aria-label={label}
                {...(href.startsWith('http') && {
                  target: '_blank',
                  rel: 'noopener noreferrer',
                })}
                className="block p-2 text-base transition-colors hover:text-[var(--c-accent)]"
                style={{ color: colors.muted }}
              >
                {icon}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

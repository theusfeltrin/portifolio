import { useTranslation } from 'react-i18next';
import {
  FaGithub,
  FaRegFileCode,
  FaArrowUpRightFromSquare,
} from 'react-icons/fa6';
import { IS_DEMO_API } from '../api';
import { projects, type Project } from '../data';
import { colors } from '../theme/colors';
import { ApiPlayground } from './api-playground';

export function PortfolioSection() {
  const { t } = useTranslation();

  return (
    <section
      id="portfolio"
      className="px-4 py-16 md:py-20"
      style={{ backgroundColor: colors.bg }}
    >
      <div className="w-full max-w-4xl mx-auto">
        {/* Section Title */}
        <div className="mb-10 md:mb-12">
          <div
            className="font-mono text-xs md:text-sm mb-2"
            style={{ color: colors.comment }}
          >
            <span style={{ color: colors.muted }}>
              {t('portfolio.section.index')}
            </span>{' '}
            // {t('portfolio.section.comment')}
          </div>

          <h2
            className="font-mono text-2xl md:text-3xl"
            style={{ color: colors.text }}
          >
            {t('portfolio.section.title')}
            <span style={{ color: colors.accent }}>()</span>
          </h2>
        </div>

        {/* API Playground */}
        <div className="mb-12 md:mb-16">
          <SubsectionTitle label={t('portfolio.playground.title')} />

          <p
            className="text-sm mb-4 leading-relaxed"
            style={{ color: colors.muted }}
          >
            {t('portfolio.playground.description')}{' '}
            {IS_DEMO_API
              ? t('portfolio.playground.descriptionDemo')
              : t('portfolio.playground.descriptionLive')}
          </p>

          {IS_DEMO_API && (
            <div
              className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-sm font-mono text-[11px]"
              style={{
                backgroundColor: `${colors.number}1a`,
                border: `1px solid ${colors.number}55`,
                color: colors.number,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: colors.number }}
              />
              {t('portfolio.playground.demoBadge')}
            </div>
          )}

          <ApiPlayground />
        </div>

        <SubsectionTitle label={t('portfolio.repositories')} />

        {/* Project Grid */}
        <div className="space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SubsectionTitle({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 mb-4 font-mono text-xs md:text-sm">
      <span style={{ color: colors.comment }}>// {label}</span>
      <span
        className="h-px flex-1"
        style={{ backgroundColor: colors.border }}
      />
    </div>
  );
}

interface ProjectCardProps {
  project: Project;
}

const languageColors: Record<string, string> = {
  React: colors.variable,
  'Node.js': colors.comment,
  Go: colors.accent,
  Python: colors.number,
  TypeScript: colors.accent,
};

function ProjectCard({ project }: ProjectCardProps) {
  const { t } = useTranslation();

  const languageColor = languageColors[project.language] ?? colors.muted;

  return (
    <div
      className="rounded-sm p-5 transition-colors group"
      style={{
        backgroundColor: colors.panel,
        border: `1px solid ${colors.border}`,
      }}
    >
      {/* File */}
      <div className="flex items-center gap-2 mb-3">
        <FaRegFileCode className="w-4 h-4" style={{ color: colors.accent }} />
        <span
          className="font-mono text-sm md:text-base"
          style={{ color: colors.text }}
        >
          {project.name}
        </span>
      </div>

      {/* Description */}
      <p
        className="text-sm mb-4 leading-relaxed"
        style={{ color: colors.muted }}
      >
        {t(`portfolio.projects.${project.id}`)}
      </p>

      {/* Language */}
      <div className="flex items-center gap-2 mb-4">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: languageColor }}
        />
        <span className="font-mono text-xs" style={{ color: colors.muted }}>
          {project.language}
        </span>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-1 font-mono text-xs rounded-sm"
            style={{
              backgroundColor: colors.bg,
              color: colors.muted,
            }}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        {project.codeLink && (
          <ActionButton
            icon={<FaGithub />}
            label={t('portfolio.actions.code')}
            link={project.codeLink}
          />
        )}
        {project.liveLink && (
          <ActionButton
            icon={<FaArrowUpRightFromSquare />}
            label={t('portfolio.actions.live')}
            link={project.liveLink}
          />
        )}
      </div>
    </div>
  );
}

function ActionButton({
  icon,
  label,
  link,
}: {
  icon: React.ReactNode;
  label: string;
  link: string;
}) {
  return (
    <a
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-sm transition-colors hover:bg-[#569cd61f]"
      style={{ color: colors.accent }}
      href={link}
      target="_blank"
      rel="noopener noreferrer"
    >
      {icon}
      {label}
    </a>
  );
}

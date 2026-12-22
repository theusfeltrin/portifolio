import { colors } from '../theme';

interface SectionHeaderProps {
  /** Rótulo em estilo de código; é decoração, o título carrega o sentido. */
  code: string;
  title: string;
}

export function SectionHeader({ code, title }: SectionHeaderProps) {
  return (
    <div data-reveal className="mb-10 md:mb-12">
      <div
        className="font-mono text-xs md:text-sm mb-2"
        style={{ color: colors.comment }}
        aria-hidden="true"
      >
        {code}
      </div>

      <h2
        className="font-semibold tracking-[-0.025em] leading-tight text-[clamp(1.9rem,4vw,2.6rem)]"
        style={{ color: colors.text }}
      >
        {title}
      </h2>
    </div>
  );
}

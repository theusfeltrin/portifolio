/**
 * Cores apontam para variáveis CSS (`App.css`): o tema claro/escuro troca os
 * valores sem re-renderizar nada. Dentro de `.terminal` vale sempre o escuro.
 */
export const colors = {
  bg: 'var(--c-bg)',
  panel: 'var(--c-panel)',
  border: 'var(--c-border)',
  text: 'var(--c-text)',
  muted: 'var(--c-muted)',
  onAccent: 'var(--c-on-accent)',
  ok: 'var(--c-ok)',

  keyword: 'var(--c-keyword)',
  variable: 'var(--c-variable)',
  string: 'var(--c-string)',
  number: 'var(--c-number)',
  comment: 'var(--c-comment)',
  accent: 'var(--c-accent)',
  cyan: 'var(--c-cyan)',
} as const;

/** Cor translúcida que funciona com variáveis CSS (hex + alfa não funciona). */
export function tint(color: string, percent = 12): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`;
}

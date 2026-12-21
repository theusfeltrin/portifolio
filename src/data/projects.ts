export interface Project {
  id: string;
  name: string;
  language: string;
  tags: string[];
  liveLink?: string;
  codeLink?: string;
}

/**
 * Dados dos projetos ficam fora do i18n: só a descrição é traduzida
 * (`portfolio.projects.<id>`), então os dois idiomas mostram sempre
 * os mesmos projetos.
 */
export const projects: Project[] = [
  {
    id: 'thinkInSoftware',
    name: 'Think In Software',
    language: 'React',
    tags: ['TypeScript', 'Tailwind', 'Vite', 'i18n'],
    liveLink: 'https://think-in-software.vercel.app/',
    codeLink: 'https://github.com/theusfeltrin/think_in_software',
  },
];

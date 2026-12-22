import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ptBR from './pt-BR.json';
import en from './en.json';

const LANGUAGE_STORAGE_KEY = 'lang';
const SUPPORTED = ['pt-BR', 'en'] as const;

function initialLanguage(): string {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && (SUPPORTED as readonly string[]).includes(saved)) return saved;
  } catch {
    // storage bloqueado: segue para a detecção pelo navegador
  }
  // percorre os idiomas na ordem de preferência do navegador: quem tem
  // ["es", "pt-BR"] prefere português a inglês, mesmo sem ser o primeiro
  const preferred = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const lang of preferred) {
    const code = lang?.toLowerCase() ?? '';
    if (code.startsWith('pt')) return 'pt-BR';
    if (code.startsWith('en')) return 'en';
  }
  return 'en';
}

/** Mantém <html lang>, título e descrição em sincronia com o idioma. */
function syncDocument(lng: string) {
  document.documentElement.lang = lng;
  document.title = i18n.t('meta.title');
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', i18n.t('meta.description'));
}

i18n.on('languageChanged', syncDocument);

/** Troca o idioma e lembra a escolha do visitante. */
export function setLanguage(lng: string) {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
  } catch {
    // sem storage a escolha vale só para esta visita
  }
  return i18n.changeLanguage(lng);
}

i18n.use(initReactI18next).init({
  resources: {
    'pt-BR': { translation: ptBR },
    en: { translation: en },
  },
  lng: initialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

syncDocument(i18n.language);

export default i18n;

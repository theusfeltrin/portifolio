/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Sem valor, o playground roda em modo demo (API simulada no navegador). */
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_KEY?: string;
  /** Endpoint JSON do formulário de contato. Sem valor, abre o cliente de e-mail. */
  readonly VITE_CONTACT_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

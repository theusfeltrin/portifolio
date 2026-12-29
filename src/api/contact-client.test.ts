import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ContactMessage } from './contact-client';

const message: ContactMessage = {
  name: 'Ana',
  email: 'ana@example.com',
  message: 'Olá, tudo bem?',
};

// o endpoint é lido ao carregar o módulo, então cada teste importa de novo
async function load(endpoint = '') {
  vi.stubEnv('VITE_CONTACT_ENDPOINT', endpoint);
  vi.resetModules();
  return import('./contact-client');
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('buildMailto', () => {
  it('codifica espaço como %20, não +', async () => {
    const { buildMailto } = await load();
    const url = buildMailto(message, 'Contato pelo portfólio');
    expect(url).toMatch(/^mailto:/);
    expect(url).not.toContain('+');
    expect(decodeURIComponent(url)).toContain('— Ana <ana@example.com>');
  });
});

describe('sendContactMessage', () => {
  it('sem endpoint, abre o app de e-mail', async () => {
    const location = { href: '' };
    vi.stubGlobal('window', { location });
    const { sendContactMessage } = await load();

    await expect(sendContactMessage(message, 'Oi')).resolves.toBe(
      'mail-client',
    );
    expect(location.href).toMatch(/^mailto:/);
  });

  it('com endpoint, envia JSON e devolve sent', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);
    const { sendContactMessage } = await load('https://forms.example/f/1');

    await expect(sendContactMessage(message, 'Oi')).resolves.toBe('sent');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://forms.example/f/1');
    expect(JSON.parse(init.body)).toEqual({ ...message, _subject: 'Oi' });
  });

  it('transforma status de erro e falha de rede em ContactError', async () => {
    const { sendContactMessage, ContactError } = await load(
      'https://forms.example/f/1',
    );

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('', { status: 500 })),
    );
    await expect(sendContactMessage(message, 'Oi')).rejects.toBeInstanceOf(
      ContactError,
    );

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await expect(sendContactMessage(message, 'Oi')).rejects.toBeInstanceOf(
      ContactError,
    );
  });
});

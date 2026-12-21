import { profile } from '../config';

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

/**
 * Endpoint de formulário (ex.: Formspree `https://formspree.io/f/<id>` ou
 * FormSubmit `https://formsubmit.co/ajax/<email>`). Recebe JSON via POST.
 * Sem ele, o envio cai no cliente de e-mail do visitante (mailto).
 */
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT?.trim();

export type ContactDelivery = 'sent' | 'mail-client';

export class ContactError extends Error {
  constructor(message = 'contact request failed') {
    super(message);
    this.name = 'ContactError';
  }
}

export function buildMailto(data: ContactMessage, subject: string): string {
  const body = `${data.message}\n\n— ${data.name} <${data.email}>`;
  const params = new URLSearchParams({ subject, body });
  // URLSearchParams usa "+" para espaço; clientes de e-mail esperam %20
  return `mailto:${profile.email}?${params.toString().replaceAll('+', '%20')}`;
}

export async function sendContactMessage(
  data: ContactMessage,
  subject: string,
): Promise<ContactDelivery> {
  if (!CONTACT_ENDPOINT) {
    window.location.href = buildMailto(data, subject);
    return 'mail-client';
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const res = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ ...data, _subject: subject }),
      signal: controller.signal,
    });
    if (!res.ok) throw new ContactError(`status ${res.status}`);
    return 'sent';
  } catch (err) {
    throw err instanceof ContactError ? err : new ContactError();
  } finally {
    clearTimeout(timeout);
  }
}

import { track } from '@vercel/analytics';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  FaArrowRight,
  FaCircleCheck,
  FaCircleExclamation,
  FaGithub,
  FaLinkedin,
  FaRegEnvelope,
} from 'react-icons/fa6';
import { sendContactMessage, type ContactMessage } from '../api';
import { profile } from '../config';
import { colors } from '../theme/colors';
import { SectionHeader } from './section-header';

type Result = 'sent' | 'mail-client' | 'error';
type Status = 'idle' | 'sending' | Result;
type Field = keyof ContactMessage;
type FieldErrors = Partial<Record<Field, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_MIN_LENGTH = 10;
const SENT_RESET_MS = 5000;
const emptyForm: ContactMessage = { name: '', email: '', message: '' };

export function ContactSection() {
  const { t } = useTranslation();

  const [formData, setFormData] = useState<ContactMessage>(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  // honeypot: humanos não veem este campo, bots costumam preencher
  const [website, setWebsite] = useState('');

  // após o envio o botão fica travado em "sent"; libera para um novo envio
  useEffect(() => {
    if (status !== 'sent') return;
    const timer = setTimeout(() => setStatus('idle'), SENT_RESET_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const validate = (data: ContactMessage): FieldErrors => {
    const result: FieldErrors = {};
    if (!data.name.trim()) result.name = t('contact.validation.name');
    if (!EMAIL_PATTERN.test(data.email.trim())) {
      result.email = t('contact.validation.email');
    }
    if (data.message.trim().length < MESSAGE_MIN_LENGTH) {
      result.message = t('contact.validation.message', {
        min: MESSAGE_MIN_LENGTH,
      });
    }
    return result;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (website) {
      finish('sent');
      return;
    }

    const data = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      message: formData.message.trim(),
    };
    const validation = validate(data);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setStatus('sending');
    try {
      const delivery = await sendContactMessage(
        data,
        t('contact.mailSubject', { name: data.name }),
      );
      finish(delivery);
      track('contact_submit', { delivery });
      if (delivery === 'sent') setFormData(emptyForm);
    } catch {
      finish('error');
    }
  };

  const finish = (result: Result) => {
    setStatus(result);
    notify(result, t);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const field = e.target.name as Field;
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (status !== 'sending') setStatus('idle');
  };

  return (
    <section
      id="contact"
      className="px-4 py-16 md:py-20 pb-24"
      style={{ backgroundColor: colors.bg }}
    >
      <div className="w-full max-w-6xl mx-auto">
        <SectionHeader code="contact.send()" title={t('sections.contact')} />

        <div data-reveal className="grid md:grid-cols-2 gap-8">
          {/* Form */}
          <div
            className="rounded-sm p-6"
            style={{
              backgroundColor: colors.panel,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div
              className="font-mono text-xs mb-4"
              style={{ color: colors.comment }}
            >
              {t('contact.formHeader')}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {(['name', 'email', 'message'] as const).map((field) => {
                const error = errors[field];
                const common = {
                  id: field,
                  name: field,
                  value: formData[field],
                  onChange: handleChange,
                  placeholder: t(`contact.fields.${field}.placeholder`),
                  required: true,
                  'aria-invalid': Boolean(error),
                  'aria-describedby': error ? `${field}-error` : undefined,
                  style: {
                    backgroundColor: colors.bg,
                    border: `1px solid ${error ? colors.string : colors.border}`,
                    color: colors.text,
                  },
                };

                return (
                  <div key={field}>
                    <label
                      htmlFor={field}
                      className="block font-mono text-xs mb-2"
                      style={{ color: colors.muted }}
                    >
                      <span style={{ color: colors.accent }}>$</span>{' '}
                      {t(`contact.fields.${field}.label`)}
                    </label>

                    {field === 'message' ? (
                      <textarea
                        {...common}
                        rows={5}
                        maxLength={5000}
                        className="w-full rounded-sm px-3 py-2 font-mono text-sm resize-none focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--c-accent)]"
                      />
                    ) : (
                      <input
                        {...common}
                        type={field === 'email' ? 'email' : 'text'}
                        autoComplete={field === 'email' ? 'email' : 'name'}
                        maxLength={200}
                        className="w-full rounded-sm px-3 py-2 font-mono text-sm focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--c-accent)]"
                      />
                    )}

                    {/* linha sempre presente: o erro não empurra o formulário */}
                    <p
                      id={`${field}-error`}
                      className="mt-1 min-h-[1.5em] font-mono text-[11px]"
                      style={{ color: colors.string }}
                    >
                      {error}
                    </p>
                  </div>
                );
              })}

              {/* Honeypot */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <button
                type="submit"
                data-state={status}
                disabled={status === 'sending' || status === 'sent'}
                className="terminal send-btn"
              >
                <span className="send-btn__knob" aria-hidden="true">
                  <span className="send-btn__icon flex">
                    {status === 'sent' ? (
                      <FaRegEnvelope className="w-5 h-5" />
                    ) : (
                      <FaArrowRight className="w-4 h-4" />
                    )}
                  </span>
                </span>
                <span className="send-btn__label">
                  {status === 'sending'
                    ? t('contact.sending')
                    : t('contact.submit')}
                </span>
              </button>
            </form>
          </div>

          {/* Social */}
          <div className="space-y-6">
            <div
              className="rounded-sm p-6"
              style={{
                backgroundColor: colors.panel,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div
                className="font-mono text-xs mb-4"
                style={{ color: colors.comment }}
              >
                {t('contact.socialHeader')}
              </div>

              <div className="space-y-3">
                <SocialLink
                  icon={<FaGithub />}
                  label="GitHub"
                  value={profile.github.handle}
                  href={profile.github.url}
                  external
                />
                <SocialLink
                  icon={<FaLinkedin />}
                  label="LinkedIn"
                  value={profile.linkedin.handle}
                  href={profile.linkedin.url}
                  external
                />
                <SocialLink
                  icon={<FaRegEnvelope />}
                  label="Email"
                  value={profile.email}
                  href={`mailto:${profile.email}`}
                />
              </div>
            </div>

            <div
              className="rounded-sm p-6"
              style={{
                backgroundColor: colors.panel,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div
                className="font-mono text-xs mb-3"
                style={{ color: colors.comment }}
              >
                {t('contact.availability.title')}
              </div>

              <p
                className="text-sm leading-relaxed"
                style={{ color: colors.muted }}
              >
                {t('contact.availability.text')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Resultado do envio em toast: não empurra o layout e aparece no mobile. */
function notify(result: Result, t: (key: string) => string) {
  const notice = {
    sent: { color: colors.ok, Icon: FaCircleCheck, duration: 6000 },
    'mail-client': {
      color: colors.accent,
      Icon: FaRegEnvelope,
      duration: 8000,
    },
    // erro fica até fechar: a pessoa precisa do e-mail para tentar de novo
    error: {
      color: colors.string,
      Icon: FaCircleExclamation,
      duration: Infinity,
    },
  }[result];

  toast(
    <span className="text-sm leading-relaxed">
      {t(`contact.status.${result === 'mail-client' ? 'mailClient' : result}`)}
      {result === 'error' && (
        <>
          {' '}
          <a
            href={`mailto:${profile.email}`}
            className="underline font-semibold"
            style={{ color: colors.accent }}
          >
            {profile.email}
          </a>
        </>
      )}
    </span>,
    {
      id: 'contact-result',
      icon: <notice.Icon className="w-5 h-5" style={{ color: notice.color }} />,
      duration: notice.duration,
      closeButton: true,
      style: { border: `1px solid ${notice.color}` },
    },
  );
}

interface SocialLinkProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

function SocialLink({ icon, label, value, href, external }: SocialLinkProps) {
  return (
    <a
      href={href}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      className="flex items-center gap-3 p-3 rounded-sm border border-transparent transition-colors hover:border-[var(--c-accent)] focus-visible:border-[var(--c-accent)] focus:outline-none"
      style={{ backgroundColor: colors.bg }}
    >
      <div style={{ color: colors.accent }}>{icon}</div>

      <div className="flex-1 min-w-0">
        <div className="font-mono text-xs" style={{ color: colors.muted }}>
          {label}
        </div>
        <div
          className="font-mono text-sm truncate"
          style={{ color: colors.text }}
        >
          {value}
        </div>
      </div>
    </a>
  );
}

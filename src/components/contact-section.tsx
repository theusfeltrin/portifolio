import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaGithub,
  FaLinkedin,
  FaRegPaperPlane,
  FaRegEnvelope,
} from 'react-icons/fa6';
import { sendContactMessage, type ContactMessage } from '../api';
import { profile } from '../config';
import { colors } from '../theme/colors';

type Status = 'idle' | 'sending' | 'sent' | 'mail-client' | 'error';
type Field = keyof ContactMessage;
type FieldErrors = Partial<Record<Field, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_MIN_LENGTH = 10;
const emptyForm: ContactMessage = { name: '', email: '', message: '' };

export function ContactSection() {
  const { t } = useTranslation();

  const [formData, setFormData] = useState<ContactMessage>(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  // honeypot: humanos não veem este campo, bots costumam preencher
  const [website, setWebsite] = useState('');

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
      setStatus('sent');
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
      setStatus(delivery);
      if (delivery === 'sent') setFormData(emptyForm);
    } catch {
      setStatus('error');
    }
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
      <div className="w-full max-w-4xl mx-auto">
        {/* Title */}
        <div className="mb-10 md:mb-12">
          <div
            className="font-mono text-xs md:text-sm mb-2"
            style={{ color: colors.comment }}
          >
            <span style={{ color: colors.muted }}>03.</span>{' '}
            {t('contact.subtitle')}
          </div>

          <h2
            className="font-mono text-2xl md:text-3xl"
            style={{ color: colors.text }}
          >
            {t('contact.title')}
            <span style={{ color: colors.accent }}>.send()</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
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
                        className="w-full rounded-sm px-3 py-2 font-mono text-sm resize-none focus:outline-none focus-visible:ring-1 focus-visible:ring-[#569cd6]"
                      />
                    ) : (
                      <input
                        {...common}
                        type={field === 'email' ? 'email' : 'text'}
                        autoComplete={field === 'email' ? 'email' : 'name'}
                        maxLength={200}
                        className="w-full rounded-sm px-3 py-2 font-mono text-sm focus:outline-none focus-visible:ring-1 focus-visible:ring-[#569cd6]"
                      />
                    )}

                    {error && (
                      <p
                        id={`${field}-error`}
                        className="mt-1 font-mono text-[11px]"
                        style={{ color: colors.string }}
                      >
                        {error}
                      </p>
                    )}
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
                disabled={status === 'sending'}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 font-mono text-sm rounded-sm transition active:scale-95 cursor-pointer disabled:cursor-wait disabled:opacity-60 disabled:active:scale-100"
                style={{ backgroundColor: colors.accent, color: '#fff' }}
              >
                <FaRegPaperPlane className="w-4 h-4" />
                {status === 'sending'
                  ? t('contact.sending')
                  : t('contact.submit')}
              </button>

              <FormStatus status={status} />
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

function FormStatus({ status }: { status: Status }) {
  const { t } = useTranslation();

  const message =
    status === 'sent'
      ? t('contact.status.sent')
      : status === 'mail-client'
        ? t('contact.status.mailClient')
        : status === 'error'
          ? t('contact.status.error')
          : '';

  return (
    <p
      role="status"
      aria-live="polite"
      className="font-mono text-xs leading-relaxed min-h-4"
      style={{ color: status === 'error' ? colors.string : colors.comment }}
    >
      {message && `// ${message}`}
      {status === 'error' && (
        <>
          {' '}
          <a
            href={`mailto:${profile.email}`}
            className="underline"
            style={{ color: colors.accent }}
          >
            {profile.email}
          </a>
        </>
      )}
    </p>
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
      className="flex items-center gap-3 p-3 rounded-sm border border-transparent transition-colors hover:border-[#569cd6] focus-visible:border-[#569cd6] focus:outline-none"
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

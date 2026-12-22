import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Check, Github, Globe, Linkedin, Mail, Send, Twitter } from 'lucide-react';
import api from '../../api/client';
import { useSite } from '../../context/SiteContext';
import SectionShell from './SectionShell';

const ICONS = { github: Github, linkedin: Linkedin, twitter: Twitter, telegram: Send, website: Globe };
const EMPTY = { name: '', email: '', subject: '', message: '', website: '' };

export default function Contact() {
  const { t } = useTranslation();
  const { profile } = useSite();
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error(t('contact.invalid')); return;
    }
    setSending(true);
    try {
      await api.post('/contact', form);
      setSent(true); setForm(EMPTY);
    } catch (err) {
      toast.error(err.response?.status === 429 ? err.userMessage : t('contact.error'));
    } finally { setSending(false); }
  };

  const socials = Object.entries(profile.socials || {}).filter(([k, v]) => v && ICONS[k]);

  return (
    <SectionShell id="contact" title={t('contact.heading')}>
      <p className="lede">{t('contact.intro')}</p>

      {sent ? (
        <div role="status" className="mt-10 rounded-2xl border border-jade/30 bg-jade-soft/60 p-8">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-jade text-white"><Check size={20} aria-hidden="true" /></span>
          <h3 className="mt-4 font-display text-2xl">{t('contact.successTitle')}</h3>
          <p className="mt-1 text-ink-soft">{t('contact.successBody')}</p>
          <button type="button" className="btn-ghost mt-6" onClick={() => setSent(false)}>{t('contact.another')}</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-10 grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="mb-1.5 block text-sm text-ink-soft">{t('contact.name')}</span>
            <input className="field" value={form.name} onChange={set('name')} autoComplete="name" required maxLength={120} /></label>
          <label className="block"><span className="mb-1.5 block text-sm text-ink-soft">{t('contact.email')}</span>
            <input className="field" type="email" dir="ltr" value={form.email} onChange={set('email')} autoComplete="email" required /></label>
          <label className="block sm:col-span-2"><span className="mb-1.5 block text-sm text-ink-soft">{t('contact.subject')}</span>
            <input className="field" value={form.subject} onChange={set('subject')} maxLength={200} /></label>
          <label className="block sm:col-span-2"><span className="mb-1.5 block text-sm text-ink-soft">{t('contact.message')}</span>
            <textarea className="field min-h-[9rem] resize-y" value={form.message} onChange={set('message')} required maxLength={5000} /></label>
          {/* honeypot: hidden from people, tempting to bots */}
          <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" value={form.website} onChange={set('website')} name="website" />
          <div className="sm:col-span-2">
            <button type="submit" disabled={sending} className="btn-primary disabled:opacity-60" data-cursor-label={t('contact.send')}>
              <Send size={16} aria-hidden="true" className="rtl:-scale-x-100" /> {sending ? t('contact.sending') : t('contact.send')}
            </button>
          </div>
        </form>
      )}

      {(profile.email || socials.length > 0) && (
        <div className="mt-14 border-t border-hairline pt-8">
          <p className="text-sm text-ink-muted">{t('contact.find')}</p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {profile.email && <li><a className="inline-flex items-center gap-2 text-ink hover:text-cobalt" href={`mailto:${profile.email}`}><Mail size={16} aria-hidden="true" />{profile.email}</a></li>}
            {socials.map(([k, url]) => { const Icon = ICONS[k]; return (
              <li key={k}><a className="inline-flex items-center gap-2 text-ink hover:text-cobalt" href={url} target="_blank" rel="noopener noreferrer"><Icon size={16} aria-hidden="true" />{k[0].toUpperCase() + k.slice(1)}</a></li>
            ); })}
          </ul>
        </div>
      )}
    </SectionShell>
  );
}

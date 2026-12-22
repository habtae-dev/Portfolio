import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import { Globe, Inbox, LayoutDashboard, LogOut, Menu, UserRound, X, FolderKanban, Sparkles, Route as RouteIcon, KeyRound, ExternalLink } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import { Field, Modal, Spinner } from './ui';
import { errMsg } from '../utils/errors';

const NAV = [
  { to: '/admin', key: 'dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', key: 'profile', icon: UserRound },
  { to: '/admin/projects', key: 'projects', icon: FolderKanban },
  { to: '/admin/skills', key: 'skills', icon: Sparkles },
  { to: '/admin/experience', key: 'experience', icon: RouteIcon },
  { to: '/admin/messages', key: 'messages', icon: Inbox },
  { to: '/admin/languages', key: 'languages', icon: Globe },
];

function PasswordModal({ open, onClose }) {
  const { t } = useTranslation();
  const [cur, setCur] = useState(''); const [next, setNext] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await api.put('/auth/password', { currentPassword: cur, newPassword: next });
      toast.success(t('admin.password.updated')); setCur(''); setNext(''); onClose();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} size="sm" title={t('admin.password.title')} onClose={onClose}
      footer={<><button type="button" className="btn-ghost btn-sm" onClick={onClose}>{t('admin.common.cancel')}</button>
        <button type="submit" form="pw-form" className="btn-primary btn-sm" disabled={busy || next.length < 8}>{busy ? <Spinner /> : t('admin.common.save')}</button></>}>
      <form id="pw-form" onSubmit={submit} className="space-y-4">
        <Field label={t('admin.password.current')}><input className="field" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} required /></Field>
        <Field label={t('admin.password.new')} hint={t('admin.password.hint')}><input className="field" type="password" autoComplete="new-password" minLength={8} value={next} onChange={(e) => setNext(e.target.value)} required /></Field>
      </form>
    </Modal>
  );
}

export default function AdminLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState(false);
  const [unread, setUnread] = useState(0);

  const refreshUnread = useCallback(async () => {
    try { const { data } = await api.get('/admin/messages', { params: { read: 'false', limit: 1 } }); setUnread(data.unread); } catch { /* non-critical */ }
  }, []);
  useEffect(() => { refreshUnread(); setOpen(false); }, [location.pathname, refreshUnread]);

  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="px-5 py-5"><p className="font-display text-xl">{t('admin.nav.brand')}</p><p className="truncate text-sm text-ink-muted">{user?.email}</p></div>
      <ul className="flex-1 space-y-0.5 px-3">
        {NAV.map(({ to, key, icon: Icon, end }) => (
          <li key={key}>
            <NavLink to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors ${isActive ? 'bg-ink text-canvas' : 'text-ink-soft hover:bg-stone-100'}`}>
              <Icon size={18} aria-hidden="true" />
              <span className="flex-1">{t(`admin.nav.${key}`)}</span>
              {key === 'messages' && unread > 0 && <span className="rounded-full bg-cobalt px-2 py-0.5 text-xs text-white">{unread}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="space-y-0.5 border-t border-hairline p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] text-ink-soft hover:bg-stone-100"><ExternalLink size={18} />{t('admin.nav.viewSite')}</a>
        <button type="button" onClick={() => setPw(true)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-[15px] text-ink-soft hover:bg-stone-100"><KeyRound size={18} />{t('admin.nav.changePassword')}</button>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-[15px] text-ink-soft hover:bg-stone-100"><LogOut size={18} className="rtl:-scale-x-100" />{t('admin.nav.signOut')}</button>
      </div>
    </nav>
  );

  return (
    <div className="lg:ps-64">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 border-e border-hairline bg-paper lg:block">{sidebar}</aside>

      {open && <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 start-0 z-50 w-72 border-e border-hairline bg-paper transition-transform lg:hidden ${open ? 'translate-x-0' : 'ltr:-translate-x-full rtl:translate-x-full'}`} aria-hidden={!open}>{sidebar}</aside>

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-hairline bg-canvas/85 px-4 backdrop-blur-md lg:px-8">
        <button type="button" className="grid h-9 w-9 place-items-center rounded-lg border border-hairline lg:hidden" aria-label={t('admin.nav.openMenu')} onClick={() => setOpen((o) => !o)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        <span className="hidden lg:block" />
        <LanguageSwitcher />
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 lg:px-8"><Outlet context={{ refreshUnread }} /></main>
      <PasswordModal open={pw} onClose={() => setPw(false)} />
      <Toaster position="bottom-center" toastOptions={{ style: { background: '#111827', color: '#FAF9F6', borderRadius: '999px', fontSize: '14px' } }} />
    </div>
  );
}

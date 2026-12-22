import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { CheckCheck, Mail, MailOpen, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { errMsg } from '../../utils/errors';
import { Badge, IconBtn, LoadingBlock, PageHeader, useConfirm } from '../ui';

const FILTERS = ['all', 'unread', 'read'];
const LIMIT = 15;

export default function MessagesInbox() {
  const { t, i18n } = useTranslation();
  const { refreshUnread } = useOutletContext();
  const confirm = useConfirm();
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const [sel, setSel] = useState(null);
  const fmt = (d) => new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(d));

  const load = useCallback(async () => {
    try {
      const params = { page, limit: LIMIT };
      if (filter !== 'all') params.read = filter === 'read' ? 'true' : 'false';
      const { data } = await api.get('/admin/messages', { params });
      setRes(data);
    } catch (e) { toast.error(errMsg(e)); }
  }, [filter, page]);
  useEffect(() => { load(); }, [load]);

  const patch = (m, read) => {
    setRes((r) => ({ ...r, data: r.data.map((x) => (x._id === m._id ? { ...x, read } : x)) }));
    setSel((s) => (s && s._id === m._id ? { ...s, read } : s));
    return api.patch(`/admin/messages/${m._id}/read`, { read }).then(() => refreshUnread()).catch((e) => { toast.error(errMsg(e)); load(); });
  };
  const open = (m) => { setSel(m); if (!m.read) patch(m, true); };
  const del = async (m) => {
    if (!(await confirm({ body: `${m.name} <${m.email}>` }))) return;
    try { await api.delete(`/admin/messages/${m._id}`); setSel(null); await load(); refreshUnread(); toast.success(t('admin.common.deleted')); } catch (e) { toast.error(errMsg(e)); }
  };
  const markAll = async () => { try { await api.patch('/admin/messages/read-all'); await load(); refreshUnread(); } catch (e) { toast.error(errMsg(e)); } };

  if (!res) return <LoadingBlock />;
  return (
    <>
      <PageHeader title={t('admin.messages.title')}>
        <button type="button" className="btn-ghost btn-sm" disabled={!res.unread} onClick={markAll}><CheckCheck size={16} /> {t('admin.messages.markAllRead')}</button>
      </PageHeader>

      <div role="group" aria-label={t('admin.messages.title')} className="mb-5 flex gap-2">
        {FILTERS.map((f) => <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => { setFilter(f); setPage(1); setSel(null); }}>{t(`admin.messages.${f}`)}</button>)}
      </div>

      {res.data.length === 0 ? <p className="rounded-2xl border border-dashed border-hairline p-12 text-center text-ink-muted">{t('admin.messages.empty')}</p> : (
        <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
          <ul className="max-h-[70vh] divide-y divide-hairline overflow-y-auto rounded-2xl border border-hairline bg-paper">
            {res.data.map((m) => (
              <li key={m._id}>
                <button type="button" onClick={() => open(m)} aria-current={sel?._id === m._id}
                  className={`block w-full px-4 py-3 text-start transition-colors hover:bg-stone-50 ${sel?._id === m._id ? 'bg-cobalt-soft/50' : ''}`}>
                  <span className="flex items-center justify-between gap-2">
                    <span className={`truncate ${m.read ? 'text-ink-soft' : 'font-semibold'}`}>{!m.read && <span className="me-2 inline-block h-2 w-2 rounded-full bg-cobalt" />}{m.name}</span>
                    <span className="shrink-0 text-xs text-ink-muted">{fmt(m.createdAt)}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-ink-muted">{m.subject || m.body}</span>
                </button>
              </li>
            ))}
          </ul>

          <article className="rounded-2xl border border-hairline bg-paper p-6">
            {!sel ? <p className="text-ink-muted">{t('admin.messages.select')}</p> : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl">{sel.subject || sel.name}</h2>
                    <p className="mt-1 text-sm text-ink-muted">{t('admin.messages.from')} {sel.name} <a className="text-cobalt hover:underline" dir="ltr" href={`mailto:${sel.email}`}>{sel.email}</a></p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-ink-muted">{fmt(sel.createdAt)} <Badge>{t('admin.messages.language')}: {(sel.locale || 'en').toUpperCase()}</Badge></p>
                  </div>
                  <div className="flex">
                    <IconBtn label={sel.read ? t('admin.messages.markUnread') : t('admin.messages.markRead')} onClick={() => patch(sel, !sel.read)}>{sel.read ? <Mail size={17} /> : <MailOpen size={17} />}</IconBtn>
                    <IconBtn danger label={t('admin.common.delete')} onClick={() => del(sel)}><Trash2 size={17} /></IconBtn>
                  </div>
                </div>
                <p className="mt-6 whitespace-pre-wrap leading-relaxed">{sel.body}</p>
                <a className="btn-primary btn-sm mt-8" href={`mailto:${sel.email}?subject=${encodeURIComponent(`Re: ${sel.subject || ''}`)}`}>{t('admin.messages.reply')}</a>
              </>
            )}
          </article>
        </div>
      )}

      {res.pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
          <button type="button" className="btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{t('admin.common.previous')}</button>
          <span className="text-ink-muted">{page} / {res.pages}</span>
          <button type="button" className="btn-ghost btn-sm" disabled={page >= res.pages} onClick={() => setPage((p) => p + 1)}>{t('admin.common.next')}</button>
        </div>
      )}
    </>
  );
}

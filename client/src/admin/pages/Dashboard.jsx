import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import { Badge, LoadingBlock, PageHeader, Panel } from '../ui';

const Stat = ({ label, value, sub, to }) => (
  <Link to={to} className="rounded-2xl border border-hairline bg-paper p-5 transition-colors hover:border-ink/30">
    <p className="font-display text-4xl font-light">{value}</p>
    <p className="mt-1 text-sm text-ink-soft">{label}</p>
    {sub && <p className="text-xs text-ink-muted">{sub}</p>}
  </Link>
);

const Bar = ({ percent }) => (
  <div className="h-1.5 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-valuenow={percent ?? 0} aria-valuemin={0} aria-valuemax={100}>
    <div className={`h-full rounded-full ${percent === 100 ? 'bg-jade' : 'bg-cobalt'}`} style={{ width: `${percent ?? 0}%` }} />
  </div>
);

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then((r) => setData(r.data.data)); }, []);
  if (!data) return <LoadingBlock />;
  const c = data.counts;
  const fmt = (d) => new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(d));
  const pct = (p) => (p == null ? '—' : `${p}%`);

  return (
    <>
      <PageHeader title={t('admin.dashboard.title')} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat to="/admin/projects" label={t('admin.dashboard.projects')} value={c.projects} sub={t('admin.dashboard.featuredCount', { count: c.featuredProjects })} />
        <Stat to="/admin/messages" label={t('admin.dashboard.unread')} value={c.unreadMessages} sub={t('admin.dashboard.totalMessages', { count: c.messages })} />
        <Stat to="/admin/skills" label={t('admin.dashboard.skills')} value={c.skills} />
        <Stat to="/admin/languages" label={t('admin.dashboard.languages')} value={c.languages} />
      </div>

      <Panel className="mt-8" title={t('admin.dashboard.completeness')} hint={t('admin.dashboard.completenessHint', { lang: data.defaultLocale.toUpperCase() })}>
        <ul className="divide-y divide-hairline">
          {data.completeness.map((l) => (
            <li key={l.code} className="grid gap-3 py-4 sm:grid-cols-[10rem_1fr_1fr] sm:items-center">
              <p className="flex items-center gap-2 font-medium">{l.nativeName} {l.isDefault && <Badge tone="cobalt">{t('admin.languages.default')}</Badge>}</p>
              <div><div className="mb-1 flex justify-between text-xs text-ink-muted"><span>{t('admin.dashboard.content')}</span><span>{pct(l.content.percent)}</span></div><Bar percent={l.content.percent} /></div>
              <div><div className="mb-1 flex justify-between text-xs text-ink-muted"><span>{t('admin.dashboard.interface')}</span><span>{pct(l.ui.percent)}</span></div><Bar percent={l.ui.percent} /></div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="mt-8" title={t('admin.dashboard.recent')}>
        {data.recentMessages.length === 0 ? <p className="text-ink-muted">{t('admin.dashboard.noMessages')}</p> : (
          <ul className="divide-y divide-hairline">
            {data.recentMessages.map((m) => (
              <li key={m._id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0"><p className="truncate font-medium">{!m.read && <span className="me-2 inline-block h-2 w-2 rounded-full bg-cobalt" />}{m.name} <span className="font-normal text-ink-muted">{m.subject}</span></p>
                  <p className="truncate text-sm text-ink-muted">{m.body}</p></div>
                <span className="shrink-0 text-xs text-ink-muted">{fmt(m.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link to="/admin/messages" className="mt-4 inline-block text-sm text-cobalt hover:underline">{t('admin.dashboard.viewAll')}</Link>
      </Panel>
    </>
  );
}

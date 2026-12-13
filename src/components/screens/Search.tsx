'use client';

import { Icon } from '../ui/Icon';
import { PageHeader } from '../ui/PageHeader';
import { ItemCard } from '../items/ItemCard';
import { Chip } from '../ui/Chip';
import { useApi, toUiItem, toUiTopic, type UiItem, type UiTopic } from '@/lib/use-api';

interface SearchProps {
  query: string;
  onClose: () => void;
}

export function ScreenSearch({ query, onClose }: SearchProps) {
  const q = query.trim();
  const { data, error, loading } = useApi<{ items: UiItem[]; topics: UiTopic[] }>(
    q ? `/api/search?q=${encodeURIComponent(q)}` : null,
    (j) => {
      const json = j as { items?: unknown[]; topics?: unknown[] };
      return {
        items: (json.items || []).map(i => toUiItem(i as Parameters<typeof toUiItem>[0])),
        topics: (json.topics || []).map(t => toUiTopic(t as Parameters<typeof toUiTopic>[0])),
      };
    },
  );
  const matches = data?.items || [];
  const topicMatches = data?.topics || [];

  return (
    <div className="page">
      <PageHeader
        kicker={loading ? 'Search · searching…' : `Search · ${matches.length + topicMatches.length} results`}
        title={`"${query}"`}
        sub="across your library and topics"
        actions={
          <button className="btn ghost" onClick={onClose}>
            <Icon name="close" size={12} /> Clear
          </button>
        }
      />
      <div className="page-body">
        {error && <div className="empty-state">Search failed ({error}). Try again.</div>}
        {!q && <div className="empty-state">Type in the search bar and press Enter.</div>}
        {topicMatches.length > 0 && (
          <>
            <div className="mono uppercase tiny dim" style={{ marginBottom: 10 }}>· Topics</div>
            <div className="topic-grid" style={{ marginBottom: 28 }}>
              {topicMatches.map(t => (
                <div key={t.id} className="topic-card">
                  <div className="h">
                    <div className="mono uppercase tiny dim">{t.parent}</div>
                    <div className="mono tnum" style={{ fontSize: 11, color: 'var(--ink-2)' }}>{String(t.count).padStart(2, '0')}</div>
                  </div>
                  <div className="n">{t.name}</div>
                  <div className="subs">
                    {t.subs.map(s => <Chip key={s}>{s}</Chip>)}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        {matches.length > 0 && (
          <>
            <div className="mono uppercase tiny dim" style={{ marginBottom: 10 }}>· Items ({matches.length})</div>
            <div className="lib-grid">
              {matches.map(it => <ItemCard key={it.id} item={it} />)}
            </div>
          </>
        )}
        {q && !loading && !error && matches.length === 0 && topicMatches.length === 0 && (
          <div className="empty-state">Nothing in your library matches &ldquo;{q}&rdquo;.</div>
        )}
      </div>
    </div>
  );
}

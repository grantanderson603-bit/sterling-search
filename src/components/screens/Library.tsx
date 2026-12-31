'use client';

import { useMemo, useState } from 'react';
import { Icon } from '../ui/Icon';
import { PageHeader } from '../ui/PageHeader';
import { ItemCard } from '../items/ItemCard';
import { ItemRow } from '../items/ItemRow';
import { useApi, toUiItem, type UiItem } from '@/lib/use-api';

const FILTERS: { id: string; label: string; filter: (i: UiItem) => boolean }[] = [
  { id: 'all',        label: 'All',       filter: () => true },
  { id: 'link',       label: 'Links',     filter: i => i.type === 'link' },
  { id: 'pdf',        label: 'PDFs',      filter: i => i.type === 'pdf' },
  { id: 'image',      label: 'Images',    filter: i => i.type === 'image' || i.type === 'screenshot' },
  { id: 'video',      label: 'Video',     filter: i => i.type === 'video' },
  { id: 'audio',      label: 'Audio',     filter: i => i.type === 'audio' },
  { id: 'note',       label: 'Notes',     filter: i => i.type === 'note' },
];

function ago(iso?: string) {
  if (!iso) return '';
  const m = (Date.now() - new Date(iso).getTime()) / 60000;
  if (m < 60) return `${Math.max(1, Math.round(m))}m ago`;
  if (m < 60 * 24) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 60 / 24)}d ago`;
}

export function ScreenLibrary({ view: viewProp, setView: setViewProp }: { view?: string; setView?: (v: string) => void }) {
  const [localView, setLocalView] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState('all');

  const view = viewProp || localView;
  const setView = setViewProp || setLocalView;

  const { data, error, loading } = useApi('/api/items', (j) =>
    ((j as { items?: unknown[] }).items || []).map(i => toUiItem(i as Parameters<typeof toUiItem>[0])));
  const all = useMemo(() => data || [], [data]);

  const filterFn = FILTERS.find(f => f.id === filter)?.filter || (() => true);
  const items = all.filter(filterFn);
  const sub = loading
    ? 'loading your library…'
    : `${all.length} item${all.length === 1 ? '' : 's'} · sorted by date${all[0] ? ` · last save ${ago(all[0].savedAt)}` : ''}`;

  return (
    <div className="page">
      <PageHeader
        kicker="Library"
        title="Everything you've"
        em="kept."
        sub={sub}
        actions={
          <>
            <button className="btn ghost"><Icon name="filter" size={12} /> Filter</button>
            <button className="btn"><Icon name="upload" size={12} /> Upload</button>
          </>
        }
      />

      <div className="filter-rail">
        {FILTERS.map(f => {
          const count = all.filter(f.filter).length;
          return (
            <button
              key={f.id}
              className={`chip ${filter === f.id ? 'solid' : ''}`}
              style={{ cursor: 'pointer', border: 0, padding: '4px 10px', fontSize: 11 }}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
              <span className="tnum dim" style={{ marginLeft: 6, opacity: 0.65 }}>{count}</span>
            </button>
          );
        })}
        <div style={{ flex: 1 }} />
        <div className="seg">
          <button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}>
            <Icon name="grid" size={11} /> Grid
          </button>
          <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>
            <Icon name="list" size={11} /> List
          </button>
        </div>
      </div>

      <div className="page-body">
        {error ? (
          <div className="empty-state">Couldn&apos;t load your library ({error}). Try refreshing.</div>
        ) : loading ? (
          <div className="empty-state">Loading…</div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            {all.length === 0 ? 'Nothing saved yet. Use Save (top right) to add your first item.' : 'No items of this type yet.'}
          </div>
        ) : view === 'grid' ? (
          <div className="lib-grid">
            {items.map(it => <ItemCard key={it.id} item={it} />)}
          </div>
        ) : (
          <div className="lib-list">
            <div className="lib-list-h">
              <div />
              <div>Title</div>
              <div>Tags</div>
              <div>Topic</div>
              <div style={{ textAlign: 'right' }}>Saved</div>
              <div />
            </div>
            {items.map(it => <ItemRow key={it.id} item={it} />)}
          </div>
        )}
      </div>
    </div>
  );
}

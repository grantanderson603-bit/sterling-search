'use client';

import { useEffect, useState } from 'react';

// Item shape the UI cards expect, mapped from the API's Prisma rows.
export interface UiItem {
  id: string;
  type: string;        // lower-case: link | pdf | image | …
  title: string;
  source: string;
  url?: string | null;
  tags: string[];
  topics: string[];
  savedAt: string;
}

export interface UiTopic {
  id: string;
  name: string;
  parent: string;
  count: number;
  subs: string[];
}

interface ApiItem {
  id: string; type: string; title: string; source: string | null; url: string | null;
  tags: string[] | null; topics: string[] | null; savedAt: string;
}
interface ApiTopic {
  id: string; name: string; parent: string | null; count: number; subs: string[] | null;
}

export function toUiItem(i: ApiItem): UiItem {
  return {
    id: i.id,
    type: (i.type || 'note').toLowerCase(),
    title: i.title,
    source: i.source || '',
    url: i.url,
    tags: i.tags || [],
    topics: i.topics || [],
    savedAt: i.savedAt,
  };
}

export function toUiTopic(t: ApiTopic): UiTopic {
  return { id: t.id, name: t.name, parent: t.parent || '', count: t.count, subs: t.subs || [] };
}

type State<T> = { data: T | null; error: string | null; loading: boolean };

// Small fetch hook: GET a JSON endpoint, send the user to sign in on 401.
export function useApi<T>(url: string | null, map: (json: unknown) => T): State<T> {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: !!url });

  useEffect(() => {
    if (!url) { setState({ data: null, error: null, loading: false }); return; }
    let cancelled = false;
    setState(s => ({ ...s, loading: true, error: null }));
    fetch(url, { cache: 'no-store' })
      .then(async res => {
        if (res.status === 401) {
          window.location.assign(`/login?callbackUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`);
          return;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const json = await res.json();
        if (!cancelled) setState({ data: map(json), error: null, loading: false });
      })
      .catch(err => {
        if (!cancelled) setState({ data: null, error: err instanceof Error ? err.message : 'Request failed', loading: false });
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  return state;
}

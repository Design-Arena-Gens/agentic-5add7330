'use client';

import { useMemo } from 'react';
import type { TrendItem } from '@/lib/types';

interface TrendListProps {
  trends: TrendItem[];
  active: string | null;
  onSelect: (trend: TrendItem) => void;
}

export function TrendList({ trends, active, onSelect }: TrendListProps) {
  const sorted = useMemo(
    () =>
      [...trends].sort((a, b) => {
        if (a.source === 'serpapi' && b.source !== 'serpapi') return -1;
        if (a.source !== 'serpapi' && b.source === 'serpapi') return 1;
        return b.engagement - a.engagement;
      }),
    [trends],
  );

  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
      {sorted.map((trend) => {
        const isActive = active === trend.hashtag;
        return (
          <button
            key={trend.hashtag}
            type="button"
            onClick={() => onSelect(trend)}
            style={{
              textAlign: 'left',
              borderRadius: '18px',
              padding: '1.1rem 1.3rem',
              border: isActive ? '2px solid rgba(129, 140, 248, 0.8)' : '2px solid transparent',
              background: isActive ? 'rgba(99, 102, 241, 0.16)' : 'rgba(15, 23, 42, 0.62)',
              boxShadow: isActive ? '0 16px 32px rgba(99, 102, 241, 0.24)' : 'none',
              transition: 'transform 0.12s ease, box-shadow 0.12s ease',
              cursor: 'pointer',
            }}
          >
            <div className="badge">
              <span>🔥</span>
              <span>{trend.engagement}% heat</span>
            </div>
            <h3 style={{ marginTop: '0.8rem' }}>{trend.hashtag}</h3>
            <p style={{ minHeight: '3.6rem' }}>{trend.summary}</p>
            <div className="trend-meta">
              <span>{Intl.NumberFormat().format(trend.posts)} posts est.</span>
              <span>{trend.source === 'serpapi' ? 'live scrape' : 'fallback seed'}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

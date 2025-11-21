'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TrendList } from './components/TrendList';
import { MemeCanvas, type MemeCanvasRef } from './components/MemeCanvas';
import type { MemeDraft, TrendItem } from '@/lib/types';

export default function HomePage() {
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [trendsLoading, setTrendsLoading] = useState(true);
  const [trendsError, setTrendsError] = useState<string | null>(null);
  const [selectedTrend, setSelectedTrend] = useState<TrendItem | null>(null);
  const [memeDraft, setMemeDraft] = useState<MemeDraft | null>(null);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<MemeCanvasRef>(null);

  const prompt = useMemo(() => {
    if (trendsLoading) return 'Scanning Instagram pulse...';
    if (trendsError) return trendsError;
    if (!trends.length) return 'No live trends detected. Try again soon.';
    return 'Select a trend and spin up a meme.';
  }, [trendsLoading, trendsError, trends]);

  const fetchTrends = useCallback(async () => {
    setTrendsLoading(true);
    setTrendsError(null);
    try {
      const response = await fetch('/api/trends');
      if (!response.ok) {
        throw new Error('Unable to reach trend feed');
      }
      const { trends: incoming } = (await response.json()) as { trends: TrendItem[] };
      setTrends(incoming);
      setSelectedTrend((prev) => {
        if (!prev) return incoming[0] ?? null;
        return incoming.find((trend) => trend.hashtag === prev.hashtag) ?? incoming[0] ?? null;
      });
    } catch (error) {
      console.error(error);
      setTrendsError('Trend radar offline. Using cached signals.');
      setTrends([]);
      setSelectedTrend(null);
    } finally {
      setTrendsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  const generateMeme = useCallback(async () => {
    if (!selectedTrend) return;
    setGenerating(true);
    setCopied(false);
    try {
      const response = await fetch('/api/meme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trend: selectedTrend }),
      });
      if (!response.ok) {
        throw new Error('Generation endpoint failed');
      }
      const payload = (await response.json()) as { draft: MemeDraft; hashtags: string[] };
      setMemeDraft(payload.draft);
      setHashtags(payload.hashtags);
    } catch (error) {
      console.error(error);
      setTrendsError('Meme forge overheated. Retry in a bit.');
    } finally {
      setGenerating(false);
    }
  }, [selectedTrend]);

  const downloadMeme = useCallback(() => {
    const dataUrl = canvasRef.current?.exportPng();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    const sanitized = (memeDraft?.trend.hashtag ?? 'insta-trend')
      .replace(/[^\w]+/g, '-')
      .replace(/-+/g, '-');
    link.download = `${sanitized}-meme.png`;
    link.click();
  }, [memeDraft]);

  const copyNarrative = useCallback(async () => {
    if (!memeDraft) return;
    try {
      await navigator.clipboard.writeText(`${memeDraft.topText}\n${memeDraft.bottomText}\n${hashtags.join(' ')}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Clipboard rejected', error);
    }
  }, [memeDraft, hashtags]);

  return (
    <main>
      <header>
        <h1>InstaTrend Meme Agent</h1>
        <p className="subhead">
          Autonomous scout that inspects Instagram search results, extracts buzzing hashtags, and crafts a meme-ready
          script in seconds.
        </p>
      </header>

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Daily Viral Radar</h2>
          <button className="cta" type="button" onClick={fetchTrends} disabled={trendsLoading}>
            {trendsLoading ? 'Scanning…' : 'Rescan'}
          </button>
        </div>
        <p style={{ color: 'rgba(148, 163, 184, 0.75)' }}>{prompt}</p>
        {trends.length > 0 ? (
          <TrendList
            trends={trends}
            active={selectedTrend?.hashtag ?? null}
            onSelect={(trend) => {
              setSelectedTrend(trend);
              setMemeDraft(null);
              setHashtags([]);
            }}
          />
        ) : (
          <div className="trend-card" style={{ borderStyle: 'dashed' }}>
            <h3>Fallback feed</h3>
            <p>
              We couldn&apos;t reach the live Instagram scrape. You can still prototype memes manually while the signal
              returns.
            </p>
          </div>
        )}
      </section>

      <section className="meme-wrapper">
        <div className="meme-preview">
          <MemeCanvas ref={canvasRef} draft={memeDraft} prompt={prompt} />
        </div>
        <div className="meme-meta">
          <div>
            <h2 style={{ margin: 0 }}>Meme Forge</h2>
            <p className="info">
              Select a trend, then let the agent script a meme narrative complete with caption-ready hashtags.
            </p>
          </div>
          <button className="cta" type="button" onClick={generateMeme} disabled={!selectedTrend || generating}>
            {generating ? 'Synthesizing…' : selectedTrend ? `Meme ${selectedTrend.hashtag}` : 'Pick a trend first'}
          </button>
          <textarea
            readOnly
            value={
              memeDraft
                ? `${memeDraft.topText}\n${memeDraft.bottomText}\n\n${memeDraft.narrative}`
                : 'Meme copy will appear here once generated.'
            }
          />
          <div>
            <p className="info">Suggested hashtag cluster:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="badge"
                  style={{ background: 'rgba(236, 72, 153, 0.18)', color: 'rgba(255, 228, 230, 0.92)' }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            <button className="cta" type="button" onClick={copyNarrative} disabled={!memeDraft}>
              {copied ? 'Copied!' : 'Copy Caption'}
            </button>
            <button className="cta" type="button" onClick={downloadMeme} disabled={!memeDraft}>
              Download PNG
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

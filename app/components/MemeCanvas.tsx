'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import type { MemeDraft } from '@/lib/types';

interface MemeCanvasProps {
  draft: MemeDraft | null;
  prompt: string;
}

const PALETTES: Array<[string, string]> = [
  ['#1f2937', '#111827'],
  ['#0f172a', '#1e3a8a'],
  ['#111827', '#4c1d95'],
  ['#0f172a', '#9333ea'],
  ['#050505', '#dc2626'],
];

export type MemeCanvasRef = {
  exportPng: () => string | null;
};

const FONT = '700 42px "Impact", "Anton", "Bebas Neue", sans-serif';

export const MemeCanvas = forwardRef<MemeCanvasRef, MemeCanvasProps>(({ draft, prompt }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const [start, end] = PALETTES[Math.floor(Math.random() * PALETTES.length)];

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, start);
    gradient.addColorStop(1, end);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // overlay noise for texture
    ctx.globalAlpha = 0.08;
    for (let i = 0; i < 1200; i += 1) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 4;
      ctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#000000';
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;

    const top = draft?.topText ?? 'Waiting for a viral prompt…';
    const bottom = draft?.bottomText ?? 'Hit generate to spin up a meme.';
    const footer = draft ? `Mood: ${draft.mood.toUpperCase()} | ${draft.trend.hashtag}` : prompt;

    ctx.font = FONT;
    ctx.lineJoin = 'round';
    ctx.textAlign = 'center';

    const padding = 32;
    const maxWidth = width - padding * 2;

    const drawTextBlock = (text: string, y: number) => {
      const words = text.split(' ');
      const lines: string[] = [];
      let current = '';
      for (const word of words) {
        const testLine = current ? `${current} ${word}` : word;
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && current) {
          lines.push(current);
          current = word;
        } else {
          current = testLine;
        }
      }
      if (current) {
        lines.push(current);
      }

      let offsetY = y;
      for (const line of lines) {
        ctx.strokeStyle = 'rgba(0,0,0,0.75)';
        ctx.lineWidth = 10;
        ctx.strokeText(line.toUpperCase(), width / 2, offsetY);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(line.toUpperCase(), width / 2, offsetY);
        offsetY += 52;
      }
    };

    drawTextBlock(top, padding + 48);
    drawTextBlock(bottom, height - padding - 48 * 2);

    ctx.font = '600 22px "Space Grotesk", "Inter", sans-serif';
    ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.textAlign = 'left';
    ctx.fillText(footer, padding, height - 28);
  }, [draft, prompt]);

  const redraw = useCallback(() => {
    draw();
  }, [draw]);

  useImperativeHandle(
    ref,
    () => ({
      exportPng: () => {
        redraw();
        const canvas = canvasRef.current;
        if (!canvas) return null;
        return canvas.toDataURL('image/png');
      },
    }),
    [redraw],
  );

  useEffect(() => {
    redraw();
  }, [redraw]);

  return <canvas ref={canvasRef} width={900} height={900} className="meme-canvas" />;
});

MemeCanvas.displayName = 'MemeCanvas';

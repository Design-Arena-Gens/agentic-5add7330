import { NextResponse } from 'next/server';
import { craftHashtagCluster, craftMemeDraft } from '@/lib/meme';
import type { TrendItem } from '@/lib/types';

export const runtime = 'edge';

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { trend: TrendItem };
    if (!payload?.trend) {
      return NextResponse.json({ error: 'Missing trend payload' }, { status: 400 });
    }

    const draft = craftMemeDraft(payload.trend);
    const hashtags = craftHashtagCluster(payload.trend);

    return NextResponse.json({ draft, hashtags });
  } catch (error) {
    console.error('Meme generation failure', error);
    return NextResponse.json({ error: 'Unable to generate meme' }, { status: 500 });
  }
}

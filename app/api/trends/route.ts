import { NextResponse } from 'next/server';
import { fetchInstagramTrends } from '@/lib/trends';

export const revalidate = 60 * 30; // refresh every 30 minutes on edge

export async function GET() {
  try {
    const trends = await fetchInstagramTrends();
    return NextResponse.json({ trends });
  } catch (error) {
    console.error('Failed to resolve Instagram trends', error);
    return NextResponse.json({ trends: [] }, { status: 500 });
  }
}

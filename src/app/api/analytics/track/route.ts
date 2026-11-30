import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function parseDevice(ua: string): string {
  if (/ipad|tablet|playbook|silk/i.test(ua)) return 'Tablet';
  if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

function parseBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\//i.test(ua) || /opera/i.test(ua)) return 'Opera';
  if (/chrome|crios/i.test(ua)) return 'Chrome';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/safari/i.test(ua)) return 'Safari';
  return 'Other';
}

function parseReferrer(rawReferrer: string | undefined, host: string | null): string {
  if (!rawReferrer) return 'Direct';
  try {
    const url = new URL(rawReferrer);
    if (host && url.host === host) return 'Internal';
    return url.hostname.replace(/^www\./, '');
  } catch {
    return 'Direct';
  }
}

export async function POST(request: NextRequest) {
  try {
    const ua = request.headers.get('user-agent') || '';
    if (/bot|crawler|spider|headless|lighthouse/i.test(ua)) {
      return NextResponse.json({ skipped: true });
    }

    const body = await request.json().catch(() => null);
    const rawPath = typeof body?.path === 'string' ? body.path.trim() : '';

    if (!rawPath || !rawPath.startsWith('/') || rawPath.startsWith('/admin') || rawPath.startsWith('/api')) {
      return NextResponse.json({ skipped: true });
    }

    const path = rawPath.slice(0, 200);
    const countryHeader = request.headers.get('x-vercel-ip-country');
    const cityHeader = request.headers.get('x-vercel-ip-city');

    let city: string | null = null;
    if (cityHeader) {
      try {
        city = decodeURIComponent(cityHeader);
      } catch {
        city = cityHeader;
      }
    }

    const country = countryHeader || null;
    const device = parseDevice(ua);
    const browser = parseBrowser(ua);
    const referrer = parseReferrer(
      typeof body?.referrer === 'string' ? body.referrer : undefined,
      request.headers.get('host')
    );

    await prisma.pageView.create({
      data: {
        path,
        country,
        city,
        device,
        browser,
        referrer: referrer === 'Internal' ? 'Direct' : referrer,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

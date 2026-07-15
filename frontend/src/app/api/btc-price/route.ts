import { NextResponse } from 'next/server';

export async function GET() {
  const API_KEY = process.env.CMC_API_KEY;
  if (!API_KEY) {
    return NextResponse.json({ error: 'CMC_API_KEY environment variable is not defined' }, { status: 500 });
  }
  const url = 'https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?symbol=BTC';

  try {
    const res = await fetch(url, {
      headers: {
        'X-CMC_PRO_API_KEY': API_KEY,
        'Accept': 'application/json',
      },
      next: { revalidate: 60 }, // Cache for 60 seconds
    });

    if (!res.ok) {
      throw new Error(`CoinMarketCap API error: ${res.statusText}`);
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error fetching BTC price:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

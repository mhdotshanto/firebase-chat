import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function POST(request: Request) {
    try {
        const { url } = await request.json();
        
        const response = await fetch(url);
        const html = await response.text();
        const $ = cheerio.load(html);

        const metadata = {
            url,
            title: $('title').text() || $('meta[property="og:title"]').attr('content'),
            description: $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content'),
            image: $('meta[property="og:image"]').attr('content'),
        };

        return NextResponse.json(metadata);
    } catch (error) {
        console.error('Error fetching metadata:', error);
        return NextResponse.json({ error: 'Failed to fetch metadata' }, { status: 500 });
    }
}
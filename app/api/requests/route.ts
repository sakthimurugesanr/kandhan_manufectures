import { randomUUID } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { categories } from '@/lib/store-data';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const text = await request.text();
    if (text.length > 10000) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
    const body = JSON.parse(text);
    const clean = (key: string) => typeof body?.[key] === 'string' ? body[key].trim() : '';
    const name = clean('name'), phone = clean('phone'), email = clean('email');
    const category = clean('category'), details = clean('details'), quantity = Number(body?.quantity);
    if (!name || name.length > 100 || !/^[+\d\s()-]{10,20}$/.test(phone) ||
      (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) ||
      ![...categories.map((item) => item.name), 'Other'].includes(category) ||
      !details || details.length > 2000 || !Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
      return NextResponse.json({ error: 'Please check your contact details and requirements.' }, { status: 400 });
    }
    const directory = path.resolve(process.env.ORDER_DATA_DIR || path.join(process.cwd(), 'data'));
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const id = randomUUID();
    await appendFile(path.join(directory, 'requests.jsonl'), JSON.stringify({
      id, name, phone, email, category, quantity, details, createdAt: new Date().toISOString(), status: 'new',
    }) + '\n', { encoding: 'utf8', mode: 0o600 });
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    return NextResponse.json({ error: 'Unable to save your request. Please try again.' }, { status: 500 });
  }
}

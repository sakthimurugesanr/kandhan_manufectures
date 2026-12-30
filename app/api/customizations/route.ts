import { randomUUID } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { products } from '@/lib/store-data';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    if (Number(request.headers.get('content-length') || 0) > 10000) {
      return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
    }
    const body = await request.json();
    const product = products.find((item) => item.id === body?.productId);
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const details = typeof body?.details === 'string' ? body.details.trim() : '';
    const quantity = body?.quantity;
    if (!product || !name || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !details || details.length > 2000 || !Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
      return NextResponse.json({ error: 'Please check your request details.' }, { status: 400 });
    }
    const directory = path.resolve(process.env.ORDER_DATA_DIR || path.join(process.cwd(), 'data'));
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const id = randomUUID();
    await appendFile(path.join(directory, 'customizations.jsonl'), JSON.stringify({
      id, productId: product.id, name, email, quantity, details, createdAt: new Date().toISOString(),
    }) + '\n', { encoding: 'utf8', mode: 0o600 });
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    return NextResponse.json({ error: 'Unable to save your request. Please try again.' }, { status: 500 });
  }
}

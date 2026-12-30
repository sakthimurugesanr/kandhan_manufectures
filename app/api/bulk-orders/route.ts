import { randomUUID } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { products } from '@/lib/store-data';

export const runtime = 'nodejs';

const limits = {
  name: 100, phone: 20, email: 254, organization: 150, sizes: 500,
  fabric: 150, color: 150, customization: 1000, delivery: 300, date: 10, notes: 1000,
};
const required = new Set(['name', 'phone', 'email', 'sizes', 'delivery']);

export async function POST(request: Request) {
  const invalid = (error: string) => NextResponse.json({ error }, { status: 400 });
  try {
    if (Number(request.headers.get('content-length') || 0) > 16000) {
      return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
    }
    const raw = await request.text();
    if (raw.length > 16000) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
    const body = JSON.parse(raw);
    const product = products.find((item) => item.id === body?.productId);
    if (!product) return invalid('Please select a valid product.');
    const details: Record<string, string> = {};
    for (const [field, max] of Object.entries(limits)) {
      const value = body[field] ?? '';
      if (typeof value !== 'string' || value.trim().length > max || (required.has(field) && !value.trim())) {
        return invalid('Please complete the required fields within the allowed length.');
      }
      details[field] = value.trim();
    }
    const quantity = Number(body.quantity);
    if (!/^\d+$/.test(String(body.quantity)) || !Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
      return invalid('Enter a quantity between 1 and 100,000.');
    }
    const digits = details.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15 || !/^[+\d\s()-]+$/.test(details.phone)) return invalid('Enter a valid phone number.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) return invalid('Enter a valid email address.');
    if (details.date && !/^\d{4}-\d{2}-\d{2}$/.test(details.date)) return invalid('Enter a valid delivery date.');
    const directory = path.resolve(process.env.ORDER_DATA_DIR || path.join(process.cwd(), 'data'));
    await mkdir(directory, { recursive: true, mode: 0o700 });
    await appendFile(path.join(directory, 'bulk-orders.jsonl'), JSON.stringify({
      id: randomUUID(), productId: product.id, productName: product.name, quantity,
      ...details, createdAt: new Date().toISOString(), status: 'new',
    }) + '\n', { encoding: 'utf8', mode: 0o600 });
    return NextResponse.json({ received: true }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) return invalid('Invalid request.');
    return NextResponse.json({ error: 'Unable to save your request. Please try again.' }, { status: 500 });
  }
}

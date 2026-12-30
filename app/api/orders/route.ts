import { randomUUID } from 'node:crypto';
import { appendFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { bagKey, resolveBagItem, type DeliveryDetails, type Order } from '@/lib/store-data';

export const runtime = 'nodejs';

type StoredOrder = Order & {
  requestId: string;
  delivery: DeliveryDetails;
  createdAt: string;
  payment: 'cash-on-delivery';
  status: 'placed';
};

const directory = path.resolve(process.env.ORDER_DATA_DIR || path.join(process.cwd(), 'data'));
const file = path.join(directory, 'orders.jsonl');
let writes: Promise<unknown> = Promise.resolve();

function publicOrder(order: StoredOrder): Order {
  return { number: order.number, items: order.items, total: order.total };
}

async function saveOrder(order: StoredOrder): Promise<Order> {
  const operation = writes.then(async () => {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    let contents = '';
    try {
      contents = await readFile(file, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    for (const line of contents.split('\n').filter(Boolean)) {
      const existing = JSON.parse(line) as StoredOrder;
      if (existing.requestId === order.requestId) return publicOrder(existing);
    }
    await appendFile(file, JSON.stringify(order) + '\n', { encoding: 'utf8', mode: 0o600 });
    return publicOrder(order);
  });
  writes = operation.catch(() => undefined);
  return operation;
}

export async function POST(request: Request) {
  try {
    if (Number(request.headers.get('content-length') || 0) > 16000) {
      return NextResponse.json({ error: 'Order request is too large.' }, { status: 413 });
    }
    const body = await request.json();
    const requestId = body?.requestId;
    if (typeof requestId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
      return NextResponse.json({ error: 'Invalid order request.' }, { status: 400 });
    }
    const fields = ['name', 'phone', 'address', 'city', 'postal'] as const;
    const limits = { name: 100, phone: 20, address: 300, city: 80, postal: 12 };
    const delivery = {} as DeliveryDetails;
    for (const field of fields) {
      const value = body?.delivery?.[field];
      if (typeof value !== 'string' || !value.trim() || value.trim().length > limits[field]) {
        return NextResponse.json({ error: 'Please complete all delivery fields.' }, { status: 400 });
      }
      delivery[field] = value.trim();
    }
    if (delivery.phone.replace(/\D/g, '').length < 7) {
      return NextResponse.json({ error: 'Please enter a valid phone number.' }, { status: 400 });
    }
    if (!body?.items || typeof body.items !== 'object' || Array.isArray(body.items)) {
      return NextResponse.json({ error: 'Your bag is empty or invalid.' }, { status: 400 });
    }
    const entries = Object.entries(body.items);
    if (!entries.length || entries.length > 50) {
      return NextResponse.json({ error: 'Your bag is empty or invalid.' }, { status: 400 });
    }
    const items: Record<string, number> = {};
    let total = 0;
    for (const [key, quantity] of entries) {
      const item = resolveBagItem(key);
      if (!item || bagKey(item.product.id, item.size) !== key || typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return NextResponse.json({ error: 'Your bag contains an invalid item or size.' }, { status: 400 });
      }
      items[key] = quantity;
      total += item.product.price * quantity;
    }
    const order: StoredOrder = {
      number: `TD-${randomUUID().slice(0, 12).toUpperCase()}`,
      requestId, delivery, items, total,
      createdAt: new Date().toISOString(),
      payment: 'cash-on-delivery',
      status: 'placed',
    };
    return NextResponse.json(await saveOrder(order), { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid order request.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to save your order. Please try again.' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../../db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  const body = await req.json();
  const idx = db.products.findIndex((c: any) => c.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  db.products[idx] = { ...db.products[idx], ...body };
  writeDB(db);
  return NextResponse.json(db.products[idx]);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  db.products = db.products.filter((c: any) => c.id !== id);
  writeDB(db);
  return NextResponse.json({ success: true });
}

import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../../db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  const body = await req.json();
  const idx = db.brands.findIndex((c: any) => c.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  db.brands[idx] = { ...db.brands[idx], ...body };
  writeDB(db);
  return NextResponse.json(db.brands[idx]);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  db.brands = db.brands.filter((c: any) => c.id !== id);
  writeDB(db);
  return NextResponse.json({ success: true });
}

import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../../db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  const body = await req.json();
  const idx = db.categories.findIndex((c: any) => c.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  db.categories[idx] = { ...db.categories[idx], ...body };
  writeDB(db);
  return NextResponse.json(db.categories[idx]);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  db.categories = db.categories.filter((c: any) => c.id !== id);
  writeDB(db);
  return NextResponse.json({ success: true });
}

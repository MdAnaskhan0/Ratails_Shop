import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../../db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  const body = await req.json();
  const idx = db.subcategories.findIndex((c: any) => c.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  db.subcategories[idx] = { ...db.subcategories[idx], ...body };
  writeDB(db);
  return NextResponse.json(db.subcategories[idx]);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  db.subcategories = db.subcategories.filter((c: any) => c.id !== id);
  writeDB(db);
  return NextResponse.json({ success: true });
}

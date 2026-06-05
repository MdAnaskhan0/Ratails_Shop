import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../../db';

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  const bill = db.bills.find((b: any) => b.id === id);
  if (!bill) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(bill);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDB();
  db.bills = db.bills.filter((b: any) => b.id !== id);
  writeDB(db);
  return NextResponse.json({ success: true });
}

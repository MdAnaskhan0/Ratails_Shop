import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const db = readDB();
  return NextResponse.json(db.subcategories);
}

export async function POST(req: NextRequest) {
  const db = readDB();
  const body = await req.json();
  const newSub = { id: uuidv4(), ...body, createdAt: new Date().toISOString() };
  db.subcategories.push(newSub);
  writeDB(db);
  return NextResponse.json(newSub, { status: 201 });
}

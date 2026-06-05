import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const db = readDB();
  return NextResponse.json(db.categories);
}

export async function POST(req: NextRequest) {
  const db = readDB();
  const body = await req.json();
  const newCategory = { id: uuidv4(), ...body, createdAt: new Date().toISOString() };
  db.categories.push(newCategory);
  writeDB(db);
  return NextResponse.json(newCategory, { status: 201 });
}

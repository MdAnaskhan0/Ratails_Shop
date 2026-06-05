import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const db = readDB();
  return NextResponse.json(db.products);
}

export async function POST(req: NextRequest) {
  const db = readDB();
  const body = await req.json();
  const newProduct = { id: uuidv4(), ...body, createdAt: new Date().toISOString() };
  db.products.push(newProduct);
  writeDB(db);
  return NextResponse.json(newProduct, { status: 201 });
}

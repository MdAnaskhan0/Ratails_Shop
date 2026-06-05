import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const db = readDB();
  return NextResponse.json(db.brands);
}

export async function POST(req: NextRequest) {
  const db = readDB();
  const body = await req.json();
  const newBrand = { id: uuidv4(), ...body, createdAt: new Date().toISOString() };
  db.brands.push(newBrand);
  writeDB(db);
  return NextResponse.json(newBrand, { status: 201 });
}

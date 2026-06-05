import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  const db = readDB();
  return NextResponse.json(db.bills);
}

export async function POST(req: NextRequest) {
  const db = readDB();
  const body = await req.json();
  const billNumber = `BILL-${Date.now().toString().slice(-6)}`;
  const newBill = {
    id: uuidv4(),
    billNumber,
    ...body,
    createdAt: new Date().toISOString(),
  };
  db.bills.push(newBill);
  // Update stock
  if (body.items && Array.isArray(body.items)) {
    body.items.forEach((item: any) => {
      const prodIdx = db.products.findIndex((p: any) => p.id === item.productId);
      if (prodIdx !== -1) {
        db.products[prodIdx].stock = Math.max(0, (db.products[prodIdx].stock || 0) - item.quantity);
      }
    });
  }
  writeDB(db);
  return NextResponse.json(newBill, { status: 201 });
}

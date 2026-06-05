import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB } from '../../db';
import crypto from 'crypto';

function hashPassword(pw: string) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

export async function POST(req: NextRequest) {
  const session = req.cookies.get('auth_session')?.value;
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { currentPassword, newPassword } = await req.json();

  if (!newPassword || newPassword.length < 4) {
    return NextResponse.json({ error: 'New password must be at least 4 characters' }, { status: 400 });
  }

  const db = readDB();
  if (db.user.password !== hashPassword(currentPassword)) {
    return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401 });
  }

  db.user.password = hashPassword(newPassword);
  writeDB(db);
  return NextResponse.json({ success: true });
}

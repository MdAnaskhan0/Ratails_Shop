import { NextRequest, NextResponse } from 'next/server';
import { readDB } from '../../db';

export async function GET(req: NextRequest) {
  const session = req.cookies.get('auth_session')?.value;
  if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

  try {
    const decoded = Buffer.from(session, 'base64').toString();
    const username = decoded.split(':')[0];
    const db = readDB();
    if (db.user?.username === username) {
      return NextResponse.json({ authenticated: true, username });
    }
  } catch {}

  return NextResponse.json({ authenticated: false }, { status: 401 });
}

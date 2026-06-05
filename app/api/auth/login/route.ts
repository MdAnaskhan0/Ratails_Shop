import { NextRequest, NextResponse } from 'next/server';
import { readDB } from '../../db';
import crypto from 'crypto';

function hashPassword(pw: string) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  const db = readDB();
  const user = db.user;

  if (!user || user.username !== username || user.password !== hashPassword(password)) {
    return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
  }

  const res = NextResponse.json({ success: true, username: user.username });
  res.cookies.set('auth_session', Buffer.from(username + ':' + Date.now()).toString('base64'), {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: 'lax',
  });
  return res;
}

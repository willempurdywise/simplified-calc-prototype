import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { password } = await request.json();

  // Set your password here or use environment variable
  const PROTOTYPE_PASSWORD = process.env.PROTOTYPE_PASSWORD || 'demo123';

  if (password === PROTOTYPE_PASSWORD) {
    const response = NextResponse.json({ success: true });

    // Set a cookie that expires in 24 hours
    response.cookies.set('prototype-auth', 'authenticated', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  }

  return NextResponse.json({ success: false }, { status: 401 });
}

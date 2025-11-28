import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // const user = (await getToken({ req: request })) as User | null;
  // console.log('middleware working', user);
  // return NextResponse.redirect(new URL('/', request.url))
}
export const config = {
    matcher: '/chat-room/:path*',
}
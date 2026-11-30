import { auth } from '@/app/lib/auth';

export const proxy = auth;

export const config = {
  matcher: ['/account/:path*'],
};

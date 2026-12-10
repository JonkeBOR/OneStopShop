import type { NextRequest } from 'next/server';
import { getConfig } from '@/infrastructure/config';
import { callbackUrl, createGoogleClient, startSignIn } from '@/application/auth/google-sign-in';

export function GET(request: NextRequest): Response {
  return startSignIn(request, createGoogleClient(getConfig(), callbackUrl(request)));
}

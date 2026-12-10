import type { NextRequest } from 'next/server';
import { getConfig } from '@/infrastructure/config';
import { callbackUrl, completeSignIn, createGoogleClient } from '@/application/auth/google-sign-in';

export async function GET(request: NextRequest): Promise<Response> {
  const config = getConfig();
  return completeSignIn(
    request,
    createGoogleClient(config, callbackUrl(request)),
    config,
    new Date(),
  );
}

import type { NextRequest } from 'next/server';
import { getConfig } from '@/infrastructure/config';
import { callbackUrl, completeSignIn, createGoogleClient, startSignIn } from './google-sign-in';

export function handleSignInStart(request: NextRequest): Response {
  return startSignIn(request, createGoogleClient(getConfig(), callbackUrl(request)));
}

export async function handleSignInCallback(request: NextRequest): Promise<Response> {
  const config = getConfig();
  return completeSignIn(
    request,
    createGoogleClient(config, callbackUrl(request)),
    config,
    new Date(),
  );
}

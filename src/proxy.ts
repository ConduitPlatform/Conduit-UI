import { NextRequest, NextResponse } from 'next/server';
import { buildSessionCookieOptions } from '@/lib/api/auth/cookie-options';
import {
  isChangePasswordPath,
  passwordChangeRequiredCookie,
  PASSWORD_CHANGE_REQUIRED_PARAM,
  resolveAuthRedirect,
} from '@/lib/admin-auth/password-change';

export default function proxy(request: NextRequest) {
  const originalUrl =
    request.nextUrl.protocol +
    request.headers.get('host') +
    request.nextUrl.pathname;
  const { pathname } = request.nextUrl;
  const cookieStore = request.cookies;
  const activeEnvCookie = cookieStore.get('activeEnv');
  const accessToken =
    activeEnvCookie && cookieStore.get(`${activeEnvCookie.value}AccessToken`);
  if (!activeEnvCookie || !accessToken) {
    const target = resolveAuthRedirect({
      pathname,
      hasSession: false,
      passwordChangeRequired: false,
    });
    if (!target) return NextResponse.next();
    const loginUrl = new URL(target, request.url);
    if (activeEnvCookie) {
      loginUrl.searchParams.set('env', activeEnvCookie.value);
    }
    return NextResponse.redirect(loginUrl);
  }
  const flagCookie = passwordChangeRequiredCookie(activeEnvCookie.value);
  if (request.url.includes('session-timeout')) {
    const response = NextResponse.redirect(new URL(`/login`, originalUrl));
    response.cookies.delete(`${activeEnvCookie.value}AccessToken`);
    response.cookies.delete(flagCookie);
    return response;
  }
  const flaggedByApi =
    isChangePasswordPath(pathname) &&
    request.nextUrl.searchParams.has(PASSWORD_CHANGE_REQUIRED_PARAM);
  const target = resolveAuthRedirect({
    pathname,
    hasSession: true,
    passwordChangeRequired: flaggedByApi || cookieStore.has(flagCookie),
  });
  if (target) return NextResponse.redirect(new URL(target, request.url));
  const response = NextResponse.next();
  if (flaggedByApi) {
    response.cookies.set({
      name: flagCookie,
      ...buildSessionCookieOptions('true', accessToken.value),
    });
  }
  return response;
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};

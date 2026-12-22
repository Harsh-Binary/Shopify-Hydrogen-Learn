import {data, redirect} from 'react-router';
import {findCustomizerAdmin, isCustomizerAdminEmail} from '~/lib/customizer/admins';
import {verifyPassword} from '~/lib/customizer/password';
import {isCustomizerEnabled} from '~/lib/customizer/store';

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;
const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 8;
const ADMIN_SESSION_CACHE_PREFIX =
  'https://hydrogen-customizer.local/admin-session/';

function getAdminSessionStore() {
  if (!globalThis.__customizerAdminSessions) {
    globalThis.__customizerAdminSessions = new Map();
  }
  return globalThis.__customizerAdminSessions;
}

/**
 * @param {string} sessionId
 * @param {string} email
 */
export async function persistAdminLogin(sessionId, email) {
  const record = {
    email: email.trim().toLowerCase(),
    expiresAt: Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000,
  };
  getAdminSessionStore().set(sessionId, record);

  try {
    const cache = await caches.open('hydrogen-customizer');
    await cache.put(
      ADMIN_SESSION_CACHE_PREFIX + sessionId,
      new Response(JSON.stringify(record), {
        headers: {
          'Cache-Control': `max-age=${ADMIN_SESSION_TTL_SECONDS}`,
          'Content-Type': 'application/json',
        },
      }),
    );
  } catch (error) {
    console.error('Unable to persist admin session', error);
  }
}

/**
 * @param {string} sessionId
 */
export async function revokeAdminLogin(sessionId) {
  if (!sessionId) return;
  getAdminSessionStore().delete(sessionId);
  try {
    const cache = await caches.open('hydrogen-customizer');
    await cache.delete(ADMIN_SESSION_CACHE_PREFIX + sessionId);
  } catch (error) {
    console.error('Unable to revoke admin session', error);
  }
}

/**
 * @param {string} sessionId
 * @param {string} email
 */
async function isAdminSessionActive(sessionId, email) {
  const memoryRecord = getAdminSessionStore().get(sessionId);
  if (memoryRecord) {
    return (
      memoryRecord.email === email && Date.now() <= memoryRecord.expiresAt
    );
  }

  try {
    const cache = await caches.open('hydrogen-customizer');
    const cached = await cache.match(ADMIN_SESSION_CACHE_PREFIX + sessionId);
    if (!cached) return false;
    const record = await cached.json();
    return record?.email === email && Date.now() <= Number(record.expiresAt);
  } catch {
    return false;
  }
}

/**
 * @param {RouteContext} context
 */
export function getAdminSession(context) {
  return context.adminSession;
}

/**
 * @param {RouteContext} context
 */
export async function getCustomizerAccess(context) {
  if (!isCustomizerEnabled(context.env)) {
    return {allowed: false, reason: 'disabled'};
  }

  const sessionAdmin = context.adminSession?.getAdmin();
  if (!sessionAdmin) {
    return {allowed: false, reason: 'unauthenticated'};
  }

  const sessionActive = await isAdminSessionActive(
    sessionAdmin.id,
    sessionAdmin.email,
  );
  if (!sessionActive) {
    context.adminSession.logout();
    return {allowed: false, reason: 'unauthenticated'};
  }

  if (!isCustomizerAdminEmail(sessionAdmin.email, context.env)) {
    await revokeAdminLogin(sessionAdmin.id);
    context.adminSession.logout();
    return {allowed: false, reason: 'forbidden', email: sessionAdmin.email};
  }

  return {allowed: true, reason: 'authorized', email: sessionAdmin.email};
}

/**
 * @param {RouteContext} context
 */
export async function canAccessCustomizer(context) {
  try {
    const access = await getCustomizerAccess(context);
    return access.allowed;
  } catch (error) {
    console.error('Unable to determine customizer access', error);
    return false;
  }
}

/**
 * @param {string | null | undefined} returnTo
 */
export function getSafeAdminReturnTo(returnTo) {
  const value = String(returnTo || '');
  if (
    !value.startsWith('/admin/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    value.includes('://')
  ) {
    return '/admin/customizer';
  }
  return value;
}

/**
 * @param {RouteContext} context
 * @param {Request} request
 */
export async function requireCustomizerAdmin(context, request) {
  const access = await getCustomizerAccess(context);

  if (access.reason === 'disabled') {
    throw new Response('Not Found', {status: 404});
  }

  if (access.reason === 'unauthenticated') {
    const url = new URL(request.url);
    const returnTo = `${url.pathname}${url.search}` || '/admin/customizer';
    throw redirect(
      `/admin/login?return_to=${encodeURIComponent(getSafeAdminReturnTo(returnTo))}`,
    );
  }

  if (!access.allowed) {
    throw redirect('/admin/access');
  }

  return access;
}

/**
 * @param {RouteContext} context
 */
export async function getCustomizerActionDenial(context) {
  const access = await getCustomizerAccess(context);

  if (access.reason === 'disabled') {
    throw new Response('Not Found', {status: 404});
  }

  if (!access.allowed) {
    return data(
      {
        ok: false,
        error:
          access.reason === 'unauthenticated'
            ? 'Sign in with a store admin account to use the customizer.'
            : 'You do not have permission to use the customizer.',
      },
      {
        status: access.reason === 'unauthenticated' ? 401 : 403,
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  }

  return null;
}

/**
 * @param {Request} request
 */
export function isSameOriginRequest(request) {
  const origin = request.headers.get('Origin');
  const requestOrigin = new URL(request.url).origin;
  if (origin) return origin === requestOrigin;

  const referer = request.headers.get('Referer');
  if (!referer) return false;
  try {
    return new URL(referer).origin === requestOrigin;
  } catch {
    return false;
  }
}

/**
 * @param {Request} request
 */
function getClientKey(request) {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'local'
  );
}

function getAttemptStore() {
  if (!globalThis.__customizerLoginAttempts) {
    globalThis.__customizerLoginAttempts = new Map();
  }
  return globalThis.__customizerLoginAttempts;
}

/**
 * @param {Request} request
 */
export function isLoginRateLimited(request) {
  const store = getAttemptStore();
  const key = getClientKey(request);
  const current = store.get(key);
  if (!current) return false;
  if (Date.now() > current.resetAt) {
    store.delete(key);
    return false;
  }
  return current.count >= LOGIN_MAX_ATTEMPTS;
}

/**
 * @param {Request} request
 */
export function recordFailedLogin(request) {
  const store = getAttemptStore();
  const key = getClientKey(request);
  const current = store.get(key);
  if (!current || Date.now() > current.resetAt) {
    store.set(key, {count: 1, resetAt: Date.now() + LOGIN_WINDOW_MS});
    return;
  }
  current.count += 1;
}

/**
 * @param {Request} request
 */
export function clearFailedLogins(request) {
  getAttemptStore().delete(getClientKey(request));
}

/**
 * @param {string} email
 * @param {string} password
 * @param {RouteContext} context
 */
export async function authenticateCustomizerAdmin(email, password, context) {
  const admin = findCustomizerAdmin(email, context.env);
  const passwordMatches = await verifyPassword(
    password,
    admin?.passwordHash,
  );
  return Boolean(admin && passwordMatches);
}

/** @typedef {import('@shopify/hydrogen').HydrogenRouterContextProvider} RouteContext */

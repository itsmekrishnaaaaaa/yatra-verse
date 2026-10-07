import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * The phone never talks to Postgres. It talks to the Yatra Verse API, which
 * talks to Postgres. That keeps the database password off the device.
 *
 * Default host is the machine running Expo (LAN IP from Expo), so a physical
 * phone on the same Wi-Fi can reach the API. Override with EXPO_PUBLIC_API_URL
 * when you need a specific address.
 */
export function getApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
  const expoHost = Constants.expoConfig?.hostUri ?? Constants.linkingUri;
  const ip = expoHost?.match(/(\d+\.\d+\.\d+\.\d+)/)?.[1];
  // On a physical phone, localhost is the phone itself; use the dev machine's LAN IP instead.
  const isLoopback = !!fromEnv && /\/\/(localhost|127\.0\.0\.1)(:|$)/.test(fromEnv);
  if (fromEnv && !(isLoopback && Platform.OS !== 'web' && ip && !ip.startsWith('127.'))) return fromEnv;

  if (ip) return `http://${ip}:4000`;

  if (Platform.OS === 'android') return 'http://10.0.2.2:4000';
  return 'http://127.0.0.1:4000';
}

/** Error with a message that is safe to show to the user. */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
  ) {
    super(message);
  }
}

type ApiEnvelope<T> = { data: T } | { error: { message: string; code: string } };

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

/** Called by the auth store; every request after this carries the token. */
export function setAuthToken(token: string | null) {
  authToken = token;
}

/** Lets the auth store sign out when the server rejects the token. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export function apiGet<T>(path: string): Promise<T> {
  return apiRequest<T>('GET', path, undefined, 10000);
}

export function apiPost<T>(path: string, body: unknown, timeoutMs = 20000): Promise<T> {
  return apiRequest<T>('POST', path, body, timeoutMs);
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return apiRequest<T>('PATCH', path, body, 10000);
}

export function apiDelete(path: string): Promise<void> {
  return apiRequest<void>('DELETE', path, undefined, 10000);
}

async function apiRequest<T>(method: string, path: string, body: unknown, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const sentToken = authToken;

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(sentToken ? { Authorization: `Bearer ${sentToken}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(
      controller.signal.aborted
        ? 'The server took too long to respond. Please try again.'
        : "Can't reach Yatra Verse. Check your connection and try again.",
      0,
      'NETWORK',
    );
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 204) return undefined as T;

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !payload || 'error' in payload) {
    const error = payload && 'error' in payload ? payload.error : null;
    // Only sign out if the rejected token is still the current one.
    if (response.status === 401 && sentToken && sentToken === authToken) onUnauthorized?.();
    throw new ApiError(
      error?.message ?? `Something went wrong (${response.status}). Please try again.`,
      response.status,
      error?.code ?? 'REQUEST_FAILED',
    );
  }
  return payload.data;
}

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
  if (fromEnv) return fromEnv;

  const expoHost = Constants.expoConfig?.hostUri ?? Constants.linkingUri;
  const ip = expoHost?.match(/(\d+\.\d+\.\d+\.\d+)/)?.[1];
  if (ip) return `http://${ip}:4000`;

  if (Platform.OS === 'android') return 'http://10.0.2.2:4000';
  return 'http://127.0.0.1:4000';
}

type ApiEnvelope<T> = { data: T };

export async function apiGet<T>(path: string): Promise<T> {
  return apiRequest<T>(path, { method: 'GET' }, 8000);
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiRequest<T>(
    path,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    },
    20000,
  );
}

async function apiRequest<T>(path: string, init: RequestInit, timeoutMs: number): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) {
      throw new Error(`API ${response.status} for ${path}`);
    }
    const payload = (await response.json()) as ApiEnvelope<T>;
    return payload.data;
  } finally {
    clearTimeout(timer);
  }
}

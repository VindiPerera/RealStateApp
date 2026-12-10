import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'auth_token';

const fallbackUrl = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? fallbackUrl).replace(/\/+$/, '');

let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

export async function loadToken(): Promise<string | null> {
  token = await SecureStore.getItemAsync(TOKEN_KEY);
  return token;
}

export async function setToken(value: string | null): Promise<void> {
  token = value;
  if (value) {
    await SecureStore.setItemAsync(TOKEN_KEY, value);
  } else {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

/** Headers needed to load a protected image with <Image source={{ uri, headers }} />. */
export function authHeaders(): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function absoluteUrl(path: string): string {
  return path.startsWith('http') ? path : `${API_URL}${path}`;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, string[]>,
    public body?: Record<string, unknown>,
  ) {
    super(message);
  }
}

type Options = { method?: string; body?: unknown; query?: Record<string, string | number | undefined | null> };

export async function api<T>(path: string, { method = 'GET', body, query }: Options = {}): Promise<T> {
  const params = Object.entries(query ?? {})
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/v1${path}${params ? `?${params}` : ''}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...authHeaders(),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection.', 0);
  }

  const json = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) {
      onUnauthorized?.();
    }
    const firstError = json?.errors ? (Object.values(json.errors)[0] as string[])[0] : undefined;
    throw new ApiError(firstError ?? json?.message ?? `Request failed (${response.status})`, response.status, json?.errors, json ?? undefined);
  }

  return json as T;
}

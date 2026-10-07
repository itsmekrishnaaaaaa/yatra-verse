import { apiGet, apiPost } from './api';

export type User = {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  createdAt: string;
};

export type AuthSession = { token: string; user: User };

export function login(email: string, password: string): Promise<AuthSession> {
  return apiPost<AuthSession>('/api/auth/login', { email, password });
}

export function register(displayName: string, email: string, password: string): Promise<AuthSession> {
  return apiPost<AuthSession>('/api/auth/register', { displayName, email, password });
}

export function fetchMe(): Promise<User> {
  return apiGet<User>('/api/auth/me');
}

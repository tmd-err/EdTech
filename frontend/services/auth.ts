import { apiFetch } from '@/lib/api';
import { LoginResponse } from '@/types/auth';

export async function loginRequest(email: string, password: string): Promise<LoginResponse> {
  return await apiFetch('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function logoutRequest(): Promise<{ message: string }> {
  return await apiFetch('/logout', {
    method: 'POST',
  });
}
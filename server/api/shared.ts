import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';

export interface AuthenticatedUser { id: string; email: string | null }
export interface ServerContext { admin: SupabaseClient; user: AuthenticatedUser }

const AUTH_USER_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function sendJson(res: VercelResponse, status: number, body: Record<string, unknown>) {
  res.status(status).setHeader('Cache-Control', 'no-store').json(body);
}

export function getBearer(req: VercelRequest): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

export async function authenticate(req: VercelRequest): Promise<ServerContext | null> {
  const token = getBearer(req);
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!token || !url || !anon || !serviceKey) return null;
  let authResponse: Response;
  try {
    authResponse = await fetch(new URL('/auth/v1/user', url), {
      method: 'GET',
      headers: { apikey: anon, Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return null;
  }
  if (!authResponse.ok) return null;
  let authPayload: unknown;
  try {
    authPayload = await authResponse.json();
  } catch {
    return null;
  }
  if (!authPayload || typeof authPayload !== 'object' || Array.isArray(authPayload)) return null;
  const authUser = authPayload as Record<string, unknown>;
  if (
    typeof authUser.id !== 'string'
    || !AUTH_USER_ID_PATTERN.test(authUser.id)
    || (authUser.email !== undefined && authUser.email !== null && typeof authUser.email !== 'string')
  ) return null;
  const user = { id: authUser.id, email: typeof authUser.email === 'string' ? authUser.email : null };
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return { admin, user };
}

export function methodNotAllowed(res: VercelResponse, allowed: string) {
  res.setHeader('Allow', allowed);
  sendJson(res, 405, { error: 'Méthode non autorisée.' });
}

export function parseBody(req: VercelRequest): Record<string, unknown> | null {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return null;
  return req.body as Record<string, unknown>;
}

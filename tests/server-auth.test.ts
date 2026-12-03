import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VercelRequest } from '@vercel/node';

const { createClientMock } = vi.hoisted(() => ({ createClientMock: vi.fn() }));
vi.mock('@supabase/supabase-js', () => ({ createClient: createClientMock }));

import { authenticate } from '../server/api/shared';

const authFetch = vi.fn();
const adminClient = { kind: 'server-admin-client' };
const validUserId = 'c9a17e2c-4b1a-4f0e-9c3d-2a1b3c4d5e6f';

function request(authorization?: string): VercelRequest {
  return { headers: authorization ? { authorization } : {} } as VercelRequest;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

beforeEach(() => {
  createClientMock.mockReset().mockReturnValue(adminClient);
  authFetch.mockReset();
  vi.stubGlobal('fetch', authFetch);
  vi.stubEnv('SUPABASE_URL', 'https://fasoflow-test.supabase.co');
  vi.stubEnv('SUPABASE_ANON_KEY', 'anon-public-test-key');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'server-only-service-role-test-key');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('authenticate Supabase server-side', () => {
  it('valide le Bearer token auprès de Auth avant de créer le client admin', async () => {
    authFetch.mockResolvedValueOnce(jsonResponse({ id: validUserId, email: 'awa@example.com' }));

    const context = await authenticate(request('Bearer signed-user-token'));

    expect(authFetch).toHaveBeenCalledWith(
      new URL('/auth/v1/user', 'https://fasoflow-test.supabase.co'),
      expect.objectContaining({
        method: 'GET',
        headers: {
          apikey: 'anon-public-test-key',
          Authorization: 'Bearer signed-user-token',
          Accept: 'application/json',
        },
        signal: expect.any(AbortSignal),
      }),
    );
    expect(createClientMock).toHaveBeenCalledOnce();
    expect(createClientMock).toHaveBeenCalledWith(
      'https://fasoflow-test.supabase.co',
      'server-only-service-role-test-key',
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    expect(context).toEqual({ admin: adminClient, user: { id: validUserId, email: 'awa@example.com' } });
  });

  it.each([
    ['HTTP refusé', jsonResponse({ message: 'invalid token' }, 401)],
    ['identifiant invalide', jsonResponse({ id: 'not-a-uuid', email: 'awa@example.com' })],
    ['adresse e-mail mal typée', jsonResponse({ id: validUserId, email: 42 })],
    ['corps JSON non objet', jsonResponse(['unexpected'])],
  ])('rejette une réponse Auth non valide (%s) sans créer le client admin', async (_caseName, response) => {
    authFetch.mockResolvedValueOnce(response);

    await expect(authenticate(request('Bearer invalid-token'))).resolves.toBeNull();
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it('rejette une requête sans Bearer avant tout appel réseau', async () => {
    await expect(authenticate(request())).resolves.toBeNull();
    expect(authFetch).not.toHaveBeenCalled();
    expect(createClientMock).not.toHaveBeenCalled();
  });
});

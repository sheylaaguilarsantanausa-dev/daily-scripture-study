import { authorizeRequest, reserveRequest } from './access.ts';

const assert = (condition: boolean) => { if (!condition) throw new Error('Assertion failed'); };

Deno.test('missing authorization is rejected before verification', async () => {
  let calls = 0;
  const user = await authorizeRequest(null, { verifyUser: async () => { calls++; return 'user'; }, reserve: async () => true });
  assert(user === null && calls === 0);
});
Deno.test('unverified anonymous token is rejected', async () => {
  const user = await authorizeRequest('Bearer anon', { verifyUser: async () => null, reserve: async () => true });
  assert(user === null);
});
Deno.test('one character action reserves once even when it generates multiple model outputs', async () => {
  let count = 0;
  const allowed = await reserveRequest('character-verses', 'user', { verifyUser: async () => 'user', reserve: async () => { count++; return true; } });
  assert(allowed && count === 1);
});
Deno.test('verse-passage never reserves an AI request even when exhausted', async () => {
  let count = 0;
  const allowed = await reserveRequest('verse-passage', 'user', { verifyUser: async () => 'user', reserve: async () => { count++; return false; } });
  assert(allowed && count === 0);
});
Deno.test('exhausted AI request is refused', async () => {
  assert(!await reserveRequest('summary', 'user', { verifyUser: async () => 'user', reserve: async () => false }));
});
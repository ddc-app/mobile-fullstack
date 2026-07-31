/**
 * Single-in-flight refresh test (session 10d).
 *
 * Single-use rotating refresh tokens fail badly under concurrency: if several
 * requests 401 together and each refreshes independently, the first consumes
 * the token and the rest log the user out — mid-exam, since autosave fires
 * constantly. This proves the client makes EXACTLY ONE refresh call for a
 * burst of concurrent 401s, retries each request once, and never logs out.
 *
 * Runs under plain Node (type stripping) with fetch/localStorage/window
 * stubbed — imports the real src/lib/api.ts. Wired into the pre-commit hook.
 */

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const redirects = [];
globalThis.window = { location: { assign: (u) => redirects.push(u) } };

let serverRT = 'RT1';
let refreshCalls = 0;
let apiMode = 'normal'; // 'still-401': even fresh tokens are refused

globalThis.fetch = async (url, opts = {}) => {
  const path = new URL(url).pathname;
  const auth = opts.headers?.Authorization ?? '';
  const body = opts.body ? JSON.parse(opts.body) : {};
  const json = (status, data) => ({
    ok: status < 400,
    status,
    text: async () => JSON.stringify(data),
  });

  if (path === '/auth/refresh') {
    refreshCalls += 1;
    await new Promise((r) => setTimeout(r, 30)); // let concurrent 401s pile up
    if (body.refresh_token === serverRT) {
      serverRT = 'RT2'; // single-use rotation: old token is now dead
      return json(200, { access_token: 'A2', refresh_token: 'RT2', token_type: 'bearer' });
    }
    return json(401, { detail: 'Invalid refresh token' });
  }
  if (path === '/auth/login') return json(401, { detail: 'Incorrect email or password' });

  if (auth === 'Bearer A2' && apiMode !== 'still-401')
    return json(200, { user: { id: 1, email: 'x', full_name: 'X', role: 'student', email_verified: true } });
  return json(401, { detail: 'Could not validate credentials' });
};

const api = await import('../src/lib/api.ts');

let failed = false;
const assert = (cond, msg) => {
  if (cond) console.log(`  ok: ${msg}`);
  else {
    console.error(`  FAIL: ${msg}`);
    failed = true;
  }
};
const reset = (accessToken, refreshToken) => {
  store.clear();
  redirects.length = 0;
  refreshCalls = 0;
  serverRT = 'RT1';
  apiMode = 'normal';
  if (accessToken) store.set('shadow360-token', accessToken);
  if (refreshToken) store.set('shadow360-refresh', refreshToken);
};

console.log('scenario 1: five concurrent requests on an expired token');
reset('A1-expired', 'RT1');
const burst = await Promise.allSettled([...Array(5)].map(() => api.getMe()));
assert(burst.every((r) => r.status === 'fulfilled'), 'all 5 requests succeeded after silent refresh');
assert(refreshCalls === 1, `exactly one refresh call (got ${refreshCalls})`);
assert(
  store.get('shadow360-token') === 'A2' && store.get('shadow360-refresh') === 'RT2',
  'rotated token pair stored',
);
assert(redirects.length === 0, 'no logout');

console.log('scenario 2: refresh token dead -> clean logout, no retry loop');
reset('A1-expired', 'RT-already-consumed');
const dead = await Promise.allSettled([api.getMe()]);
assert(dead[0].status === 'rejected', 'request surfaced the failure');
assert(refreshCalls === 1, `one refresh attempt, no loop (got ${refreshCalls})`);
assert(!store.has('shadow360-token') && !store.has('shadow360-refresh'), 'tokens cleared');
assert(redirects.join() === '/login', 'routed to login');

console.log('scenario 3: 401 AFTER successful refresh -> logout, not another refresh');
reset('A1-expired', 'RT1');
apiMode = 'still-401';
const stubborn = await Promise.allSettled([api.getMe()]);
assert(stubborn[0].status === 'rejected', 'request failed');
assert(refreshCalls === 1, `retried exactly once, no second refresh (got ${refreshCalls})`);
assert(redirects.join() === '/login', 'routed to login');

console.log('scenario 4: login 401 is a real failure, not expiry');
reset('A1-expired', 'RT1');
const login = await Promise.allSettled([api.login('x@y.z', 'wrong')]);
assert(login[0].status === 'rejected', 'login rejection surfaced');
assert(refreshCalls === 0, `no refresh triggered by auth endpoints (got ${refreshCalls})`);
assert(store.get('shadow360-refresh') === 'RT1', 'session untouched');

if (failed) {
  console.error('refresh test: FAILED');
  process.exit(1);
}
console.log('refresh test: all scenarios passed ✓');

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ThemeToggle } from '../components/ThemeToggle';
import { Btn, Logo } from '../components/ui';
import { ApiError, getMe, getToken, serverLogout, type Me } from '../lib/api';
import { clearUser } from '../lib/user';

/**
 * Proof-of-connection screen: everything shown here comes straight from the
 * backend's GET /me — the account was created in the real database, and this
 * request is authenticated with the JWT saved at login.
 */
export function Account() {
  const navigate = useNavigate();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      navigate('/login');
      return;
    }
    getMe()
      .then(setMe)
      .catch((e) =>
        setError(e instanceof ApiError ? e.message : 'Could not reach the backend. Is it running on :8000?'),
      );
  }, [navigate]);

  const logout = () => {
    void serverLogout(); // best-effort server-side revocation
    clearUser();
    navigate('/login');
  };

  const elig = me?.eligibility;

  return (
    <div className="flex min-h-screen flex-col bg-canvas dark:bg-slate-950">
      <header className="border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
          {error && <p className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}
          {!error && !me && <p className="text-sm text-gray-500 dark:text-slate-400">Loading your profile…</p>}
          {me && elig && (
            <>
              <h1 className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">You're connected 🎉</h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                Live data from the backend and your database.
              </p>
              {!me.user.email_verified && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
                  <p className="text-sm font-bold text-amber-800 dark:text-amber-300">
                    One more step: verify your email
                  </p>
                  <p className="mt-1 text-xs text-gray-600 dark:text-slate-400">
                    We sent a verification link to <span className="font-semibold">{me.user.email}</span>.
                    You can learn and take the assessment right away, but you'll need to verify
                    before applying to a shift.
                  </p>
                </div>
              )}
              <dl className="mt-6 text-sm">
                <Row k="Name" v={me.user.full_name} />
                <Row k="Email" v={me.user.email} />
                <Row k="Role" v={me.user.role} />
                <Row
                  k="Modules complete"
                  v={
                    elig.modules_complete
                      ? 'Yes'
                      : `No (${elig.completed_module_codes.length}/${elig.required_module_codes.length})`
                  }
                />
                <Row k="Certified" v={elig.certified ? 'Yes' : 'No'} />
                <Row k="Eligible to shadow" v={elig.eligible ? 'Yes' : 'No'} />
              </dl>
              <div className="mt-6 flex gap-3">
                <Btn label="Continue to app →" onClick={() => navigate('/app')} className="flex-1" />
                <Btn label="Log out" variant="secondary" onClick={logout} />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-gray-100 py-2 dark:border-slate-800">
      <dt className="text-gray-500 dark:text-slate-400">{k}</dt>
      <dd className="font-semibold text-gray-900 dark:text-slate-100">{v}</dd>
    </div>
  );
}

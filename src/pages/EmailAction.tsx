import { useEffect, useRef, useState } from 'react';
import { applyActionCode, reload } from 'firebase/auth';
import { firebaseAuth } from '../lib/firebase';

const EmailAction = () => {
  const searchParams = new URLSearchParams(window.location.search);
  const [message, setMessage] = useState('Verifying your email...');
  const [error, setError] = useState(false);
  const handledCode = useRef<string | null>(null);
  const mode = searchParams.get('mode');
  const actionCode = searchParams.get('oobCode');

  useEffect(() => {
    if (mode !== 'verifyEmail' || !actionCode) {
      setError(true);
      setMessage('This verification link is invalid or incomplete.');
      return;
    }

    if (handledCode.current === actionCode) return;
    handledCode.current = actionCode;

    applyActionCode(firebaseAuth, actionCode)
      .then(async () => {
        const currentUser = firebaseAuth.currentUser;
        if (currentUser) {
          await reload(currentUser).catch(() => undefined);
        }
        setMessage('Email verified. Redirecting to Habitify...');
        window.setTimeout(() => window.location.replace('/?emailVerified=1'), 500);
      })
      .catch((actionError: unknown) => {
        console.error('Email verification failed:', actionError);
        setError(true);
        setMessage('This verification link is invalid or expired. Sign in to request a fresh link.');
      });
  }, [mode, actionCode]);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 dark:bg-slate-900">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">{error ? 'Verification issue' : 'Email verification'}</h1>
        <p role={error ? 'alert' : 'status'} className="mt-3 text-sm text-slate-600 dark:text-slate-300">{message}</p>
        {error && (
          <a href="/" className="mt-6 inline-block font-medium text-blue-600 hover:underline dark:text-blue-400">
            Return to Habitify
          </a>
        )}
      </section>
    </main>
  );
};

export default EmailAction;
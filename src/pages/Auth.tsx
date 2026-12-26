import { useState } from 'react'
import type { FormEvent } from 'react'
import { useUserStore } from '../store'

const AuthPage = () => {
  const { createUser, signIn, isLoading, error, clearError } = useUserStore()
  const [isCreatingAccount, setIsCreatingAccount] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState(() =>
    new URLSearchParams(window.location.search).get('emailVerified') === '1'
      ? 'Your email is verified. Sign in to continue.'
      : ''
  )

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    clearError()
    setNotice('')

    try {
      if (isCreatingAccount) {
        await createUser({ name: name.trim(), email: email.trim(), preferences: {} }, password)
        setNotice(`We sent a verification link to ${email.trim()}. Please check your Inbox and Spam/Junk folder, click the link, then sign in.`)
      } else {
        await signIn(email.trim(), password)
      }
    } catch {
      // The store exposes Firebase errors for the form to display.
    }
  }

  const toggleMode = () => {
    clearError()
    setNotice('')
    setIsCreatingAccount(value => !value)
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10 dark:bg-slate-900">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-8 text-center">
          <img src="/logo.jpg" alt="Habitify" className="mx-auto mb-4 h-12 w-12 rounded-lg object-contain" />
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            {isCreatingAccount ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {isCreatingAccount ? 'Start building your habits with Habitify.' : 'Sign in to continue to Habitify.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isCreatingAccount && (
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Name
              <input
                autoComplete="name"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                onChange={event => setName(event.target.value)}
                required
                value={name}
              />
            </label>
          )}
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Email
            <input
              autoComplete="email"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
              onChange={event => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Password
            <input
              autoComplete={isCreatingAccount ? 'new-password' : 'current-password'}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
              minLength={6}
              onChange={event => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-300">
              {notice}
            </p>
          )}

          <button
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? 'Please wait...' : isCreatingAccount ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          {isCreatingAccount ? 'Already have an account?' : 'New to Habitify?'}{' '}
          <button className="font-medium text-blue-600 hover:underline dark:text-blue-400" onClick={toggleMode} type="button">
            {isCreatingAccount ? 'Sign in' : 'Create account'}
          </button>
        </p>
      </section>
    </main>
  )
}

export default AuthPage
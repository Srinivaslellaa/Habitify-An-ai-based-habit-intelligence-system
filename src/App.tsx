/**
 * Main Application Component
 * Root component that sets up routing and global providers
 */

import { Suspense, lazy, useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import { onAuthStateChanged } from 'firebase/auth'
import { useUserStore, useUIStore, useHabitStore, useTaskStore } from './store'
import { firebaseAuth } from './lib/firebase'
import { syncUserData } from './lib/firestoreSync'
import { useCategoryStore } from './store/categoryStore'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import AnimatedBackdrop from './components/layout/AnimatedBackdrop'
import BottomDock from './components/layout/BottomDock'
import CommandPalette from './components/common/CommandPalette'
import OrbitLoader from './components/common/OrbitLoader'
import AuthPage from './pages/Auth'
import EmailAction from './pages/EmailAction'

// Route-level code splitting: each page loads on demand instead of one 1 MB bundle
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Habits = lazy(() => import('./pages/Habits'))
const Tasks = lazy(() => import('./pages/Tasks'))
const Analytics = lazy(() => import('./pages/Analytics'))
const AI = lazy(() => import('./pages/AI'))
const Settings = lazy(() => import('./pages/Settings'))

function AnimatedRoutes() {
  const location = useLocation()
  return (
    // No exit animation / mode="wait": the next page renders immediately (no blocking delay)
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
    >
      <Suspense
        fallback={
          <div className="grid min-h-[60vh] place-items-center">
            <OrbitLoader size="sm" label="" />
          </div>
        }
      >
        <Routes location={location}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/ai" element={<AI />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </motion.div>
  )
}

function App() {
  const [authLoading, setAuthLoading] = useState(true)
  const [commandOpen, setCommandOpen] = useState(false)
  const { loadUser, resetAuthState, isAuthenticated } = useUserStore()
  const { setTheme, backdrop, backdropMode, customBackdropUrl, customVideoUrl } = useUIStore()
  const { loadHabits, loadHabitLogs } = useHabitStore()
  const { loadCategories } = useCategoryStore()
  const { loadTasks, resetTasks } = useTaskStore()

  useEffect(() => {
    let active = true
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      if (!firebaseUser || !firebaseUser.emailVerified) {
        resetAuthState()
        resetTasks()
        if (active) setAuthLoading(false)
        return
      }

      if (active) setAuthLoading(true)
      try {
        await loadUser()
        await syncUserData(firebaseUser.uid).catch((err) => {
          console.warn('Sync skipped (offline or unavailable), using local cache:', err)
        })
        await loadCategories()
        await Promise.all([loadHabits(), loadHabitLogs(), loadTasks(firebaseUser.uid)])
        const user = useUserStore.getState().user
        if (user?.preferences.theme) {
          setTheme(user.preferences.theme)
        }
      } catch (error) {
        console.error('Failed to initialize app:', error)
      } finally {
        if (active) setAuthLoading(false)
      }
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [loadUser, resetAuthState, setTheme, loadHabits, loadHabitLogs, loadCategories, loadTasks, resetTasks])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen(open => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  if (window.location.pathname === '/auth/action') return <EmailAction />

  if (authLoading) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-slate-50 dark:bg-slate-950">
        <OrbitLoader label="Syncing your habits..." />
      </main>
    )
  }

  if (!isAuthenticated) return <AuthPage />

  return (
    <Router>
      <Toaster position="top-right" />
      <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />
      <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-slate-50 dark:bg-slate-950">
        <AnimatedBackdrop
          backdrop={backdrop}
          mode={backdropMode}
          customImageUrl={customBackdropUrl}
          customVideoUrl={customVideoUrl}
        />
        <div className="relative z-10">
          <Header onOpenCommandPalette={() => setCommandOpen(true)} />
          <div className="flex w-full min-w-0">
            <Sidebar />
            <main className="min-w-0 flex-1 pb-24">
              <AnimatedRoutes />
            </main>
          </div>
          <BottomDock />
        </div>
      </div>
    </Router>
  )
}

export default App

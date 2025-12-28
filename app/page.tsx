'use client'

import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { LoginForm } from '@/components/login-form'
import { UsernamePrompt } from '@/components/username-prompt'
import UserProfile from '@/components/UserProfile'
import { Loader2 } from 'lucide-react'

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [showUsernamePrompt, setShowUsernamePrompt] = useState(false)

  useEffect(() => {
    const supabase = createClient()

    // Get initial session
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const currentUser = session?.user || null
        setUser(currentUser)
        setShowUsernamePrompt(!!currentUser)
      } catch (error) {
        console.error('Session error:', error)
      } finally {
        setLoading(false)
      }
    }

    getSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        const currentUser = session?.user || null
        setUser(currentUser)
        setShowUsernamePrompt(!!currentUser)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  // Show loading while initializing
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Dune Imperium Stats</h1>
            <p className="text-muted-foreground">
              Track your games, analyze your performance, and climb the leaderboards.
            </p>
          </div>
          <LoginForm />
        </div>
      </div>
    )
  }

  if (showUsernamePrompt) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <UsernamePrompt
          user={user}
          onComplete={() => setShowUsernamePrompt(false)}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 to-orange-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Dune Imperium Stats Tracker
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Track your journey through the desert of Arrakis
          </p>
        </header>

        <main>
          <div>
            <UserProfile />
            <div className="mt-8 text-center">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Game Statistics Coming Soon!
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Start tracking your Dune Imperium games and analyze your performance.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

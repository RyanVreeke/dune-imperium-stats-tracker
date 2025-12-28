'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { User } from '@supabase/supabase-js'
import { Loader2 } from 'lucide-react'

interface UsernamePromptProps {
  user: User
  onComplete: () => void
}

export function UsernamePrompt({ onComplete }: UsernamePromptProps) {
  const [username, setUsername] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasExistingUsername, setHasExistingUsername] = useState(false)
  const onCompleteRef = useRef(onComplete)

  // Update ref when onComplete changes
  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    // Check if user already has a username
    const checkExistingUsername = async () => {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('username')
            .eq('id', user.id)
            .single()

          if (profile?.username) {
            setHasExistingUsername(true)
            // Use setTimeout to avoid calling onComplete in render cycle
            setTimeout(() => onCompleteRef.current(), 0)
            return
          }
        }
      } catch (error) {
        console.error('Error checking existing username:', error)
      } finally {
        setIsLoading(false)
      }
    }

    checkExistingUsername()
  }, []) // No dependencies to avoid infinite loop

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim()) {
      setError('Username is required')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) throw userError || new Error('No user found')

      // Update the user's profile with display name
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          username: username.trim()
        })

      if (error) throw error

      onComplete()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred')
      setIsLoading(false) // Only set loading false on error, success will complete
    }
  }

  // Show loading while checking existing username
  if (isLoading && !hasExistingUsername) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Setting up your profile</CardTitle>
            <CardDescription>
              Please wait while we check your profile information
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <div className="text-sm text-muted-foreground text-center">
                <p>Checking your profile...</p>
                <p className="mt-1 text-xs opacity-75">This will only take a moment</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Don't render if user already has username
  if (hasExistingUsername) {
    return null
  }

  const handleSkip = () => {
    onComplete()
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl font-bold">Welcome to Dune Imperium Stats!</CardTitle>
          <CardDescription className="text-base">
            Choose your username to personalize your experience and appear on leaderboards.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose your username"
                maxLength={50}
                className="h-11"
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                This will be your display name on leaderboards and game statistics.
              </p>
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
                <div className="text-destructive text-sm font-medium">
                  {error}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={isLoading || !username.trim()}
                className="flex-1 h-11"
                size="default"
              >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Setting username...
                    </>
                  ) : (
                    'Set Username'
                  )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleSkip}
                disabled={isLoading}
                className="h-11"
                size="default"
              >
                Skip for now
              </Button>
            </div>
          </form>

          <div className="border-t pt-4">
            <div className="text-xs text-muted-foreground text-center space-y-1">
              <p>You can always update your username later in your profile settings.</p>
              <p className="opacity-75">Your username must be unique and between 1-50 characters.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
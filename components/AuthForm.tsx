'use client'

import { useState } from 'react'
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'

export default function AuthForm() {
  const [showUsernameSignup, setShowUsernameSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const { signUp } = useAuth()
  const supabase = createClient()

  const handleUsernameSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      if (!username.trim()) {
        setError('Username is required')
        setLoading(false)
        return
      }

      const { error } = await signUp(email, password, username.trim())
      if (error) {
        setError(error.message)
      } else {
        setSuccess('Account created! Please check your email to confirm.')
        setShowUsernameSignup(false)
      }
    } catch {
      setError('An unexpected error occurred')
    }

    setLoading(false)
  }

  // Custom signup form with username
  if (showUsernameSignup) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Create Account with Username</CardTitle>
          <CardDescription>
            Set up your Dune Imperium profile with a custom username.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUsernameSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose your username"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                minLength={6}
                required
              />
            </div>

            {error && (
              <div className="text-destructive text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="text-green-600 text-sm">
                {success}
              </div>
            )}

            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowUsernameSignup(false)}
                disabled={loading}
              >
                Back
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    )
  }

  // Main Supabase Auth UI
  return (
    <div className="max-w-md mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Welcome to Dune Imperium Stats</CardTitle>
          <CardDescription>
            Sign in to track your games or create an account to get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Auth
            supabaseClient={supabase}
            appearance={{
              theme: ThemeSupa,
              variables: {
                default: {
                  colors: {
                    brand: '#d97706',
                    brandAccent: '#92400e',
                    brandButtonText: 'white',
                  },
                  borderWidths: {
                    buttonBorderWidth: '1px',
                    inputBorderWidth: '1px',
                  },
                  radii: {
                    borderRadiusButton: '8px',
                    buttonBorderRadius: '8px',
                    inputBorderRadius: '8px',
                  },
                },
              },
              className: {
                container: 'auth-container',
                button: 'auth-button',
                input: 'auth-input',
              }
            }}
            localization={{
              variables: {
                sign_up: {
                  email_label: 'Email',
                  password_label: 'Password',
                  button_label: 'Sign Up',
                  link_text: "Don't have an account? Sign up"
                },
                sign_in: {
                  email_label: 'Email',
                  password_label: 'Password',
                  button_label: 'Sign In',
                  link_text: 'Already have an account? Sign in'
                }
              }
            }}
            providers={[]}
            redirectTo={typeof window !== 'undefined' ? window.location.origin : undefined}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-3">
              Want a custom username for leaderboards?
            </p>
            <Button
              variant="outline"
              onClick={() => setShowUsernameSignup(true)}
              className="w-full"
            >
              Sign Up with Username
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
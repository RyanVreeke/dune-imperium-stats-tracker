'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { getProfileByUserId } from '@/lib/profileService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LogOut, Loader2 } from 'lucide-react'

interface Profile {
  username: string
  created_at: string
  id: string
}

export default function UserProfile() {
  const { user, signOut, loading: authLoading } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getProfile = async () => {
      if (user) {
        const profileData = await getProfileByUserId(user.id)
        setProfile(profileData)
      }
      setLoading(false)
    }

    if (!authLoading) {
      getProfile()
    }
  }, [user, authLoading])

  const handleSignOut = async () => {
    await signOut()
  }

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Welcome back!</CardTitle>
        <CardDescription>
          Your Dune Imperium stats are ready to track.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {profile?.username && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Username</p>
            <p className="text-base font-medium">{profile.username}</p>
          </div>
        )}

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Email</p>
          <p className="text-base">{user.email}</p>
        </div>

        <Button
          onClick={handleSignOut}
          variant="outline"
          className="w-full"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </CardContent>
    </Card>
  )
}
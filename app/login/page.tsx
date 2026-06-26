'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError(error.message)
        return
      }
      // Check if user has projects
      const { count } = await supabase
        .from('projects')
        .select('*', { count: 'exact', head: true })
      router.push(count === 0 ? '/onboarding' : '/')
      router.refresh()
    })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <h1
            className="font-heading text-4xl font-bold text-marquee-oxblood"
            style={{ textDecoration: 'underline', textDecorationColor: 'oklch(0.73 0.11 78)', textUnderlineOffset: '6px' }}
          >
            Marquee
          </h1>
          <p className="text-xs tracking-[0.2em] uppercase text-marquee-gold mt-1">Stories, Staged.</p>
          <p className="text-sm text-muted-foreground mt-4">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            type="submit"
            disabled={isPending}
            className="w-full bg-marquee-crimson hover:bg-marquee-oxblood text-marquee-cream"
          >
            {isPending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-marquee-gold hover:text-marquee-gold-bright transition-colors">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}

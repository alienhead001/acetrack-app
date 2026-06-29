'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface NavProps {
  fullName: string
  email: string
}

export default function Nav({ fullName, email }: NavProps) {
  const router = useRouter()

  const firstName = fullName?.split(' ')[0] ?? 'Player'
  const initials = fullName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? email[0].toUpperCase()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <nav className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/dashboard"
          className="text-xl font-bold text-white tracking-wide"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          🏸 ACETRACK
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-text-secondary hidden sm:block">
            {firstName}
          </span>
          <div className="w-8 h-8 rounded-full bg-accent text-black text-xs font-bold flex items-center justify-center">
            {initials}
          </div>
          <button
            onClick={handleSignOut}
            className="text-sm text-text-secondary hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  )
}

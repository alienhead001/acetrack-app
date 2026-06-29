import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Nav from '@/components/layout/Nav'
import AnalysisCard from '@/components/ui/AnalysisCard'
import Button from '@/components/ui/Button'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .single()

  const { data: analyses, error: analysesError } = await supabase
    .from('analyses')
    .select('id, created_at, overall_rating, skill_level, scores')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const firstName = profile?.full_name?.split(' ')[0] ?? 'Player'

  return (
    <div className="min-h-screen bg-background">
      <Nav fullName={profile?.full_name ?? ''} email={profile?.email ?? user.email ?? ''} />

      <main className="max-w-5xl mx-auto px-4 py-10 flex flex-col gap-10">
        {/* Hero */}
        <section className="bg-card border border-border rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-text-secondary text-sm mb-1">Welcome back</p>
            <h1
              className="text-4xl text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {firstName.toUpperCase()}
            </h1>
            <p className="text-text-secondary text-sm mt-2">
              {analyses?.length ?? 0} {analyses?.length === 1 ? 'analysis' : 'analyses'} completed
            </p>
          </div>
          <Link href="/analyse">
            <Button size="lg">Analyse your game</Button>
          </Link>
        </section>

        {/* Analyses */}
        <section>
          <h2
            className="text-xl text-white mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            YOUR ANALYSES
          </h2>

          {analysesError && (
            <p className="text-sm text-red-400">Failed to load analyses.</p>
          )}

          {!analysesError && (!analyses || analyses.length === 0) ? (
            <div className="border border-dashed border-border rounded-2xl p-12 flex flex-col items-center gap-4 text-center">
              <div className="text-5xl">🏸</div>
              <h3 className="text-lg font-semibold text-white">No analyses yet</h3>
              <p className="text-sm text-text-secondary max-w-xs">
                Upload your first video to get AI-powered performance feedback.
              </p>
              <Link href="/analyse">
                <Button>Upload your first video</Button>
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {analyses?.map((a) => (
                <AnalysisCard
                  key={a.id}
                  id={a.id}
                  createdAt={a.created_at}
                  overallRating={a.overall_rating}
                  skillLevel={a.skill_level}
                  scores={a.scores}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

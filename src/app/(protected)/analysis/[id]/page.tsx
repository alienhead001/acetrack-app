import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Nav from '@/components/layout/Nav'
import RatingGauge from '@/components/ui/RatingGauge'
import SkillBar from '@/components/ui/SkillBar'
import DrillCard from '@/components/ui/DrillCard'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AnalysisPage({ params }: PageProps) {
  const { id } = await params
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

  const { data: analysis } = await supabase
    .from('analyses')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!analysis) notFound()

  const scores = analysis.scores as {
    smash: number
    footwork: number
    netPlay: number
    serve: number
    defense: number
  }

  const drills = analysis.drills as Array<{
    name: string
    duration: string
    difficulty: 'Easy' | 'Medium' | 'Hard'
    description: string
    frequency: string
  }>

  const skillBars = [
    { label: 'Smash', score: scores.smash },
    { label: 'Footwork', score: scores.footwork },
    { label: 'Net Play', score: scores.netPlay },
    { label: 'Serve', score: scores.serve },
    { label: 'Defense', score: scores.defense },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Nav
        fullName={profile?.full_name ?? ''}
        email={profile?.email ?? user.email ?? ''}
      />

      <main className="max-w-4xl mx-auto px-4 py-10 flex flex-col gap-10">
        {/* Back */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-sm text-text-secondary hover:text-white transition-colors w-fit"
        >
          ← Back to dashboard
        </Link>

        {/* Rating */}
        <section className="bg-card border border-border rounded-2xl p-8 flex flex-col items-center gap-6">
          <RatingGauge score={analysis.overall_rating} />
          <div className="text-center max-w-lg">
            <p className="text-base text-text-secondary leading-relaxed">
              {analysis.performance_summary}
            </p>
          </div>
          <div className="flex gap-3 flex-wrap justify-center">
            <span className="bg-surface border border-border text-text-secondary text-xs px-3 py-1 rounded-full capitalize">
              {analysis.skill_level}
            </span>
            <span className="bg-surface border border-border text-text-secondary text-xs px-3 py-1 rounded-full">
              {analysis.dominant_hand}-handed
            </span>
            {analysis.focus_area && (
              <span className="bg-surface border border-border text-text-secondary text-xs px-3 py-1 rounded-full">
                Focus: {analysis.focus_area}
              </span>
            )}
          </div>
        </section>

        {/* Skill Bars */}
        <section className="bg-card border border-border rounded-2xl p-8">
          <h2
            className="text-xl text-white mb-6"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            SKILL BREAKDOWN
          </h2>
          <div className="flex flex-col gap-5">
            {skillBars.map(({ label, score }, i) => (
              <SkillBar key={label} label={label} score={score} delay={i * 150} />
            ))}
          </div>
        </section>

        {/* Strengths & Areas to Improve */}
        <section className="grid sm:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
            <h2
              className="text-lg text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              STRENGTHS
            </h2>
            <ul className="flex flex-col gap-3">
              {(analysis.strengths as string[]).map((s, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-text-secondary">
                  <span className="text-green-400 mt-0.5 shrink-0">✓</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
            <h2
              className="text-lg text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              AREAS TO IMPROVE
            </h2>
            <ul className="flex flex-col gap-3">
              {(analysis.areas_to_improve as string[]).map((a, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-text-secondary">
                  <span className="text-amber-400 mt-0.5 shrink-0">⚠</span>
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Drill Plan */}
        <section>
          <h2
            className="text-xl text-white mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            YOUR DRILL PLAN
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {drills.map((drill, i) => (
              <DrillCard key={i} drill={drill} />
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="pb-4">
          <Link href="/dashboard">
            <button className="w-full border border-border text-white rounded-lg px-6 py-3 hover:bg-surface transition-colors font-medium">
              Back to dashboard
            </button>
          </Link>
        </div>
      </main>
    </div>
  )
}

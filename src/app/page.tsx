import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              'linear-gradient(#BAFF29 1px, transparent 1px), linear-gradient(90deg, #BAFF29 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-6 max-w-3xl mx-auto">
          <span className="bg-accent/10 border border-accent/30 text-accent text-xs font-semibold px-4 py-1.5 rounded-full tracking-widest uppercase">
            Badminton
          </span>
          <h1
            className="text-7xl sm:text-8xl md:text-9xl text-white leading-none tracking-tight"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            ACETRACK
          </h1>
          <p
            className="text-2xl sm:text-3xl text-accent font-semibold"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Your AI Badminton Coach
          </p>
          <p className="text-base sm:text-lg text-text-secondary max-w-md leading-relaxed">
            Upload your game footage. Get your performance rating. Train smarter.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <Link
              href="/signup"
              className="bg-accent text-black font-semibold rounded-lg px-8 py-3.5 text-base hover:bg-accent/90 transition-colors"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="border border-border text-white rounded-lg px-8 py-3.5 text-base hover:bg-surface transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto w-full px-4 pb-20">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
            <div className="text-3xl">🤖</div>
            <h3
              className="text-lg font-semibold text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              AI ANALYSIS
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Upload any match or training video and get instant professional-grade feedback.
            </p>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
            <div className="text-3xl">📊</div>
            <h3
              className="text-lg font-semibold text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              PERFORMANCE RATING
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Get scored on 5 key skill areas: smash, footwork, net play, serve, and defense.
            </p>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
            <div className="text-3xl">🎯</div>
            <h3
              className="text-lg font-semibold text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              DRILL PLANS
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Personalised drills to fix your weaknesses and elevate your game fast.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6 text-center">
        <p className="text-xs text-text-secondary">AceTrack Beta · Invite only</p>
      </footer>
    </main>
  )
}

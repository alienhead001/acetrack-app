interface AuthCardProps {
  children: React.ReactNode
}

export default function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <span className="text-3xl mb-2">🏸</span>
          <h1
            className="text-3xl text-white tracking-wide"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            ACETRACK
          </h1>
          <span className="text-xs text-text-secondary mt-1">Badminton Performance Analysis</span>
        </div>
        {children}
      </div>
    </div>
  )
}

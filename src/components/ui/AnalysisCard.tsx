import Link from 'next/link'

interface AnalysisCardProps {
  id: string
  createdAt: string
  overallRating: number
  skillLevel: string
  scores: {
    smash: number
    footwork: number
    netPlay: number
    serve: number
    defense: number
  }
}

export default function AnalysisCard({ id, createdAt, overallRating, skillLevel, scores }: AnalysisCardProps) {
  const date = new Date(createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const scoreValues = Object.values(scores)

  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">{date}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-secondary capitalize">{skillLevel}</span>
          <span className="bg-accent text-black text-sm font-bold px-3 py-1 rounded-full">
            {overallRating.toFixed(1)}
          </span>
        </div>
      </div>
      <div className="flex gap-1.5">
        {scoreValues.map((score, i) => (
          <div
            key={i}
            className="flex-1 h-1.5 rounded-full overflow-hidden bg-surface"
          >
            <div
              className="h-full bg-accent rounded-full"
              style={{ width: `${(score / 10) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <Link
        href={`/analysis/${id}`}
        className="text-sm font-medium text-accent hover:underline self-end"
      >
        View results →
      </Link>
    </div>
  )
}

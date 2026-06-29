interface Drill {
  name: string
  duration: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  description: string
  frequency: string
}

interface DrillCardProps {
  drill: Drill
}

const difficultyColors: Record<string, string> = {
  Easy: 'bg-green-500/20 text-green-400',
  Medium: 'bg-amber-500/20 text-amber-400',
  Hard: 'bg-red-500/20 text-red-400',
}

export default function DrillCard({ drill }: DrillCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold text-white text-base leading-snug">{drill.name}</h4>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-xs bg-surface text-text-secondary px-2 py-0.5 rounded-full border border-border">
            {drill.duration}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColors[drill.difficulty] ?? difficultyColors.Medium}`}>
            {drill.difficulty}
          </span>
        </div>
      </div>
      <p className="text-sm text-text-secondary leading-relaxed">{drill.description}</p>
      <p className="text-xs text-accent font-medium">{drill.frequency}</p>
    </div>
  )
}

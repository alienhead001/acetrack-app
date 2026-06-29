'use client'

import { useEffect, useRef, useState } from 'react'

interface SkillBarProps {
  label: string
  score: number
  delay?: number
}

export default function SkillBar({ label, score, delay = 0 }: SkillBarProps) {
  const [animated, setAnimated] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), delay)
    return () => clearTimeout(timer)
  }, [delay])

  const pct = Math.round((score / 10) * 100)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-text-secondary">{label}</span>
        <span className="text-sm font-semibold text-accent">{score}/10</span>
      </div>
      <div className="h-2 bg-surface rounded-full overflow-hidden">
        <div
          ref={ref}
          className="h-full bg-accent rounded-full transition-all duration-1000 ease-out"
          style={{ width: animated ? `${pct}%` : '0%' }}
        />
      </div>
    </div>
  )
}

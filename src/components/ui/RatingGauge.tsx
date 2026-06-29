'use client'

import { useEffect, useState } from 'react'

interface RatingGaugeProps {
  score: number
}

export default function RatingGauge({ score }: RatingGaugeProps) {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 200)
    return () => clearTimeout(timer)
  }, [])

  const radius = 80
  const circumference = 2 * Math.PI * radius
  const halfCirc = circumference / 2
  const progress = animated ? (score / 10) * halfCirc : 0

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-48 h-28 overflow-hidden">
        <svg
          viewBox="0 0 200 110"
          className="w-full h-full"
          style={{ transform: 'scaleX(1)' }}
        >
          {/* Background arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#2A2A2A"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Foreground arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#BAFF29"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${halfCirc} ${halfCirc}`}
            strokeDashoffset={halfCirc - progress}
            className="transition-all duration-1200 ease-out"
            style={{ transitionDuration: '1.2s' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <span className="text-5xl font-bold text-white" style={{ fontFamily: 'var(--font-heading)' }}>
            {score.toFixed(1)}
          </span>
          <span className="text-xs text-text-secondary">out of 10</span>
        </div>
      </div>
    </div>
  )
}

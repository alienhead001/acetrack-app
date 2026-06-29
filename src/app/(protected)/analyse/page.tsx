'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const
const HANDS = ['Left', 'Right'] as const
const FOCUS_AREAS = ['Smash', 'Footwork', 'Net Play', 'Serve', 'Defense', 'Overall'] as const

const LOADING_STEPS = [
  'Extracting video frames...',
  'Analysing movement and footwork...',
  'Evaluating shot mechanics...',
  'Generating personalised drills...',
]

type Step = 'upload' | 'loading' | 'generating'

export default function AnalysePage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)
  const [skillLevel, setSkillLevel] = useState<string>('')
  const [dominantHand, setDominantHand] = useState<string>('')
  const [focusAreas, setFocusAreas] = useState<string[]>([])
  const [uploadProgress, setUploadProgress] = useState(0)
  const [fileError, setFileError] = useState('')
  const [step, setStep] = useState<Step>('upload')
  const [loadingStep, setLoadingStep] = useState(0)
  const [apiError, setApiError] = useState('')

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const dropped = e.dataTransfer.files[0]
    handleFile(dropped)
  }, [])

  function handleFile(f: File) {
    setFileError('')
    const allowed = ['video/mp4', 'video/quicktime', 'video/x-msvideo']
    if (!allowed.includes(f.type)) {
      setFileError('Only .mp4, .mov, or .avi files are accepted.')
      return
    }
    if (f.size > 500 * 1024 * 1024) {
      setFileError('File must be under 500 MB.')
      return
    }
    setFile(f)
    setVideoPreview(URL.createObjectURL(f))
  }

  function toggleFocus(area: string) {
    setFocusAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    )
  }

  const isReady = file && skillLevel && dominantHand && focusAreas.length > 0

  async function handleAnalyse() {
    if (!isReady) return
    setStep('loading')
    setApiError('')

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const analysisId = crypto.randomUUID()
      const ext = file.name.split('.').pop()
      const storagePath = `${user.id}/${analysisId}.${ext}`

      // Animate loading steps while uploading
      const stepInterval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev < LOADING_STEPS.length - 1) return prev + 1
          clearInterval(stepInterval)
          return prev
        })
      }, 2000)

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('videos')
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
        })

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`)

      const { data: signedUrlData } = await supabase.storage
        .from('videos')
        .createSignedUrl(storagePath, 60 * 60)

      const videoUrl = signedUrlData?.signedUrl ?? storagePath

      // Wait for all loading steps to finish
      await new Promise((resolve) => setTimeout(resolve, 8500))
      clearInterval(stepInterval)

      setStep('generating')

      const response = await fetch('/api/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillLevel,
          dominantHand,
          focusAreas,
          videoUrl,
          userId: user.id,
          analysisId,
        }),
      })

      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.error ?? 'Analysis failed')
      }

      const { id } = await response.json()
      router.push(`/analysis/${id}`)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      setApiError(message)
      setStep('upload')
      setLoadingStep(0)
    }
  }

  if (step === 'loading' || step === 'generating') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full flex flex-col items-center gap-8 text-center">
          <div className="text-5xl">🏸</div>
          <h2
            className="text-3xl text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            ANALYSING YOUR GAME
          </h2>

          {step === 'loading' && (
            <div className="w-full flex flex-col gap-3">
              {LOADING_STEPS.map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 transition-all duration-500 ${
                      i <= loadingStep ? 'bg-accent text-black' : 'bg-surface border border-border text-text-secondary'
                    }`}
                  >
                    {i < loadingStep ? '✓' : i === loadingStep ? '…' : ''}
                  </div>
                  <span
                    className={`text-sm text-left transition-colors duration-500 ${
                      i <= loadingStep ? 'text-white' : 'text-text-secondary'
                    }`}
                  >
                    {s}
                  </span>
                </div>
              ))}
            </div>
          )}

          {step === 'generating' && (
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              <p className="text-text-secondary text-sm">Generating your report…</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1
            className="text-4xl text-white mb-1"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            ANALYSE YOUR GAME
          </h1>
          <p className="text-text-secondary text-sm">Upload a video and complete your profile to get started.</p>
        </div>

        {apiError && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center justify-between gap-4">
            <p className="text-sm text-red-400">{apiError}</p>
            <button
              onClick={() => setApiError('')}
              className="text-xs text-red-400 hover:text-red-300 underline shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upload zone */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-medium text-text-secondary uppercase tracking-widest">
              Video Upload
            </h2>
            <div
              onDrop={handleFileDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-4 cursor-pointer transition-colors min-h-[280px] ${
                file ? 'border-accent/50 bg-accent/5' : 'border-border hover:border-border/80 hover:bg-surface/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".mp4,.mov,.avi,video/mp4,video/quicktime,video/x-msvideo"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              {videoPreview ? (
                <div className="w-full flex flex-col items-center gap-3">
                  <video
                    src={videoPreview}
                    className="w-full max-h-40 rounded-lg object-cover"
                    muted
                    playsInline
                  />
                  <p className="text-sm text-white font-medium">{file?.name}</p>
                  <p className="text-xs text-text-secondary">
                    {file ? (file.size / (1024 * 1024)).toFixed(1) : 0} MB · Click to change
                  </p>
                </div>
              ) : (
                <>
                  <div className="text-4xl">📹</div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-white">Drag & drop your video</p>
                    <p className="text-xs text-text-secondary mt-1">or click to browse</p>
                  </div>
                  <p className="text-xs text-text-secondary">MP4 · MOV · AVI · Max 500 MB</p>
                </>
              )}
            </div>
            {fileError && <p className="text-xs text-red-400">{fileError}</p>}
          </div>

          {/* Self-assessment form */}
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-sm font-medium text-text-secondary uppercase tracking-widest mb-3">
                Skill Level
              </h2>
              <div className="flex gap-2 flex-wrap">
                {SKILL_LEVELS.map((level) => (
                  <button
                    key={level}
                    onClick={() => setSkillLevel(level)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      skillLevel === level
                        ? 'bg-accent text-black border-accent'
                        : 'border-border text-text-secondary hover:border-accent/50 hover:text-white'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-medium text-text-secondary uppercase tracking-widest mb-3">
                Dominant Hand
              </h2>
              <div className="flex gap-2">
                {HANDS.map((hand) => (
                  <button
                    key={hand}
                    onClick={() => setDominantHand(hand)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      dominantHand === hand
                        ? 'bg-accent text-black border-accent'
                        : 'border-border text-text-secondary hover:border-accent/50 hover:text-white'
                    }`}
                  >
                    {hand}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-medium text-text-secondary uppercase tracking-widest mb-3">
                Focus Areas
              </h2>
              <div className="flex gap-2 flex-wrap">
                {FOCUS_AREAS.map((area) => (
                  <button
                    key={area}
                    onClick={() => toggleFocus(area)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      focusAreas.includes(area)
                        ? 'bg-accent text-black border-accent'
                        : 'border-border text-text-secondary hover:border-accent/50 hover:text-white'
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>

            <Button
              onClick={handleAnalyse}
              disabled={!isReady}
              size="lg"
              className="mt-auto w-full"
            >
              Analyse My Game
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

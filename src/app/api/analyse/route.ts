import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

interface DrillResult {
  name: string
  duration: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  description: string
  frequency: string
}

interface AnalysisResult {
  overallRating: number
  performanceSummary: string
  scores: {
    smash: number
    footwork: number
    netPlay: number
    serve: number
    defense: number
  }
  strengths: string[]
  areasToImprove: string[]
  drills: DrillResult[]
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { skillLevel, dominantHand, focusAreas, videoUrl, userId, analysisId } = body as {
      skillLevel: string
      dominantHand: string
      focusAreas: string[]
      videoUrl: string
      userId: string
      analysisId: string
    }

    if (!skillLevel || !dominantHand || !focusAreas?.length || !userId || !analysisId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const focusAreasStr = focusAreas.join(', ')

    const prompt = `You are an expert badminton coach and performance analyst. A player has submitted a video of their badminton session for analysis.

Player profile:
- Skill level: ${skillLevel}
- Dominant hand: ${dominantHand}
- Focus areas: ${focusAreasStr}

Based on this player profile, provide a realistic and constructive performance analysis.

Return ONLY a valid JSON object with no markdown, no backticks, no explanation. Use this exact structure:
{
  "overallRating": <number between 1.0 and 10.0, one decimal>,
  "performanceSummary": "<2-3 sentences summarising overall performance>",
  "scores": {
    "smash": <integer 1-10>,
    "footwork": <integer 1-10>,
    "netPlay": <integer 1-10>,
    "serve": <integer 1-10>,
    "defense": <integer 1-10>
  },
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "areasToImprove": ["<area 1>", "<area 2>", "<area 3>"],
  "drills": [
    {
      "name": "<drill name>",
      "duration": "<e.g. 15 mins>",
      "difficulty": "<Easy | Medium | Hard>",
      "description": "<2 sentences>",
      "frequency": "<e.g. 3x per week>"
    }
  ]
}

Generate 4 drills. Make the feedback specific to a ${skillLevel} ${dominantHand}-handed player focusing on ${focusAreasStr}.`

    const openRouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL ?? 'https://acetrack.app',
        'X-Title': 'AceTrack',
      },
      body: JSON.stringify({
        model: 'anthropic/claude-sonnet-4-5',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 1500,
      }),
    })

    if (!openRouterResponse.ok) {
      const errBody = await openRouterResponse.text()
      console.error('OpenRouter error:', errBody)
      return NextResponse.json({ error: 'AI service unavailable' }, { status: 502 })
    }

    const openRouterData = await openRouterResponse.json()
    const rawContent = openRouterData.choices?.[0]?.message?.content ?? ''

    let result: AnalysisResult
    try {
      const cleaned = rawContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      result = JSON.parse(cleaned)
    } catch {
      console.error('Failed to parse AI response:', rawContent)
      return NextResponse.json({ error: 'Failed to parse analysis result' }, { status: 500 })
    }

    // Save to Supabase using service role key
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const { error: insertError } = await supabaseAdmin.from('analyses').insert({
      id: analysisId,
      user_id: userId,
      video_url: videoUrl,
      overall_rating: result.overallRating,
      performance_summary: result.performanceSummary,
      scores: result.scores,
      strengths: result.strengths,
      areas_to_improve: result.areasToImprove,
      drills: result.drills,
      skill_level: skillLevel,
      dominant_hand: dominantHand,
      focus_area: focusAreasStr,
    })

    if (insertError) {
      console.error('DB insert error:', insertError)
      return NextResponse.json({ error: 'Failed to save analysis' }, { status: 500 })
    }

    // Increment analyses_count on profile (best-effort)
    try {
      await supabaseAdmin.rpc('increment_analyses_count', { uid: userId })
    } catch {
      // Non-critical — ignore if RPC doesn't exist yet
    }

    return NextResponse.json({ id: analysisId })
  } catch (err) {
    console.error('Analyse route error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

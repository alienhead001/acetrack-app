import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const env = readFileSync(join(__dirname, '..', '.env.local'), 'utf8')
const vars = Object.fromEntries(
  env.split('\n')
    .filter(l => l.includes('='))
    .map(l => [l.split('=')[0].trim(), l.split('=').slice(1).join('=').trim()])
)

const supabase = createClient(vars.NEXT_PUBLIC_SUPABASE_URL, vars.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

console.log('Setting up Supabase storage bucket...')

const { data: existing } = await supabase.storage.getBucket('videos')

if (existing) {
  console.log('✓ Storage bucket "videos" already exists')
} else {
  const { error } = await supabase.storage.createBucket('videos', {
    public: false,
    allowedMimeTypes: ['video/mp4', 'video/quicktime', 'video/x-msvideo'],
  })
  if (error) {
    console.error('✗ Failed to create bucket:', error.message)
    process.exit(1)
  }
  console.log('✓ Storage bucket "videos" created (private, 500MB limit)')
}

console.log('\nDone! Storage is ready.')

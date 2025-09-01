// src/lib/ai.ts
import OpenAI from 'openai'
import { JournalEntry } from './schema'
import { MOOD_EMOJIS, MOOD_LABELS } from './constants'

export interface AIReflectionContext {
  currentEntry: JournalEntry
  recentEntries: JournalEntry[]
  moodTrend?: string
}

// Create OpenAI client only on server side
function getOpenAIClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })
}

export async function generateReflection(context: AIReflectionContext): Promise<string> {
  const { currentEntry, recentEntries, moodTrend } = context
  
  const recentEntriesText = recentEntries
    .slice(0, 3)
    .map(entry => `Entry: "${entry.content.slice(0, 200)}..."`)
    .join('\n')

  const prompt = `You are a supportive AI coach/therapist. Analyze this journal entry along with context:

CURRENT ENTRY: "${currentEntry.content}"

RECENT ENTRIES: 
${recentEntriesText}

MOOD PATTERN: ${moodTrend || 'No pattern available'}

Provide a thoughtful, supportive 2-3 sentence reflection that:
- Acknowledges their feelings
- Offers gentle insight or perspective  
- Asks one meaningful follow-up question OR suggests next step
- Maintains a warm, non-judgmental tone
- Avoids clinical language or diagnosis

Keep response under 100 words. Be encouraging and insightful.`

  try {
    const startTime = Date.now()
    const openai = getOpenAIClient()
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a supportive AI reflection companion. Provide warm, insightful, non-clinical reflections on journal entries.'
        },
        {
          role: 'user', 
          content: prompt
        }
      ],
      max_tokens: 150,
      temperature: 0.7,
    })

    const processingTime = Date.now() - startTime
    const reflection = completion.choices[0]?.message?.content

    if (!reflection) {
      throw new Error('No reflection generated')
    }

    return reflection.trim()
    
  } catch (error) {
    console.error('AI reflection error:', error)
    
    // Fallback response
    return "I notice you've been reflecting on some important thoughts. Sometimes the most valuable insights come from sitting with our experiences. What feels most significant to you about what you've written today?"
  }
}

// New streaming function for real-time AI responses
export async function generateReflectionStream(context: AIReflectionContext) {
  const { currentEntry, recentEntries } = context
  
  const recentEntriesText = recentEntries
    .slice(0, 3)
    .map(entry => `Entry: "${entry.content.slice(0, 200)}..."`)
    .join('\n')

  const moodTrend = getMoodTrend([currentEntry, ...recentEntries])

  const prompt = `You are a supportive AI coach/therapist. Analyze this journal entry along with context:

CURRENT ENTRY: "${currentEntry.content}"

RECENT ENTRIES: 
${recentEntriesText}

MOOD PATTERN: ${moodTrend}

Provide a thoughtful, supportive 2-3 sentence reflection that:
- Acknowledges their feelings
- Offers gentle insight or perspective  
- Asks one meaningful follow-up question OR suggests next step
- Maintains a warm, non-judgmental tone
- Avoids clinical language or diagnosis

Keep response under 100 words. Be encouraging and insightful.`

  const openai = getOpenAIClient()
  
  return await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are a supportive AI reflection companion. Provide warm, insightful, non-clinical reflections on journal entries.'
      },
      {
        role: 'user', 
        content: prompt
      }
    ],
    max_tokens: 150,
    temperature: 0.7,
    stream: true,
  })
}

export function getMoodTrend(entries: JournalEntry[]): string {
  if (entries.length === 0) return 'No mood data available'
  
  const moodEntries = entries.filter(e => e.mood).slice(0, 7) // Last 7 entries with mood
  
  if (moodEntries.length === 0) return 'No mood data available'
  
  const avgMood = moodEntries.reduce((sum, entry) => sum + (entry.mood || 0), 0) / moodEntries.length
  
  if (avgMood >= 4) return 'Generally positive mood trend'
  if (avgMood >= 3) return 'Balanced mood trend'
  if (avgMood >= 2) return 'Mixed mood trend'
  return 'Lower mood trend - taking care of yourself is important'
}

// Constants moved to @/lib/constants to avoid OpenAI bundling issues in server components
export { MOOD_EMOJIS, MOOD_LABELS } from './constants'
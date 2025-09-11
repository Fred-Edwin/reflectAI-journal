// src/lib/actions.ts
'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { db } from './db'
import { journalEntries, aiReflections, aiUsageLimits, userPreferences, therapySessions, therapyMessages } from './schema'
import { journalEntrySchema } from './validations'
// AI functions moved to streaming API endpoint
import { desc, eq, and, sql, inArray } from 'drizzle-orm'

export async function createJournalEntry(formData: FormData) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  // Extract and validate form data
  const rawData = {
    title: formData.get('title') as string,
    content: formData.get('content') as string,
    mood: formData.get('mood') ? parseInt(formData.get('mood') as string) : undefined,
  }

  const validatedData = journalEntrySchema.parse(rawData)
  
  try {
    // Create journal entry
    const [entry] = await db.insert(journalEntries).values({
      userId,
      title: validatedData.title || null,
      content: validatedData.content,
      mood: validatedData.mood || null,
      characterCount: validatedData.content.length,
    }).returning()

    revalidatePath('/dashboard')
    revalidatePath(`/journal/${entry.id}`)
    return { success: true, entryId: entry.id }
    
  } catch (error) {
    console.error('Failed to create journal entry:', error)
    throw new Error('Failed to save journal entry')
  }
}

export async function updateJournalEntry(formData: FormData) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  const entryId = formData.get('entryId') as string
  if (!entryId) {
    throw new Error('Entry ID is required')
  }

  // Extract and validate form data
  const rawData = {
    title: formData.get('title') as string,
    content: formData.get('content') as string,
    mood: formData.get('mood') ? parseInt(formData.get('mood') as string) : undefined,
  }

  const validatedData = journalEntrySchema.parse(rawData)
  
  try {
    // Update journal entry
    const [entry] = await db.update(journalEntries)
      .set({
        title: validatedData.title || null,
        content: validatedData.content,
        mood: validatedData.mood || null,
        characterCount: validatedData.content.length,
        updatedAt: new Date(),
      })
      .where(and(
        eq(journalEntries.id, entryId),
        eq(journalEntries.userId, userId)
      ))
      .returning()

    if (!entry) {
      throw new Error('Entry not found or unauthorized')
    }

    revalidatePath('/dashboard')
    revalidatePath(`/journal/${entryId}`)
    return { success: true, entryId: entry.id }
    
  } catch (error) {
    console.error('Failed to update journal entry:', error)
    throw new Error('Failed to update journal entry')
  }
}

export async function deleteJournalEntry(entryId: string) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  if (!entryId) {
    throw new Error('Entry ID is required')
  }

  try {
    // Delete journal entry (cascading delete will handle AI reflections)
    const [deletedEntry] = await db.delete(journalEntries)
      .where(and(
        eq(journalEntries.id, entryId),
        eq(journalEntries.userId, userId)
      ))
      .returning()

    if (!deletedEntry) {
      throw new Error('Entry not found or unauthorized')
    }

    revalidatePath('/dashboard')
    
  } catch (error) {
    // Check if it's a redirect error (which is expected) or a real error
    if (error && typeof error === 'object' && 'digest' in error && 
        typeof error.digest === 'string' && error.digest.startsWith('NEXT_REDIRECT')) {
      // Re-throw redirect errors as they are expected behavior
      throw error
    }
    
    console.error('Failed to delete journal entry:', error)
    throw new Error('Failed to delete journal entry')
  }
  
  // Redirect after successful deletion (outside try/catch to avoid catching the redirect)
  redirect('/dashboard')
}

// generateAIReflection function removed - replaced with streaming API endpoint

export async function getJournalEntries(page = 1, limit = 20) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  const offset = (page - 1) * limit

  try {
    const entries = await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt))
      .limit(limit)
      .offset(offset)

    // Get AI reflections status for these entries (only whether they exist)
    const entryIds = entries.map(e => e.id)
    const reflections = entryIds.length > 0 ? await db
      .select({ entryId: aiReflections.entryId })
      .from(aiReflections)
      .where(inArray(aiReflections.entryId, entryIds))
    : []

    // Combine entries with reflection status
    const entriesWithReflectionStatus = entries.map(entry => ({
      ...entry,
      aiReflection: reflections.some(r => r.entryId === entry.id) ? 'exists' : null,
    }))

    return entriesWithReflectionStatus
    
  } catch (error) {
    console.error('Failed to fetch journal entries:', error)
    throw new Error('Failed to load journal entries')
  }
}

export async function getUserStats() {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  try {
    // Get total entries
    const [totalEntries] = await db
      .select({ count: sql<number>`count(*)` })
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))

    // Get current streak (consecutive days with entries)
    const recentEntries = await db
      .select({ 
        date: sql<string>`DATE(${journalEntries.createdAt})` 
      })
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt))
      .limit(30)

    // Calculate streak
    const uniqueDates = [...new Set(recentEntries.map(e => e.date))].sort().reverse()
    let streak = 0
    const today = new Date().toISOString().split('T')[0]
    
    if (uniqueDates[0] === today || uniqueDates[0] === new Date(Date.now() - 86400000).toISOString().split('T')[0]) {
      for (let i = 0; i < uniqueDates.length; i++) {
        const expectedDate = new Date(Date.now() - i * 86400000).toISOString().split('T')[0]
        if (uniqueDates[i] === expectedDate) {
          streak++
        } else {
          break
        }
      }
    }

    return {
      totalEntries: totalEntries.count,
      currentStreak: streak,
    }
    
  } catch (error) {
    console.error('Failed to get user stats:', error)
    return { totalEntries: 0, currentStreak: 0 }
  }
}

// Therapy Session Actions
export async function createTherapySession(sessionType: string = 'general') {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  try {
    const [session] = await db.insert(therapySessions).values({
      userId,
      sessionType,
      status: 'active',
      title: `${sessionType.charAt(0).toUpperCase() + sessionType.slice(1)} Session`,
    }).returning()

    revalidatePath('/therapy')
    return { success: true, sessionId: session.id }
    
  } catch (error) {
    console.error('Failed to create therapy session:', error)
    throw new Error('Failed to create therapy session')
  }
}

export async function addTherapyMessage(sessionId: string, role: 'user' | 'assistant', content: string) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  try {
    const [message] = await db.insert(therapyMessages).values({
      sessionId,
      userId,
      role,
      content,
    }).returning()

    return { success: true, messageId: message.id }
    
  } catch (error) {
    console.error('Failed to add therapy message:', error)
    throw new Error('Failed to save message')
  }
}

export async function endTherapySession(sessionId: string, summary?: string) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  try {
    // Calculate session duration
    const session = await db
      .select()
      .from(therapySessions)
      .where(and(
        eq(therapySessions.id, sessionId),
        eq(therapySessions.userId, userId)
      ))
      .limit(1)

    if (session.length === 0) {
      throw new Error('Session not found')
    }

    const startTime = session[0].startedAt
    const endTime = new Date()
    const duration = startTime ? Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60)) : 0

    // Update session
    await db
      .update(therapySessions)
      .set({
        status: 'completed',
        endedAt: endTime,
        duration,
        summary: summary || null,
        updatedAt: endTime,
      })
      .where(and(
        eq(therapySessions.id, sessionId),
        eq(therapySessions.userId, userId)
      ))

    revalidatePath('/therapy')
    return { success: true }
    
  } catch (error) {
    console.error('Failed to end therapy session:', error)
    throw new Error('Failed to end session')
  }
}

export async function getTherapySessions(page = 1, limit = 10) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  const offset = (page - 1) * limit

  try {
    const sessions = await db
      .select()
      .from(therapySessions)
      .where(eq(therapySessions.userId, userId))
      .orderBy(desc(therapySessions.createdAt))
      .limit(limit)
      .offset(offset)

    return sessions
    
  } catch (error) {
    console.error('Failed to fetch therapy sessions:', error)
    throw new Error('Failed to load therapy sessions')
  }
}

export async function getTherapyMessages(sessionId: string) {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  try {
    const messages = await db
      .select()
      .from(therapyMessages)
      .where(and(
        eq(therapyMessages.sessionId, sessionId),
        eq(therapyMessages.userId, userId)
      ))
      .orderBy(therapyMessages.createdAt)

    return messages
    
  } catch (error) {
    console.error('Failed to fetch therapy messages:', error)
    throw new Error('Failed to load messages')
  }
}

export async function getTherapyStats() {
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  try {
    // Get total sessions
    const [totalSessions] = await db
      .select({ count: sql<number>`count(*)` })
      .from(therapySessions)
      .where(eq(therapySessions.userId, userId))

    // Get active session
    const activeSessions = await db
      .select()
      .from(therapySessions)
      .where(and(
        eq(therapySessions.userId, userId),
        eq(therapySessions.status, 'active')
      ))
      .limit(1)

    // Get sessions this week
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    weekStart.setHours(0, 0, 0, 0)

    const [weekSessions] = await db
      .select({ count: sql<number>`count(*)` })
      .from(therapySessions)
      .where(and(
        eq(therapySessions.userId, userId),
        sql`${therapySessions.createdAt} >= ${weekStart.toISOString()}`
      ))

    return {
      totalSessions: totalSessions.count,
      activeSession: activeSessions[0] || null,
      weekSessions: weekSessions.count,
      weeklyGoal: 2, // This could be configurable per user
    }
    
  } catch (error) {
    console.error('Failed to get therapy stats:', error)
    return { 
      totalSessions: 0, 
      activeSession: null, 
      weekSessions: 0, 
      weeklyGoal: 2 
    }
  }
}
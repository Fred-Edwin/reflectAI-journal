// src/lib/actions.ts
'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { db } from './db'
import { journalEntries, aiReflections, aiUsageLimits, userPreferences } from './schema'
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
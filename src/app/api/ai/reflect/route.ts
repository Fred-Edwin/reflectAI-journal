// src/app/api/ai/reflect/route.ts
import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { journalEntries, aiReflections, aiUsageLimits } from '@/lib/schema'
import { eq, and, desc, sql } from 'drizzle-orm'
import { generateReflectionStream } from '@/lib/ai'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { entryId } = await request.json()
    if (!entryId) {
      return NextResponse.json({ error: 'Entry ID is required' }, { status: 400 })
    }

    // Check daily rate limit
    const today = new Date().toISOString().split('T')[0]
    const [usage] = await db
      .select()
      .from(aiUsageLimits)
      .where(and(
        eq(aiUsageLimits.userId, userId),
        eq(aiUsageLimits.date, today)
      ))

    if (usage && (usage.reflectionCount ?? 0) >= 10) {
      return NextResponse.json({ error: 'Daily AI reflection limit reached (10 per day)' }, { status: 429 })
    }

    // Get current entry
    const [currentEntry] = await db
      .select()
      .from(journalEntries)
      .where(and(
        eq(journalEntries.id, entryId),
        eq(journalEntries.userId, userId)
      ))

    if (!currentEntry) {
      return NextResponse.json({ error: 'Journal entry not found' }, { status: 404 })
    }

    // Get recent entries for context
    const recentEntries = await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt))
      .limit(5)

    // Generate streaming response
    const startTime = Date.now()
    const stream = await generateReflectionStream({
      currentEntry,
      recentEntries: recentEntries.filter(e => e.id !== entryId),
    })

    let fullReflection = ''
    
    // Create a readable stream that accumulates the response
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || ''
            if (content) {
              fullReflection += content
              // Send the chunk to the client
              controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ content })}\n\n`))
            }
          }

          // Save the complete reflection to database
          const processingTime = Date.now() - startTime
          const [reflection] = await db.insert(aiReflections).values({
            entryId,
            userId,
            reflectionText: fullReflection,
            processingTimeMs: processingTime,
            modelUsed: 'gpt-4o-mini',
          }).returning()

          // Update usage counter
          await db
            .insert(aiUsageLimits)
            .values({
              userId,
              date: today,
              reflectionCount: 1,
            })
            .onConflictDoUpdate({
              target: [aiUsageLimits.userId, aiUsageLimits.date],
              set: {
                reflectionCount: sql`${aiUsageLimits.reflectionCount} + 1`,
              },
            })

          // Send completion signal
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ completed: true, reflectionId: reflection.id })}\n\n`))
          controller.close()
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error'
          console.error('Streaming error:', errorMessage)
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ error: 'Failed to generate reflection' })}\n\n`))
          controller.close()
        }
      }
    })

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('AI reflection API error:', errorMessage)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
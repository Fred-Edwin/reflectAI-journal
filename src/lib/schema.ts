// src/lib/schema.ts
import { pgTable, text, timestamp, integer, uuid, boolean, date, jsonb, unique } from 'drizzle-orm/pg-core'

// User preferences (extends Clerk user data)
export const userPreferences = pgTable('user_preferences', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull().unique(), // Clerk user ID
  aiInsightsEnabled: boolean('ai_insights_enabled').default(true),
  notificationSettings: jsonb('notification_settings').default({}),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

// Journal entries
export const journalEntries = pgTable('journal_entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(), // Clerk user ID
  title: text('title'),
  content: text('content').notNull(),
  mood: integer('mood'), // 1=😢, 2=😐, 3=😊, 4=😄, 5=✨
  characterCount: integer('character_count').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

// AI reflections
export const aiReflections = pgTable('ai_reflections', {
  id: uuid('id').defaultRandom().primaryKey(),
  entryId: uuid('entry_id').references(() => journalEntries.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull(),
  reflectionText: text('reflection_text').notNull(),
  processingTimeMs: integer('processing_time_ms'),
  modelUsed: text('model_used').default('gpt-4o-mini'),
  createdAt: timestamp('created_at').defaultNow(),
})

// Rate limiting for AI usage
export const aiUsageLimits = pgTable('ai_usage_limits', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  date: date('date').notNull(),
  reflectionCount: integer('reflection_count').default(0),
  therapySessionCount: integer('therapy_session_count').default(0),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    userDateUnique: unique().on(table.userId, table.date),
  }
})

// Therapy sessions
export const therapySessions = pgTable('therapy_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  title: text('title'),
  sessionType: text('session_type').default('general'), // general, cbt, mindfulness, anxiety, etc.
  status: text('status').default('active'), // active, completed, paused
  startedAt: timestamp('started_at').defaultNow(),
  endedAt: timestamp('ended_at'),
  duration: integer('duration_minutes'),
  summary: text('summary'),
  keyInsights: jsonb('key_insights').default([]),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

// Therapy messages (conversation history)
export const therapyMessages = pgTable('therapy_messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionId: uuid('session_id').references(() => therapySessions.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull(),
  role: text('role').notNull(), // 'user' or 'assistant'
  content: text('content').notNull(),
  messageType: text('message_type').default('text'), // text, insight, exercise, etc.
  sentiment: text('sentiment'), // positive, neutral, negative, anxious, etc.
  createdAt: timestamp('created_at').defaultNow(),
})

// Types for TypeScript
export type JournalEntry = typeof journalEntries.$inferSelect
export type NewJournalEntry = typeof journalEntries.$inferInsert
export type AIReflection = typeof aiReflections.$inferSelect
export type UserPreferences = typeof userPreferences.$inferSelect
export type TherapySession = typeof therapySessions.$inferSelect
export type NewTherapySession = typeof therapySessions.$inferInsert
export type TherapyMessage = typeof therapyMessages.$inferSelect
export type NewTherapyMessage = typeof therapyMessages.$inferInsert
// src/lib/validations.ts
import { z } from 'zod'

export const journalEntrySchema = z.object({
  title: z.string().max(200).optional(),
  content: z.string()
    .min(10, 'Entry must be at least 10 characters long')
    .max(2500, 'Entry cannot exceed 2,500 characters'),
  mood: z.number()
    .int()
    .min(1)
    .max(5)
    .optional(),
})

export const aiReflectionSchema = z.object({
  entryId: z.string().uuid(),
  userId: z.string().min(1),
  reflectionText: z.string().min(1),
  processingTimeMs: z.number().optional(),
})

export const userPreferencesSchema = z.object({
  aiInsightsEnabled: z.boolean().default(true),
  notificationSettings: z.object({
    dailyReminder: z.boolean().default(false),
    weeklyReport: z.boolean().default(true),
    aiInsights: z.boolean().default(true),
  }).default({
    dailyReminder: false,
    weeklyReport: true,
    aiInsights: true
  }),
})

// Client-side form validation
export type JournalEntryForm = z.infer<typeof journalEntrySchema>
export type UserPreferencesForm = z.infer<typeof userPreferencesSchema>
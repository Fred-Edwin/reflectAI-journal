📄 Product Requirements Document (PRD) - Enhanced
Product Name: ReflectAI Journal
Prepared By: Edwinfred
Date: August 30, 2025

1. Product Overview
ReflectAI Journal is a modern journaling app with an AI-powered companion that helps users reflect, grow, and track personal progress. Unlike traditional journaling apps, ReflectAI integrates AI coaching/therapist-style reflection, guided prompts, and insightful analytics while maintaining a clean, calming, and secure experience.
Target Users:

•	Young professionals (20–35) seeking mental clarity, stress management, and self-growth
•	Students and early-career individuals who want structured self-reflection without clinical therapy apps

User Goals:
•	Journal daily without friction
•	Get personalized prompts when stuck
•	Receive AI reflections & insights like a coach/therapist
•	Track weekly/monthly growth in mood, themes, and productivity
•	Stay motivated with gentle nudges/notifications

2. Key Features & Requirements
Core Features (MVP / Phase 1)
User Authentication
•	Sign up, login, logout
•	Social logins (Google, GitHub) via Clerk
•	Secure session handling with JWT tokens
•	User preference settings
Journal Entry Creation
•	Text editor with autosave every 30 seconds
•	Character limit: 2,500 characters per entry (≈400-500 words)
•	Option to write free-form or select an AI prompt
•	Entry validation and sanitization
•	Save entries securely to Neon database
Mood Tracking
•	Simple emoji-based mood selector (😢 😐 😊 😄 ✨) for each entry
•	Optional mood tracking (user can skip)
•	Mood data used for AI context and analytics
AI Reflection System
•	Single "Get AI Insight" button after saving entry
•	AI analyzes: current entry + last 3 entries + mood trends
•	Provides: 2-3 sentence insight in coaching/therapy tone
•	Response time target: < 3 seconds
•	Optional feature (user can skip)
•	Streaming responses for better UX
Dashboard (Basic Analytics)
•	Timeline of journal entries with mood indicators
•	Weekly AI-generated summary
•	Simple metrics: entry count, mood trends, streak counter
•	Entry search and filtering
UI/UX
•	Minimal, calming design (whitespace, clean typography, muted colors)
•	Mobile-first, responsive layout
•	Accessible (WCAG 2.1 AA compliance)
•	Optimistic updates for better perceived performance

Extended Features (Phase 2+)
•	Voice journaling (speech-to-text + AI summarization)
•	Advanced analytics (word cloud, mood trends, recurring themes)
•	AI notifications (personalized nudges, quotes)
•	Offline-first (local storage + sync)
•	Export/import functionality

3. Technical Architecture
Frontend
•	Framework: Next.js 15 (App Router, Server Actions, React 18)
•	Styling: Tailwind CSS v3.4
•	UI Components: shadcn/ui v0.9
•	State Management: React Server Components + useState/useEffect
•	Animations: Framer Motion 11.2.6
•	Performance: Image optimization, lazy loading, pagination (20 entries per page)
Backend
•	Database: Neon PostgreSQL (with connection pooling)
•	Auth: Clerk v4.29 (JWT-based, secure sessions)
•	APIs: Next.js Server Actions for form submissions
•	AI Integration: OpenAI API (gpt-4o-mini for cost efficiency)
•	Validation: Zod v3.23.8 for schema validation
Infrastructure
•	Hosting/Deployment: Vercel (Next.js native)
•	Analytics: Simple server logs, no third-party trackers
•	Monitoring: Built-in Next.js analytics

4. Database Schema
-- Users table (managed by Clerk, reference only)
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR NOT NULL UNIQUE, -- Clerk user ID
  ai_insights_enabled BOOLEAN DEFAULT true,
  notification_settings JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Journal entries
CREATE TABLE journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR NOT NULL, -- Clerk user ID
  title VARCHAR(200),
  content TEXT NOT NULL,
  mood INTEGER CHECK (mood >= 1 AND mood <= 5), -- 1=😢, 5=✨
  character_count INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  INDEX(user_id, created_at DESC)
);

-- AI reflections
CREATE TABLE ai_reflections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id UUID REFERENCES journal_entries(id) ON DELETE CASCADE,
  user_id VARCHAR NOT NULL,
  reflection_text TEXT NOT NULL,
  processing_time_ms INTEGER,
  model_used VARCHAR(50) DEFAULT 'gpt-4o-mini',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Rate limiting
CREATE TABLE ai_usage_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR NOT NULL,
  date DATE NOT NULL,
  reflection_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, date)
);

5. AI System Design
AI Prompt Templates
Context Gathering:
You are a supportive AI coach/therapist. Analyze this journal entry along with context:

CURRENT ENTRY: {current_entry}
RECENT ENTRIES: {last_3_entries}
MOOD PATTERN: {mood_trend_last_week}

Provide a thoughtful, supportive 2-3 sentence reflection that:
- Acknowledges their feelings
- Offers gentle insight or perspective
- Asks one meaningful follow-up question OR suggests next step
- Maintains a warm, non-judgmental tone
- Avoids clinical language or diagnosis

Keep response under 100 words. Be encouraging and insightful.
Fallback Response Template:
"I notice you've been reflecting on some important thoughts. Sometimes the most valuable insights come from sitting with our experiences. What feels most significant to you about what you've written today?"
Rate Limiting & Security
•	Rate Limits: 10 AI reflections per user per day
•	Content Filtering: Input sanitization, harmful content detection
•	API Safeguards: Timeout after 10 seconds, retry logic
•	Data Protection: Encryption at rest, HTTPS only
•	Input Validation: XSS prevention, SQL injection protection
Performance Optimizations
•	Server Actions for form submissions
•	Optimistic Updates for entry saves
•	Streaming AI Responses for better perceived performance
•	Database Indexing on user_id and created_at
•	Connection Pooling with Neon
•	Image Optimization for future photo journaling

6. Dependencies & Stable Versions
Dependency	Version	Purpose
Next.js	15.0.3	Core framework
React	18.3.1	UI library
Tailwind CSS	3.4.4	Styling
shadcn/ui	0.9.0	UI components
@neondatabase/serverless	0.9.0	Neon DB integration
@clerk/nextjs	4.29.0	Authentication
openai	4.57.1	AI reflections
framer-motion	11.2.6	Animations
zod	3.23.8	Validation
TypeScript	5.5.4	Type safety

7. Phased Implementation Roadmap
Phase 1 (MVP – 4–6 Weeks)
•	Setup Next.js project with Tailwind + shadcn/ui
•	Implement Clerk authentication
•	Create Neon database with schema
•	Journal entry CRUD with mood tracking
•	AI reflection system with rate limiting
•	Basic dashboard with timeline
•	Deploy to Vercel
Phase 2 (Improvements – 6–8 Weeks)
•	Enhanced dashboard with mood trends
•	Guided prompts + AI-generated prompts
•	Search and filtering functionality
•	Mobile optimizations
•	Performance improvements
Phase 3 (Advanced – 8–12 Weeks)
•	Voice journaling (speech-to-text)
•	Advanced analytics dashboard
•	Smart notifications
•	Export functionality
•	PWA support
Phase 4 (Polish & Scale)
•	Production monitoring
•	Premium features
•	Data backup systems
•	Subscription model

8. Security & Privacy
Security Measures
•	Input Sanitization: XSS and injection prevention
•	Content Filtering: Harmful content detection before AI processing
•	Rate Limiting: API abuse prevention
•	Session Security: Secure JWT handling via Clerk
•	Data Encryption: At rest and in transit
•	CORS Protection: Proper origin validation
Privacy Guarantees
•	No third-party tracking
•	User data never shared
•	AI processing only on user request
•	Data deletion on account closure

9. Success Metrics
User Engagement
•	Activation: % of new users who write ≥3 entries in week 1
•	Retention: % of users journaling after 1 month
•	Engagement: Average entries per user per week
•	AI Usage: % of entries where AI reflection is requested
Technical Performance
•	AI Response Time: < 3 seconds (95th percentile)
•	App Load Time: < 2 seconds initial load
•	API Success Rate: > 99% uptime
•	Error Rates: < 1% for AI failures
User Satisfaction
•	NPS/CSAT: User satisfaction with AI insights
•	Feature Usage: Most/least used features
•	Support Tickets: Issues and resolution time

10. Risk Mitigation
•	AI Hallucinations: Structured prompts + content filtering + fallback responses
•	Privacy Concerns: End-to-end encryption, transparent privacy policy
•	Performance Issues: Database optimization, streaming responses, CDN usage
•	Cost Management: Rate limiting, efficient AI model usage
•	User Safety: Content moderation, crisis detection protocols

11. Development Guidelines for AI Code Generation
Required Architecture Patterns
Next.js 15 App Router Only (not Pages Router)
•	Use app/ directory structure
•	Server Components by default
•	Client Components only when needed ('use client')
•	Server Actions for database mutations
•	API routes only for webhooks/external integrations
Required Dependencies & Import Patterns
// Neon Database Connection
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'

// Clerk Authentication (App Router)
import { auth, currentUser } from '@clerk/nextjs/server'
import { useUser, useAuth } from '@clerk/nextjs'

// OpenAI Modern SDK (v4.57.1)
import OpenAI from 'openai'
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// Server Actions Pattern
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
Project File Structure
src/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   ├── dashboard/
│   │   ├── page.tsx
│   │   └── loading.tsx
│   ├── journal/
│   │   ├── new/page.tsx
│   │   └── [id]/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/ (shadcn components)
│   ├── journal/
│   │   ├── entry-form.tsx
│   │   ├── entry-list.tsx
│   │   └── ai-insight.tsx
│   └── dashboard/
│       └── analytics.tsx
├── lib/
│   ├── db.ts (Neon connection & schema)
│   ├── auth.ts (Clerk helpers)
│   ├── ai.ts (OpenAI client)
│   ├── actions.ts (Server Actions)
│   ├── utils.ts (utilities)
│   └── validations.ts (Zod schemas)
└── middleware.ts (Clerk auth)
Required Environment Variables
# Database
NEON_DATABASE_URL="postgresql://..."
DATABASE_URL="postgresql://..."

# Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
CLERK_WEBHOOK_SECRET="whsec_..."

# AI
OPENAI_API_KEY="sk-..."

# Next.js
NEXT_PUBLIC_APP_URL="http://localhost:3000"
Code Patterns & Standards
Server Actions Pattern (for all database operations):
'use server'
import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'

export async function createJournalEntry(formData: FormData) {
  const { userId } = auth()
  if (!userId) throw new Error('Unauthorized')
  
  // Validation, database operation, revalidation
  revalidatePath('/dashboard')
}
Component Architecture:
// Server Component (default)
export default async function JournalList() {
  const entries = await getJournalEntries()
  return <div>...</div>
}

// Client Component (when needed)
'use client'
export default function JournalForm() {
  const [pending, startTransition] = useTransition()
  // Use Server Actions, not fetch()
}
Error Handling Pattern:
import { ErrorBoundary } from 'react-error-boundary'

// Wrap AI features in error boundaries
<ErrorBoundary fallback={<AIErrorFallback />}>
  <AIInsightComponent />
</ErrorBoundary>
Loading States Pattern:
import { Suspense } from 'react'

// Use Suspense for async components
<Suspense fallback={<JournalSkeleton />}>
  <JournalEntries />
</Suspense>
Database Integration Specifics
Neon Connection Setup:
// lib/db.ts
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'

const sql = neon(process.env.DATABASE_URL!)
export const db = drizzle(sql)

// Use connection pooling for production
// Enable edge runtime compatibility
Schema Definition (use Drizzle ORM):
// lib/schema.ts
import { pgTable, text, timestamp, integer, uuid, boolean } from 'drizzle-orm/pg-core'

export const journalEntries = pgTable('journal_entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  content: text('content').notNull(),
  mood: integer('mood'),
  createdAt: timestamp('created_at').defaultNow(),
})
AI Integration Specifics
OpenAI Streaming Pattern:
// lib/ai.ts
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function generateInsight(entry: string, context: string) {
  const stream = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [/* prompt template */],
    stream: true,
  })
  
  // Handle streaming response
  return stream
}
Rate Limiting Implementation:
// Check daily usage before AI call
const today = new Date().toISOString().split('T')[0]
const usage = await getUserAIUsage(userId, today)
if (usage >= 10) throw new Error('Daily limit reached')
TypeScript Configuration Requirements
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
Testing Requirements
•	Use @testing-library/react for component tests
•	Use vitest for unit tests
•	Mock Clerk auth in tests
•	Mock OpenAI responses
•	Test Server Actions with MSW
Performance Requirements
•	Use next/image for all images
•	Implement loading.tsx for all routes
•	Use Suspense for async components
•	Optimize bundle with dynamic imports
•	Enable edge runtime where possible
Security Implementation
•	Validate all inputs with Zod schemas
•	Sanitize journal content before storage
•	Use Clerk's middleware for route protection
•	Implement CSRF protection via Server Actions
•	Rate limit API endpoints
12. Launch Criteria
MVP Ready Checklist
•	[ ] User can sign up, create entries, and view timeline
•	[ ] Mood tracking functional
•	[ ] AI reflections working with < 3 second response time
•	[ ] Rate limiting prevents abuse
•	[ ] Mobile responsive design
•	[ ] Security testing completed
•	[ ] Performance benchmarks met
•	[ ] All code follows specified patterns above
Code Quality Checklist
•	[ ] TypeScript strict mode with no errors
•	[ ] All Server Actions properly validated
•	[ ] Error boundaries around AI features
•	[ ] Loading states for all async operations
•	[ ] Responsive design tested on mobile
•	[ ] Accessibility testing completed
________________________________________
✅ This enhanced PRD provides a comprehensive technical blueprint with Claude-specific development guidelines for successful code generation.


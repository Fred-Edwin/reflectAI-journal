# ReflectAI Journal

> A modern journaling app with AI-powered reflection and insights

[![Next.js](https://img.shields.io/badge/Next.js-15.5.2-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

ReflectAI Journal is a sophisticated dual-mode application that combines journaling with professional AI therapy. **Journal Mode** offers traditional journaling with AI-powered insights, while **Therapy Mode** provides real-time therapeutic conversations with specialized AI therapists. Write your thoughts, track your mood, engage in therapy sessions, and receive personalized guidance for personal growth and mental wellness.

## ✨ Features

### Journal Mode
- **Secure Journaling**: Write and save journal entries with complete privacy and professional-grade security
- **Professional Mood Tracking**: Track emotional states with clean color-coded indicators (no emojis)
- **AI-Powered Gold Insights**: Get personalized reflections with premium gold-themed AI interface
- **Real-time Streaming**: Watch AI insights generate in real-time with elegant animations
- **Executive Dashboard**: Professional analytics with business-focused metrics and KPIs

### Therapy Mode
- **Professional AI Therapy**: Real-time conversations with specialized AI therapists
- **Multiple Therapy Approaches**: General therapy, CBT, Mindfulness, Anxiety, and Depression support
- **Session Management**: Complete session lifecycle with start, pause, resume, and end capabilities
- **Conversation History**: Full access to past therapy sessions with searchable conversation logs
- **Session Analytics**: Track therapy progress with session statistics and insights
- **Streaming Responses**: Real-time AI therapist responses with natural conversation flow

### Advanced Features
- **Dual-Mode Navigation**: Seamless switching between Journal and Therapy modes with smart context awareness
- **Advanced Search & Filtering**: Enterprise-grade search with content, mood, date, and AI reflection filters
- **Strategic Prompts**: 70+ curated prompts designed for ambitious professionals and entrepreneurs
- **Full Theme Synchronization**: Seamless light/dark mode switching across all pages
- **Professional Typography**: Clean, modern design optimized for serious journaling and therapy
- **Responsive Design**: Optimized for productivity on desktop, tablet, and mobile devices
- **Enterprise Authentication**: Protected by Clerk with social login and session management
- **Data Persistence**: All journal entries and therapy sessions securely stored with full conversation history

### Premium Payment Integration
- **M-Pesa Daraja API**: Direct integration with Safaricom's M-Pesa payment system
- **Interactive Pricing Cards**: Animated selection with hover effects and visual feedback
- **Real-time Payment Processing**: STK Push integration with status monitoring
- **Smart Payment UX**: Progressive disclosure with selection-based payment buttons
- **Secure Transactions**: Webhook verification and comprehensive error handling
- **Rate Limiting Protection**: Intelligent polling with progressive backoff
- **Production Ready**: Full sandbox testing with production deployment support

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or pnpm
- Neon PostgreSQL database
- Clerk account for authentication
- OpenAI API key
- M-Pesa Daraja API credentials (for payments)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/reflectai-journal.git
   cd reflectai-journal
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in your environment variables (see [Environment Setup](#environment-setup))

4. **Set up the database**
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔧 Environment Setup

Copy `.env.example` to `.env.local` and configure:

### Database (Neon PostgreSQL)
```bash
NEON_DATABASE_URL="postgresql://username:password@hostname/database?sslmode=require"
DATABASE_URL="postgresql://username:password@hostname/database?sslmode=require"
```

### Authentication (Clerk)
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
CLERK_WEBHOOK_SECRET="whsec_..."
```

### AI Integration (OpenAI)
```bash
OPENAI_API_KEY="sk-..."
```

### Application
```bash
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### M-Pesa Payment Integration (Daraja API)
```bash
MPESA_CONSUMER_KEY="your_consumer_key"
MPESA_CONSUMER_SECRET="your_consumer_secret"
MPESA_ENVIRONMENT="sandbox"  # or "production"
MPESA_SHORTCODE="174379"     # Sandbox shortcode
MPESA_PASSKEY="your_passkey"
MPESA_CALLBACK_URL="https://yourdomain.com/api/payments/webhook"
MPESA_TIMEOUT_URL="https://yourdomain.com/api/payments/timeout"
```

## 🎨 Professional UI Design

### Theme System
- **Warm Parchment Light Mode**: Cream parchment background with subtle textures and vignette effects
- **Rich Dark Leather Mode**: Deep dark backgrounds with sophisticated leather-like textures  
- **Gold AI Theme**: Premium gold color scheme for all AI-related features with perfect visibility
- **Seamless Synchronization**: Theme changes instantly across all pages and components
- **Professional Typography**: Strategic use of bold, tracking, and uppercase for business aesthetic

### Design Philosophy
- **No Emojis**: Clean, professional interface without childish elements
- **Business Language**: Terminology focused on productivity, momentum, and strategic growth
- **Entrepreneur-Focused**: Designed specifically for ambitious professionals and business leaders
- **Information Density**: Optimized layout with reduced whitespace for maximum productivity
- **Premium Feel**: Gold accents and sophisticated color palette convey quality and intelligence

## 🏗️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router and Server Components
- **React 19** - UI library with latest Context API and concurrent features
- **TypeScript 5** - Strict type safety and enhanced developer experience
- **Tailwind CSS 4** - Utility-first CSS with custom theme variables
- **shadcn/ui** - High-quality UI components with professional styling
- **Custom Theme Provider** - App-wide theme synchronization system

### Backend
- **Next.js Server Actions** - Type-safe server functions
- **Drizzle ORM** - TypeScript-first ORM
- **Neon PostgreSQL** - Serverless PostgreSQL database
- **Clerk** - Authentication and user management
- **OpenAI API** - AI-powered reflections and insights

### Development Tools
- **ESLint** - Code linting and formatting
- **Drizzle Kit** - Database migrations and introspection
- **Zod** - Schema validation and type safety

## 📂 Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication pages
│   ├── api/
│   │   ├── ai/reflect/           # AI reflection API
│   │   └── therapy/              # Therapy mode APIs
│   │       ├── chat/             # Streaming therapy conversations
│   │       ├── session/          # Session management
│   │       ├── session/end/      # Session termination
│   │       ├── message/          # Message persistence
│   │       └── messages/[id]/    # Message retrieval
│   ├── dashboard/                # Main dashboard (Journal mode)
│   ├── journal/                  # Journal pages and entries
│   ├── therapy/                  # Therapy mode pages
│   │   ├── [id]/                 # Individual session view
│   │   ├── continue/[id]/        # Continue active sessions
│   │   └── new/                  # Start new therapy session
│   └── globals.css               # Global styles
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── auth/                     # Authentication components
│   ├── dashboard/                # Dashboard components
│   ├── journal/                  # Journal-specific components
│   ├── payments/                 # Payment integration components
│   │   ├── payment-button.tsx     # M-Pesa payment dialog
│   │   └── premium-therapy-pricing.tsx # Interactive pricing cards
│   └── therapy/                  # Therapy mode components
│       ├── therapy-chat-interface.tsx    # New session chat
│       └── therapy-continue-interface.tsx # Continue session chat
├── lib/
│   ├── actions.ts                # Server Actions (Journal + Therapy)
│   ├── ai.ts                     # AI integration
│   ├── auth.ts                   # Authentication helpers
│   ├── constants.ts              # App constants
│   ├── db.ts                     # Database connection
│   ├── mpesa.ts                  # M-Pesa Daraja API integration
│   ├── prompts.ts                # Journal prompts
│   ├── schema.ts                 # Database schema
│   ├── utils.ts                  # Utility functions
│   └── validations.ts            # Zod schemas
└── middleware.ts                 # Route protection
```

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint

# Database
npm run db:generate      # Generate migrations
npm run db:migrate       # Run migrations
npm run db:studio        # Open Drizzle Studio
npm run db:push          # Push schema to database
```

### Database Schema

The application uses six main tables:

**Journal Mode:**
- `user_preferences` - User settings and preferences
- `journal_entries` - Journal entries with content and metadata
- `ai_reflections` - AI-generated insights for entries

**Therapy Mode:**
- `therapy_sessions` - Therapy session metadata and lifecycle management
- `therapy_messages` - Individual messages within therapy conversations

**Shared:**
- `ai_usage_limits` - Rate limiting for AI features (journal reflections + therapy sessions)

**Payment Integration:**
- M-Pesa payments handled through API routes with webhook verification
- Transaction logging and premium status management
- Secure payment processing with Daraja API integration

### AI Systems

**Journal AI Reflection System:**
- Analyzes current entry + last 3 entries + mood patterns
- Provides supportive, coach-like insights (2-3 sentences)
- Streams responses for better UX
- Implements rate limiting (10 reflections/day)
- Uses OpenAI GPT-4o-mini for cost efficiency

**Therapy AI Conversation System:**
- Professional AI therapist with specialized therapeutic approaches
- Support for General Therapy, CBT, Mindfulness, Anxiety, and Depression modalities
- Real-time streaming conversations with contextual awareness
- Session-based conversation history and continuity
- Therapeutic system prompts tailored for each therapy type
- Complete session lifecycle management (start, pause, resume, end)
- Message persistence with full conversation replay capabilities

## 🔒 Security & Privacy

- **Input Sanitization**: All user inputs are validated and sanitized
- **Rate Limiting**: API endpoints are protected against abuse  
- **Authentication**: Secure session handling via Clerk
- **Data Encryption**: All data encrypted at rest and in transit
- **Privacy First**: No third-party tracking, user data never shared

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](./CONTRIBUTING.md) for details.

### Development Guidelines

1. Follow TypeScript strict mode
2. Use Server Components by default, Client Components when needed
3. Implement proper error boundaries
4. Add loading states for async operations
5. Write comprehensive tests
6. Follow the established code patterns

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework for production
- [Clerk](https://clerk.dev/) - Authentication made simple
- [Neon](https://neon.tech/) - Serverless PostgreSQL
- [OpenAI](https://openai.com/) - AI-powered insights
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [Lucide](https://lucide.dev/) - Beautiful icons

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/reflectai-journal/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/reflectai-journal/discussions)

---

**Made with ❤️ for better self-reflection and mental wellness**
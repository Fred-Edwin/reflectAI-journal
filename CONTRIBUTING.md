# Contributing to ReflectAI Journal

Thank you for your interest in contributing to ReflectAI Journal! We welcome contributions from the community and are grateful for your help in making this project better.

## 🤝 How to Contribute

### Reporting Issues

Before creating a new issue, please:

1. **Search existing issues** to avoid duplicates
2. **Use the issue templates** when available
3. **Provide clear reproduction steps** for bugs
4. **Include relevant system information** (OS, Node.js version, browser)

### Suggesting Features

We love feature suggestions! When proposing new features:

1. **Check existing feature requests** first
2. **Describe the problem** your feature would solve
3. **Explain your proposed solution** in detail
4. **Consider the impact** on existing users
5. **Be open to discussion** and alternative approaches

### Code Contributions

#### Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/yourusername/reflectai-journal.git
   cd reflectai-journal
   ```

3. **Set up the development environment**:
   ```bash
   npm install
   cp .env.example .env.local
   # Fill in your environment variables
   npm run db:generate
   npm run db:migrate
   ```

4. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

#### Development Guidelines

##### Code Style & Standards

- **TypeScript**: Use strict mode, no `any` types
- **React**: Prefer Server Components over Client Components
- **Next.js**: Use App Router patterns, Server Actions for mutations
- **Styling**: Use Tailwind CSS classes, follow existing patterns
- **Components**: Use shadcn/ui components when possible

##### Architecture Patterns

```typescript
// ✅ Server Component (default)
export default async function JournalList() {
  const entries = await getJournalEntries()
  return <div>...</div>
}

// ✅ Client Component (when needed)
'use client'
export default function InteractiveForm() {
  const [state, setState] = useState()
  return <form>...</form>
}

// ✅ Server Action
'use server'
export async function createEntry(formData: FormData) {
  const { userId } = auth()
  // validation, mutation, revalidation
}
```

##### Error Handling

```typescript
// ✅ Proper error boundary usage
<ErrorBoundary fallback={<ErrorFallback />}>
  <AIComponent />
</ErrorBoundary>

// ✅ Graceful error handling
try {
  const result = await riskyOperation()
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown error'
  console.error('Operation failed:', message)
}
```

##### Testing

- Write tests for new features and bug fixes
- Use `@testing-library/react` for component tests
- Mock external dependencies (Clerk, OpenAI, Database)
- Test both happy path and error scenarios

```typescript
// ✅ Example test structure
import { render, screen } from '@testing-library/react'
import { JournalEntry } from './journal-entry'

jest.mock('@clerk/nextjs', () => ({
  useUser: () => ({ user: mockUser })
}))

test('displays entry content', () => {
  render(<JournalEntry entry={mockEntry} />)
  expect(screen.getByText(mockEntry.content)).toBeInTheDocument()
})
```

#### Making Changes

1. **Write clean, readable code** following our style guide
2. **Add tests** for new functionality
3. **Update documentation** if needed
4. **Follow commit message conventions**:
   ```
   feat: add search functionality to dashboard
   fix: resolve hydration error in user profile
   docs: update installation instructions
   refactor: simplify AI reflection logic
   ```

5. **Test your changes**:
   ```bash
   npm run lint
   npm run build
   npm test
   ```

#### Submitting Changes

1. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create a Pull Request**:
   - Use the PR template
   - Provide clear description of changes
   - Reference related issues
   - Include screenshots for UI changes

3. **Respond to feedback**:
   - Be open to suggestions
   - Make requested changes promptly
   - Keep discussions respectful and constructive

## 🏗️ Development Setup

### Prerequisites

- Node.js 18+
- npm or pnpm
- Git
- Neon PostgreSQL database
- Clerk account
- OpenAI API key

### Local Development

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your credentials

# Set up database
npm run db:generate
npm run db:migrate

# Start development server
npm run dev
```

### Database Changes

When making database schema changes:

```bash
# 1. Edit src/lib/schema.ts
# 2. Generate migration
npm run db:generate

# 3. Review generated migration in drizzle/
# 4. Apply migration
npm run db:migrate

# 5. Test with Drizzle Studio (optional)
npm run db:studio
```

### Environment Variables

Required for development:
- `DATABASE_URL` - Neon PostgreSQL connection
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Clerk public key  
- `CLERK_SECRET_KEY` - Clerk private key
- `OPENAI_API_KEY` - OpenAI API access

## 🚀 Release Process

### Version Numbering

We follow [Semantic Versioning](https://semver.org/):
- **PATCH** (1.0.1): Bug fixes
- **MINOR** (1.1.0): New features (backward compatible)
- **MAJOR** (2.0.0): Breaking changes

### Release Workflow

1. Feature freeze on `main` branch
2. Create release branch: `release/v1.2.0`
3. Update version in `package.json`
4. Update `CHANGELOG.md`
5. Test release candidate
6. Merge to `main` and tag
7. Deploy to production

## 📋 Issue Labels

We use labels to categorize issues:

- **bug**: Something isn't working
- **enhancement**: New feature request
- **documentation**: Documentation improvements
- **good first issue**: Good for newcomers
- **help wanted**: Extra attention needed
- **priority/high**: High priority items
- **status/blocked**: Blocked by dependencies

## 💬 Community

- **GitHub Discussions**: General questions and community chat
- **Issues**: Bug reports and feature requests
- **Pull Requests**: Code contributions

## 🔒 Security

Found a security vulnerability? Please see our [Security Policy](./SECURITY.md) for responsible disclosure instructions.

## ❓ Questions?

- Check existing [GitHub Discussions](https://github.com/yourusername/reflectai-journal/discussions)
- Create a new discussion for questions
- Review documentation in README.md

Thank you for contributing to ReflectAI Journal! 🙏
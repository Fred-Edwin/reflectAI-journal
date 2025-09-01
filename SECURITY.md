# Security Policy

## 🔒 Reporting Security Vulnerabilities

The security of ReflectAI Journal is a top priority. We appreciate your help in identifying and responsibly disclosing security issues.

### How to Report

**Please do NOT report security vulnerabilities through public GitHub issues.**

Instead, please report security vulnerabilities by emailing: **security@reflectai-journal.com** (replace with your actual security contact)

Please include the following information in your report:

- Type of issue (e.g., buffer overflow, SQL injection, cross-site scripting, etc.)
- Full paths of source file(s) related to the manifestation of the issue
- The location of the affected source code (tag/branch/commit or direct URL)
- Any special configuration required to reproduce the issue
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the issue, including how an attacker might exploit the issue

### What to Expect

After submitting a report, you can expect:

1. **Acknowledgment** within 24 hours
2. **Initial assessment** within 72 hours
3. **Regular updates** on our progress
4. **Public disclosure** coordination once the issue is resolved

### Supported Versions

We provide security updates for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | ✅ Yes             |
| 0.x.x   | ❌ No (Development only) |

## 🛡️ Security Measures

### Application Security

**Authentication & Authorization**
- Secure session management via Clerk
- JWT token validation
- Route-level protection with middleware
- User isolation and data segregation

**Data Protection**
- Input sanitization and validation with Zod
- XSS prevention through proper escaping
- SQL injection prevention via parameterized queries
- CSRF protection through Next.js Server Actions

**API Security**
- Rate limiting (10 AI requests per user per day)
- Request validation and sanitization
- Proper error handling without information leakage
- Secure headers and CORS configuration

**Database Security**
- Encrypted connections (SSL/TLS required)
- Connection pooling with Neon
- Proper indexing and query optimization
- User-scoped data access patterns

### Infrastructure Security

**Deployment**
- HTTPS enforced in production
- Environment variable protection
- Secure build processes
- Regular dependency updates

**Third-party Services**
- Clerk for authentication (SOC 2 Type II compliant)
- Neon for database (encrypted at rest)
- OpenAI API with proper key management
- Vercel for hosting (enterprise security)

## 🔍 Security Best Practices

### For Developers

**Code Security**
```typescript
// ✅ Proper input validation
const schema = z.object({
  content: z.string().min(1).max(2500),
  mood: z.number().min(1).max(5).optional()
})

// ✅ Secure database queries
const entries = await db.select()
  .from(journalEntries)
  .where(eq(journalEntries.userId, userId)) // User isolation

// ✅ Error handling without leakage
catch (error) {
  const message = error instanceof Error ? 'Database error' : 'Unknown error'
  return { error: message } // Don't expose internal details
}
```

**Authentication Patterns**
```typescript
// ✅ Server-side auth checking
export default async function ProtectedPage() {
  const { userId } = auth()
  if (!userId) redirect('/sign-in')
  // Page content
}

// ✅ Client-side auth state
'use client'
export default function UserProfile() {
  const { user, isLoaded } = useUser()
  if (!isLoaded) return <Loading />
  if (!user) return <SignIn />
  // Component content
}
```

### For Users

**Account Security**
- Use strong, unique passwords
- Enable two-factor authentication if available
- Regularly review account activity
- Log out from shared devices

**Data Privacy**
- Be mindful of sensitive information in journal entries
- Understand that AI insights are processed by OpenAI
- Use the export feature for data backups
- Contact us for data deletion requests

## 🚨 Known Security Considerations

### AI Processing
- Journal entries are sent to OpenAI for reflection generation
- Data is processed according to OpenAI's privacy policy
- No permanent storage of data by OpenAI (per their API terms)
- Users can opt out of AI features

### Rate Limiting
- AI reflection requests: 10 per user per day
- API endpoints have built-in rate limiting
- Prevents abuse and ensures service availability

### Session Management
- Handled entirely by Clerk authentication service
- Secure JWT tokens with proper expiration
- Automatic session refresh and cleanup

## 📋 Vulnerability Disclosure Timeline

1. **Day 0**: Vulnerability reported
2. **Day 1**: Acknowledgment sent to reporter
3. **Day 3**: Initial assessment completed
4. **Day 7-30**: Fix developed and tested
5. **Day 30-90**: Fix deployed to production
6. **Day 90+**: Public disclosure (coordinated with reporter)

## 🏆 Security Hall of Fame

We recognize security researchers who help improve our security:

<!-- Names will be added here with permission -->

## 📞 Contact

For security-related questions or concerns:

- **Security Email**: security@reflectai-journal.com
- **General Issues**: [GitHub Issues](https://github.com/yourusername/reflectai-journal/issues)
- **General Questions**: [GitHub Discussions](https://github.com/yourusername/reflectai-journal/discussions)

---

**Thank you for helping keep ReflectAI Journal secure!** 🛡️
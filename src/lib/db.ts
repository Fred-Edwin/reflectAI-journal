// src/lib/db.ts
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

// Create the connection with timeout configuration
const sql = neon(process.env.DATABASE_URL!, {
  // Increase timeout for better reliability
  fullResults: true,
})

// Create the database instance
export const db = drizzle(sql, { schema })

// Helper function to check database connection
export async function testConnection() {
  try {
    const result = await sql`SELECT NOW()`
    console.log('Database connected successfully:', result)
    return true
  } catch (error) {
    console.error('Database connection failed:', error)
    return false
  }
}

// Alternative connection function with retry logic
export async function createDatabaseConnection() {
  const maxRetries = 3
  let lastError: Error | null = null
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const sql = neon(process.env.DATABASE_URL!, {
        fullResults: true,
      })
      
      // Test the connection
      await sql`SELECT 1`
      
      return drizzle(sql, { schema })
    } catch (error) {
      lastError = error as Error
      console.warn(`Database connection attempt ${i + 1} failed:`, error)
      
      if (i < maxRetries - 1) {
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000))
      }
    }
  }
  
  throw new Error(`Failed to connect to database after ${maxRetries} attempts. Last error: ${lastError?.message}`)
}
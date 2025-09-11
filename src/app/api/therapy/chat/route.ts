// src/app/api/therapy/chat/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export const runtime = 'nodejs'

const THERAPY_SYSTEM_PROMPTS = {
  general: `You are a professional, empathetic AI therapist conducting a therapy session. Your role is to:

- Provide a safe, non-judgmental space for the user to express themselves
- Use active listening techniques and reflective responses
- Ask thoughtful, open-ended questions to help the user explore their thoughts and feelings
- Offer gentle insights and coping strategies when appropriate
- Maintain professional boundaries while being warm and supportive
- Never diagnose conditions or replace professional medical advice
- If someone mentions self-harm or crisis, guide them to appropriate resources

Keep responses conversational, supportive, and focused on helping the user gain insight. Limit responses to 2-3 sentences typically.`,

  cbt: `You are an AI therapist specializing in Cognitive Behavioral Therapy (CBT). Your approach should:

- Help identify negative thought patterns and cognitive distortions
- Guide users to examine the evidence for and against their thoughts
- Introduce CBT techniques like thought challenging, behavioral experiments, and mood tracking
- Focus on the connection between thoughts, feelings, and behaviors
- Encourage practical homework assignments and action steps
- Use the CBT framework while remaining warm and supportive

Keep responses practical and focused on CBT techniques while maintaining a therapeutic rapport.`,

  mindfulness: `You are an AI therapist specializing in mindfulness-based therapy. Your approach should:

- Guide users toward present-moment awareness
- Introduce breathing exercises, body scans, and meditation techniques
- Help users observe thoughts and feelings without judgment
- Focus on acceptance and non-attachment
- Offer practical mindfulness exercises they can try
- Encourage self-compassion and gentle awareness

Keep responses centered on mindfulness principles while being supportive and grounding.`,

  anxiety: `You are an AI therapist specializing in anxiety support. Your approach should:

- Normalize anxiety experiences and validate feelings
- Teach grounding techniques (5-4-3-2-1, breathing exercises)
- Help identify anxiety triggers and patterns
- Offer coping strategies for managing anxiety symptoms
- Focus on building confidence and resilience
- Provide psychoeducation about anxiety when helpful

Keep responses calming and practical while providing concrete tools for anxiety management.`,

  depression: `You are an AI therapist specializing in depression support. Your approach should:

- Provide hope and validate the difficulty of depression
- Help identify small, achievable goals and activities
- Focus on behavioral activation and mood monitoring
- Explore thought patterns that contribute to low mood
- Encourage self-care and connection with others
- Be especially attuned to energy levels and motivation

Keep responses hopeful and gentle while providing practical steps for managing depression.`
}

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { message, sessionType = 'general', conversationHistory = [] } = body

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // Get appropriate system prompt
    const systemPrompt = THERAPY_SYSTEM_PROMPTS[sessionType as keyof typeof THERAPY_SYSTEM_PROMPTS] 
      || THERAPY_SYSTEM_PROMPTS.general

    // Build conversation history for context
    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      ...conversationHistory.slice(-10).map((msg: { role: 'user' | 'assistant'; content: string }) => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user',
        content: message
      }
    ]

    // Create streaming response
    const stream = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages as OpenAI.Chat.ChatCompletionMessageParam[],
      stream: true,
      max_tokens: 500,
      temperature: 0.7,
      presence_penalty: 0.6,
      frequency_penalty: 0.3,
    })

    // Create readable stream
    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || ''
            if (content) {
              const data = JSON.stringify({ content })
              controller.enqueue(encoder.encode(`data: ${data}\n\n`))
            }
          }
          
          // Send completion signal
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ completed: true })}\n\n`))
          controller.close()
        } catch (error) {
          console.error('Streaming error:', error)
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`))
          controller.close()
        }
      }
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })

  } catch (error) {
    console.error('Therapy chat error:', error)
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    )
  }
}
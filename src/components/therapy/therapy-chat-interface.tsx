'use client'

// src/components/therapy/therapy-chat-interface.tsx
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Send, Loader2, Clock, MessageCircle, StopCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  messageType?: 'text' | 'insight' | 'exercise'
}

interface Props {
  sessionType: string
}

export function TherapyChatInterface({ sessionType }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionStarted, setSessionStarted] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Start session with AI greeting and create DB session
  const startSession = async () => {
    setSessionStarted(true)
    setIsLoading(true)

    try {
      // Create therapy session in database
      const response = await fetch('/api/therapy/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionType })
      })
      
      if (!response.ok) throw new Error('Failed to create session')
      
      const { sessionId: newSessionId } = await response.json()
      setSessionId(newSessionId)

      const initialGreeting = getInitialGreeting(sessionType)
      
      // Add greeting message
      const greeting: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: initialGreeting,
        timestamp: new Date(),
        messageType: 'text'
      }
      
      // Save greeting to database
      await fetch('/api/therapy/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: newSessionId,
          role: 'assistant',
          content: initialGreeting
        })
      })
      
      setMessages([greeting])
      setIsLoading(false)
      inputRef.current?.focus()
    } catch (error) {
      console.error('Failed to start session:', error)
      setIsLoading(false)
    }
  }

  const getInitialGreeting = (type: string) => {
    const greetings = {
      general: "Hello! I'm here to provide you with a safe, supportive space to explore your thoughts and feelings. What would you like to talk about today?",
      cbt: "Welcome to our CBT session. I'm here to help you identify thought patterns and develop healthier ways of thinking. What's been on your mind lately?",
      mindfulness: "Hello! Let's create a mindful space together. Take a moment to breathe deeply. What brought you here today?",
      anxiety: "Hi there. I understand that anxiety can be overwhelming. You're in a safe space now. What's been causing you worry or stress recently?",
      depression: "Hello, and thank you for being here today. It takes courage to reach out. I'm here to listen and support you. How have you been feeling lately?"
    }
    
    return greetings[type as keyof typeof greetings] || greetings.general
  }

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    const currentInput = input.trim()
    setInput('')
    setIsLoading(true)

    // Save user message to database
    if (sessionId) {
      try {
        await fetch('/api/therapy/message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            role: 'user',
            content: currentInput
          })
        })
      } catch (error) {
        console.error('Failed to save user message:', error)
      }
    }

    try {
      const response = await fetch('/api/therapy/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: currentInput,
          sessionType,
          conversationHistory: messages
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get AI response')
      }

      if (!response.body) {
        throw new Error('No response body')
      }

      // Create AI message that will be updated with streaming content
      const aiMessageId = (Date.now() + 1).toString()
      let streamedContent = ''

      setMessages(prev => [...prev, {
        id: aiMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date()
      }])

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              
              if (data.content) {
                streamedContent += data.content
                // Update the AI message with accumulated content
                setMessages(prev => prev.map(msg => 
                  msg.id === aiMessageId 
                    ? { ...msg, content: streamedContent }
                    : msg
                ))
              }
              
              if (data.completed) {
                // Save AI response to database
                if (sessionId && streamedContent) {
                  try {
                    await fetch('/api/therapy/message', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        sessionId,
                        role: 'assistant',
                        content: streamedContent
                      })
                    })
                  } catch (error) {
                    console.error('Failed to save AI message:', error)
                  }
                }
                
                setIsLoading(false)
                inputRef.current?.focus()
              }
              
              if (data.error) {
                throw new Error(data.error)
              }
            } catch (parseError) {
              console.warn('Failed to parse SSE data:', parseError)
            }
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error)
      
      // Add error message
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        role: 'assistant',
        content: "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date()
      }
      
      setMessages(prev => [...prev, errorMessage])
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const endSession = async () => {
    if (!sessionId) return
    
    try {
      setIsLoading(true)
      
      // Generate session summary
      const sessionSummary = `Session completed with ${messages.length} messages. Session type: ${sessionType}.`
      
      // End session in database
      await fetch('/api/therapy/session/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          summary: sessionSummary
        })
      })
      
      // Redirect to therapy dashboard
      window.location.href = '/therapy'
    } catch (error) {
      console.error('Failed to end session:', error)
      setIsLoading(false)
    }
  }

  if (!sessionStarted) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="max-w-md w-full p-8 text-center bg-card border-border shadow-sm">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <MessageCircle className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-3">Ready to Begin?</h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            Your AI therapist is ready to provide a safe, supportive conversation. 
            Everything you share will be completely confidential.
          </p>
          <div className="space-y-3">
            <Button onClick={startSession} className="w-full" size="lg">
              Start Session
            </Button>
            <Link href="/therapy">
              <Button variant="outline" className="w-full">
                Back to Therapy
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
      {/* Session Info */}
      <div className="bg-card border-b border-border px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
              SESSION ACTIVE
            </Badge>
            <span className="text-sm text-muted-foreground">
              Started {formatDistanceToNow(new Date(), { addSuffix: true })}
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={endSession} className="text-red-600 border-red-200 hover:bg-red-50">
            <StopCircle className="h-4 w-4 mr-1" />
            End Session
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              'flex',
              message.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                'max-w-[70%] rounded-2xl px-4 py-3 shadow-sm',
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border'
              )}
            >
              <p className="text-sm leading-relaxed font-medium whitespace-pre-wrap">
                {message.content}
              </p>
              <p className={cn(
                'text-xs mt-2 opacity-70',
                message.role === 'user' ? 'text-primary-foreground' : 'text-muted-foreground'
              )}>
                {formatDistanceToNow(message.timestamp, { addSuffix: true })}
              </p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-card border border-border rounded-2xl px-4 py-3 shadow-sm">
              <div className="flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground font-medium">AI is typing...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-card border-t border-border p-6">
        <div className="flex items-end space-x-3 max-w-4xl">
          <div className="flex-1">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Share your thoughts..."
              className="min-h-[48px] text-base resize-none"
              disabled={isLoading}
              maxLength={1000}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {input.length}/1000 characters • Press Enter to send
            </p>
          </div>
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            size="lg"
            className="h-[48px] px-6"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
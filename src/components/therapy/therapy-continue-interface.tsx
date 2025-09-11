'use client'

// src/components/therapy/therapy-continue-interface.tsx
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Send, Loader2, MessageCircle, StopCircle, User, Bot } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  messageType?: 'text' | 'insight' | 'exercise'
}

interface Props {
  sessionId: string
  sessionType: string
}

export function TherapyContinueInterface({ sessionId, sessionType }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Focus input when ready
  useEffect(() => {
    if (!isLoading) {
      inputRef.current?.focus()
    }
  }, [isLoading])

  // Load existing messages when component mounts
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const response = await fetch(`/api/therapy/messages/${sessionId}`)
        if (response.ok) {
          const data = await response.json()
          const formattedMessages = data.messages.map((msg: any) => ({
            id: msg.id,
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.createdAt),
            messageType: msg.messageType || 'text'
          }))
          setMessages(formattedMessages)
        }
      } catch (error) {
        console.error('Failed to load messages:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadMessages()
  }, [sessionId])

  const sendMessage = async () => {
    if (!input.trim() || isSending) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    const currentInput = input.trim()
    setInput('')
    setIsSending(true)

    // Save user message to database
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
                
                setIsSending(false)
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
      setIsSending(false)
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
      setIsSending(true)
      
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
      
      // Redirect to session view
      window.location.href = `/therapy/${sessionId}`
    } catch (error) {
      console.error('Failed to end session:', error)
      setIsSending(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading conversation...</p>
        </div>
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
              {messages.length} messages in conversation
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={endSession} className="text-red-600 border-red-200 hover:bg-red-50" disabled={isSending}>
            <StopCircle className="h-4 w-4 mr-1" />
            End Session
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((message, index) => (
          <div
            key={message.id}
            className={cn(
              'flex',
              message.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div className={cn('max-w-[80%]', message.role === 'user' ? 'order-2' : 'order-1')}>
              <div className="flex items-center space-x-2 mb-2">
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center',
                  message.role === 'user' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-secondary text-secondary-foreground'
                )}>
                  {message.role === 'user' ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {message.role === 'user' ? 'You' : 'AI Therapist'}
                </span>
                <span className="text-xs text-muted-foreground">
                  {format(message.timestamp, 'h:mm a')}
                </span>
              </div>
              
              <div
                className={cn(
                  'rounded-2xl px-4 py-3 shadow-sm',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground ml-10'
                    : 'bg-secondary text-secondary-foreground mr-10'
                )}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {message.content}
                </p>
              </div>
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex justify-start">
            <div className="bg-secondary rounded-2xl px-4 py-3 shadow-sm mr-10">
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
              placeholder="Continue your conversation..."
              className="min-h-[48px] text-base resize-none"
              disabled={isSending}
              maxLength={1000}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {input.length}/1000 characters • Press Enter to send
            </p>
          </div>
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isSending}
            size="lg"
            className="h-[48px] px-6"
          >
            {isSending ? (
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
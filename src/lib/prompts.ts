// src/lib/prompts.ts

export interface JournalPrompt {
  id: string
  category: 'reflection' | 'gratitude' | 'goals' | 'creativity' | 'wellness' | 'relationships'
  prompt: string
  description?: string
}

export const JOURNAL_PROMPTS: JournalPrompt[] = [
  // Reflection
  {
    id: 'reflect-1',
    category: 'reflection',
    prompt: 'What was the most meaningful moment of my day today?',
    description: 'Focus on a specific moment that stood out'
  },
  {
    id: 'reflect-2', 
    category: 'reflection',
    prompt: 'What challenge did I face today and how did I handle it?',
    description: 'Explore your problem-solving and resilience'
  },
  {
    id: 'reflect-3',
    category: 'reflection',
    prompt: 'What did I learn about myself today?',
    description: 'Discover patterns in your thoughts and behaviors'
  },
  {
    id: 'reflect-4',
    category: 'reflection',
    prompt: 'If I could redo one interaction from today, how would I approach it differently?',
    description: 'Practice self-compassion while learning'
  },

  // Gratitude
  {
    id: 'gratitude-1',
    category: 'gratitude',
    prompt: 'What are three small things I\'m grateful for right now?',
    description: 'Notice the little joys often overlooked'
  },
  {
    id: 'gratitude-2',
    category: 'gratitude', 
    prompt: 'Who made a positive difference in my day and why?',
    description: 'Appreciate the people in your life'
  },
  {
    id: 'gratitude-3',
    category: 'gratitude',
    prompt: 'What aspect of my health am I most thankful for today?',
    description: 'Connect with your body and well-being'
  },

  // Goals & Growth
  {
    id: 'goals-1',
    category: 'goals',
    prompt: 'What one small step can I take tomorrow toward my biggest goal?',
    description: 'Break down big dreams into actionable steps'
  },
  {
    id: 'goals-2',
    category: 'goals',
    prompt: 'What skill would I love to develop and why does it matter to me?',
    description: 'Connect with your growth aspirations'
  },
  {
    id: 'goals-3',
    category: 'goals',
    prompt: 'What would I do if I knew I couldn\'t fail?',
    description: 'Explore your dreams without fear'
  },

  // Creativity
  {
    id: 'creativity-1',
    category: 'creativity',
    prompt: 'If my life were a book, what would today\'s chapter be called?',
    description: 'Find narrative meaning in your day'
  },
  {
    id: 'creativity-2',
    category: 'creativity',
    prompt: 'What would I create if time and resources weren\'t limitations?',
    description: 'Unleash your creative imagination'
  },
  {
    id: 'creativity-3',
    category: 'creativity',
    prompt: 'How would I describe today using only colors and textures?',
    description: 'Exercise creative expression and mindfulness'
  },

  // Wellness
  {
    id: 'wellness-1',
    category: 'wellness',
    prompt: 'How is my body feeling right now and what is it telling me?',
    description: 'Tune into your physical self'
  },
  {
    id: 'wellness-2',
    category: 'wellness',
    prompt: 'What would make me feel more energized and alive?',
    description: 'Identify what nourishes you'
  },
  {
    id: 'wellness-3',
    category: 'wellness',
    prompt: 'What boundaries do I need to set or maintain for my well-being?',
    description: 'Practice self-care and protection'
  },

  // Relationships
  {
    id: 'relationships-1',
    category: 'relationships',
    prompt: 'How did I show up for someone I care about today?',
    description: 'Reflect on your connections and impact'
  },
  {
    id: 'relationships-2',
    category: 'relationships',
    prompt: 'What conversation am I avoiding and why?',
    description: 'Explore communication patterns'
  },
  {
    id: 'relationships-3',
    category: 'relationships',
    prompt: 'Who do I feel most understood by and what makes that relationship special?',
    description: 'Appreciate deep connections'
  }
]

export const PROMPT_CATEGORIES = {
  reflection: {
    name: 'Self-Reflection',
    description: 'Explore your thoughts, experiences, and personal growth',
    icon: '🤔'
  },
  gratitude: {
    name: 'Gratitude',
    description: 'Focus on appreciation and positive aspects of life',
    icon: '🙏'
  },
  goals: {
    name: 'Goals & Growth',
    description: 'Clarify your aspirations and plan your next steps',
    icon: '🎯'
  },
  creativity: {
    name: 'Creative Expression',
    description: 'Unleash your imagination and explore new perspectives',
    icon: '🎨'
  },
  wellness: {
    name: 'Health & Wellness',
    description: 'Check in with your physical and mental well-being',
    icon: '🌱'
  },
  relationships: {
    name: 'Relationships',
    description: 'Reflect on your connections with others',
    icon: '💕'
  }
} as const

export function getRandomPrompt(category?: keyof typeof PROMPT_CATEGORIES): JournalPrompt {
  const prompts = category 
    ? JOURNAL_PROMPTS.filter(p => p.category === category)
    : JOURNAL_PROMPTS
  
  return prompts[Math.floor(Math.random() * prompts.length)]
}

export function getPromptsByCategory(category: keyof typeof PROMPT_CATEGORIES): JournalPrompt[] {
  return JOURNAL_PROMPTS.filter(p => p.category === category)
}
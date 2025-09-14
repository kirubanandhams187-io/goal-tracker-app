import { CategoryConfig } from '@/types/goal';

export const LIFE_CATEGORIES: CategoryConfig[] = [
  {
    name: 'Personal',
    color: '#8b5cf6',
    gradient: ['#8b5cf6', '#a78bfa'],
    icon: 'user',
    description: 'Self-improvement and personal growth'
  },
  {
    name: 'Inner Peace',
    color: '#06b6d4',
    gradient: ['#06b6d4', '#67e8f9'],
    icon: 'heart',
    description: 'Mindfulness, meditation, and mental wellness'
  },
  {
    name: 'Health',
    color: '#10b981',
    gradient: ['#10b981', '#6ee7b7'],
    icon: 'activity',
    description: 'Physical fitness and healthy habits'
  },
  {
    name: 'Family',
    color: '#f59e0b',
    gradient: ['#f59e0b', '#fbbf24'],
    icon: 'users',
    description: 'Relationships and family connections'
  },
  {
    name: 'Career',
    color: '#ef4444',
    gradient: ['#ef4444', '#f87171'],
    icon: 'briefcase',
    description: 'Professional development and work goals'
  },
  {
    name: 'Fun',
    color: '#ec4899',
    gradient: ['#ec4899', '#f472b6'],
    icon: 'smile',
    description: 'Hobbies, entertainment, and enjoyment'
  }
];

export const MOTIVATIONAL_QUOTES = [
  "Every small step counts towards your bigger goals.",
  "Progress, not perfection, is the key to success.",
  "Your future self will thank you for today's efforts.",
  "Consistency beats intensity every time.",
  "The best time to start was yesterday. The second best time is now.",
  "Small daily improvements lead to stunning results.",
  "You are capable of amazing things.",
  "Success is the sum of small efforts repeated daily.",
  "Believe in yourself and all that you are.",
  "Your only limit is your mind."
];

export const ACHIEVEMENTS_DATA = [
  {
    id: 'first_goal',
    title: 'First Steps',
    description: 'Complete your first goal',
    icon: 'target',
    pointsRequired: 0
  },
  {
    id: 'week_warrior',
    title: 'Week Warrior',
    description: 'Complete all goals for a week',
    icon: 'calendar',
    pointsRequired: 50
  },
  {
    id: 'streak_starter',
    title: 'Streak Starter',
    description: 'Maintain a 7-day streak',
    icon: 'flame',
    pointsRequired: 100
  },
  {
    id: 'category_master',
    title: 'Category Master',
    description: 'Complete 10 goals in any category',
    icon: 'star',
    pointsRequired: 200
  },
  {
    id: 'consistency_king',
    title: 'Consistency King',
    description: 'Maintain a 30-day streak',
    icon: 'crown',
    pointsRequired: 500
  }
];
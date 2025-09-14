import { z } from 'zod';
import { protectedProcedure } from '@/backend/trpc/create-context';

const GoalSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.enum(['Personal', 'Inner Peace', 'Health', 'Family', 'Career', 'Fun']),
  isCompleted: z.boolean(),
  completedDates: z.array(z.string()),
  createdAt: z.string(),
  weekStartDate: z.string(),
});

const CreateGoalSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500),
  category: z.enum(['Personal', 'Inner Peace', 'Health', 'Family', 'Career', 'Fun']),
  weekStartDate: z.string(),
});

// Mock data storage (in a real app, this would be a database)
let mockGoals: z.infer<typeof GoalSchema>[] = [
  {
    id: '1',
    title: 'Morning Meditation',
    description: 'Meditate for 10 minutes every morning',
    category: 'Inner Peace',
    isCompleted: false,
    completedDates: [],
    createdAt: new Date().toISOString(),
    weekStartDate: new Date().toISOString().split('T')[0],
  },
  {
    id: '2',
    title: 'Daily Exercise',
    description: 'Go for a 30-minute walk or workout',
    category: 'Health',
    isCompleted: false,
    completedDates: [],
    createdAt: new Date().toISOString(),
    weekStartDate: new Date().toISOString().split('T')[0],
  },
];

export const getGoalsProcedure = protectedProcedure
  .query(async ({ ctx }) => {
    // In a real app, filter by user ID
    return mockGoals;
  });

export const createGoalProcedure = protectedProcedure
  .input(CreateGoalSchema)
  .mutation(async ({ input, ctx }) => {
    const newGoal: z.infer<typeof GoalSchema> = {
      id: Date.now().toString(),
      ...input,
      isCompleted: false,
      completedDates: [],
      createdAt: new Date().toISOString(),
    };
    
    mockGoals.push(newGoal);
    return newGoal;
  });

export const toggleGoalProcedure = protectedProcedure
  .input(z.object({ goalId: z.string() }))
  .mutation(async ({ input, ctx }) => {
    const today = new Date().toISOString().split('T')[0];
    
    const goalIndex = mockGoals.findIndex(goal => goal.id === input.goalId);
    if (goalIndex === -1) {
      throw new Error('Goal not found');
    }
    
    const goal = mockGoals[goalIndex];
    const isCurrentlyCompleted = goal.completedDates.includes(today);
    
    if (isCurrentlyCompleted) {
      goal.completedDates = goal.completedDates.filter(date => date !== today);
    } else {
      goal.completedDates.push(today);
    }
    
    goal.isCompleted = goal.completedDates.includes(today);
    mockGoals[goalIndex] = goal;
    
    return goal;
  });

export const getUserStatsProcedure = protectedProcedure
  .query(async ({ ctx }) => {
    const userGoals = mockGoals; // In real app, filter by user ID
    const totalCompleted = userGoals.reduce((sum, goal) => sum + goal.completedDates.length, 0);
    const totalPoints = totalCompleted * 10;
    
    // Calculate current streak
    const today = new Date();
    let currentStreak = 0;
    
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateString = checkDate.toISOString().split('T')[0];
      
      const dayGoals = userGoals.filter(goal => goal.completedDates.includes(dateString));
      if (dayGoals.length > 0) {
        currentStreak++;
      } else if (i > 0) {
        break;
      }
    }
    
    const calculateRank = (points: number) => {
      if (points >= 1000) return 'Diamond';
      if (points >= 500) return 'Platinum';
      if (points >= 200) return 'Gold';
      if (points >= 100) return 'Silver';
      return 'Bronze';
    };
    
    return {
      totalPoints,
      currentStreak,
      longestStreak: currentStreak, // Simplified for demo
      completedGoals: totalCompleted,
      rank: calculateRank(totalPoints),
      achievements: [], // Simplified for demo
    };
  });
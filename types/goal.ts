export interface Goal {
  id: string;
  title: string;
  description: string;
  category: LifeCategory;
  isCompleted: boolean;
  completedDates: string[];
  createdAt: string;
  weekStartDate: string;
}

export interface DailyProgress {
  date: string;
  completedGoals: string[];
  totalGoals: number;
}

export interface UserStats {
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  completedGoals: number;
  rank: UserRank;
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  pointsRequired: number;
  unlockedAt?: string;
  isUnlocked: boolean;
}

export type LifeCategory = 'Personal' | 'Inner Peace' | 'Health' | 'Family' | 'Career' | 'Fun';

export type UserRank = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';

export interface CategoryConfig {
  name: LifeCategory;
  color: string;
  gradient: string[];
  icon: string;
  description: string;
}
import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { Goal, DailyProgress, UserStats, Achievement, LifeCategory } from '@/types/goal';
import { ACHIEVEMENTS_DATA, MOTIVATIONAL_QUOTES } from '@/constants/categories';

const STORAGE_KEYS = {
  GOALS: 'goals',
  DAILY_PROGRESS: 'daily_progress',
  USER_STATS: 'user_stats'
};

export const [GoalStoreProvider, useGoalStore] = createContextHook(() => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [dailyProgress, setDailyProgress] = useState<DailyProgress[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    totalPoints: 0,
    currentStreak: 0,
    longestStreak: 0,
    completedGoals: 0,
    rank: 'Bronze',
    achievements: ACHIEVEMENTS_DATA.map(a => ({ ...a, isUnlocked: false }))
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [goalsData, progressData, statsData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.GOALS),
        AsyncStorage.getItem(STORAGE_KEYS.DAILY_PROGRESS),
        AsyncStorage.getItem(STORAGE_KEYS.USER_STATS)
      ]);

      if (goalsData) setGoals(JSON.parse(goalsData));
      if (progressData) setDailyProgress(JSON.parse(progressData));
      if (statsData) setUserStats(JSON.parse(statsData));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveData = useCallback(async (key: string, data: any) => {
    if (!key?.trim() || key.length > 100) return;
    if (!data) return;
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }, []);

  const updateDailyProgress = useCallback((updatedGoals: Goal[]) => {
    const today = new Date().toISOString().split('T')[0];
    const todayCompletedGoals = updatedGoals.filter(goal => 
      goal.completedDates.includes(today)
    ).map(goal => goal.id);

    const existingProgressIndex = dailyProgress.findIndex(p => p.date === today);
    const newProgress: DailyProgress = {
      date: today,
      completedGoals: todayCompletedGoals,
      totalGoals: updatedGoals.length
    };

    let updatedProgress;
    if (existingProgressIndex >= 0) {
      updatedProgress = [...dailyProgress];
      updatedProgress[existingProgressIndex] = newProgress;
    } else {
      updatedProgress = [...dailyProgress, newProgress];
    }

    setDailyProgress(updatedProgress);
    saveData(STORAGE_KEYS.DAILY_PROGRESS, updatedProgress);
  }, [dailyProgress, saveData]);

  const updateAchievements = useCallback((points: number, streak: number, completed: number): Achievement[] => {
    return userStats.achievements.map(achievement => {
      if (achievement.isUnlocked) return achievement;
      
      let shouldUnlock = false;
      switch (achievement.id) {
        case 'first_goal':
          shouldUnlock = completed > 0;
          break;
        case 'streak_starter':
          shouldUnlock = streak >= 7;
          break;
        case 'consistency_king':
          shouldUnlock = streak >= 30;
          break;
        case 'category_master':
          shouldUnlock = completed >= 10;
          break;
        default:
          shouldUnlock = points >= achievement.pointsRequired;
      }
      
      return {
        ...achievement,
        isUnlocked: shouldUnlock,
        unlockedAt: shouldUnlock ? new Date().toISOString() : undefined
      };
    });
  }, [userStats.achievements]);

  const updateUserStats = useCallback((updatedGoals: Goal[]) => {
    const totalCompleted = updatedGoals.reduce((sum, goal) => sum + goal.completedDates.length, 0);
    const totalPoints = totalCompleted * 10;
    const currentStreak = calculateCurrentStreak(updatedGoals);
    const longestStreak = Math.max(userStats.longestStreak, currentStreak);
    
    const rank = calculateRank(totalPoints);
    const achievements = updateAchievements(totalPoints, currentStreak, totalCompleted);

    const newStats: UserStats = {
      totalPoints,
      currentStreak,
      longestStreak,
      completedGoals: totalCompleted,
      rank,
      achievements
    };

    setUserStats(newStats);
    saveData(STORAGE_KEYS.USER_STATS, newStats);
  }, [userStats, saveData, updateAchievements]);

  const addGoal = useCallback((goal: Omit<Goal, 'id' | 'createdAt' | 'completedDates'>) => {
    const newGoal: Goal = {
      ...goal,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      completedDates: []
    };
    
    const updatedGoals = [...goals, newGoal];
    setGoals(updatedGoals);
    saveData(STORAGE_KEYS.GOALS, updatedGoals);
  }, [goals, saveData]);

  const toggleGoalCompletion = useCallback((goalId: string) => {
    const today = new Date().toISOString().split('T')[0];
    
    const updatedGoals = goals.map(goal => {
      if (goal.id === goalId) {
        const isCurrentlyCompleted = goal.completedDates.includes(today);
        const updatedDates = isCurrentlyCompleted
          ? goal.completedDates.filter(date => date !== today)
          : [...goal.completedDates, today];
        
        return {
          ...goal,
          completedDates: updatedDates,
          isCompleted: updatedDates.includes(today)
        };
      }
      return goal;
    });

    setGoals(updatedGoals);
    saveData(STORAGE_KEYS.GOALS, updatedGoals);
    updateDailyProgress(updatedGoals);
    updateUserStats(updatedGoals);
  }, [goals, saveData, updateDailyProgress, updateUserStats]);

  const calculateCurrentStreak = (updatedGoals: Goal[]): number => {
    const today = new Date();
    let streak = 0;
    
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateString = checkDate.toISOString().split('T')[0];
      
      const dayGoals = updatedGoals.filter(goal => goal.completedDates.includes(dateString));
      if (dayGoals.length > 0) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    
    return streak;
  };

  const calculateRank = (points: number) => {
    if (points >= 1000) return 'Diamond';
    if (points >= 500) return 'Platinum';
    if (points >= 200) return 'Gold';
    if (points >= 100) return 'Silver';
    return 'Bronze';
  };



  const getTodayProgress = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayGoals = goals.filter(goal => {
      const goalWeekStart = new Date(goal.weekStartDate);
      const goalWeekEnd = new Date(goalWeekStart);
      goalWeekEnd.setDate(goalWeekStart.getDate() + 6);
      const todayDate = new Date(today);
      return todayDate >= goalWeekStart && todayDate <= goalWeekEnd;
    });
    
    const completedToday = todayGoals.filter(goal => goal.completedDates.includes(today));
    
    return {
      completed: completedToday.length,
      total: todayGoals.length,
      percentage: todayGoals.length > 0 ? (completedToday.length / todayGoals.length) * 100 : 0
    };
  }, [goals]);

  const getRandomQuote = useCallback(() => {
    return MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
  }, []);

  const getGoalsByCategory = useCallback((category: LifeCategory) => {
    return goals.filter(goal => goal.category === category);
  }, [goals]);

  const getCurrentWeekGoals = useCallback(() => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    return goals.filter(goal => {
      const goalWeekStart = new Date(goal.weekStartDate);
      return goalWeekStart.getTime() === startOfWeek.getTime();
    });
  }, [goals]);

  return useMemo(() => ({
    goals,
    dailyProgress,
    userStats,
    isLoading,
    addGoal,
    toggleGoalCompletion,
    getTodayProgress,
    getRandomQuote,
    getGoalsByCategory,
    getCurrentWeekGoals
  }), [goals, dailyProgress, userStats, isLoading, addGoal, toggleGoalCompletion, getTodayProgress, getRandomQuote, getGoalsByCategory, getCurrentWeekGoals]);
});
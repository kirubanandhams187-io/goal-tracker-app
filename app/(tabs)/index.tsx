import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Target, 
  Flame, 
  Trophy, 
  TrendingUp,
  Calendar,
  Star,
  LogOut
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { LIFE_CATEGORIES, MOTIVATIONAL_QUOTES } from '@/constants/categories';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const router = useRouter();
  
  const goalsQuery = trpc.goals.getGoals.useQuery();
  const userStatsQuery = trpc.goals.getUserStats.useQuery();
  
  const todayProgress = useMemo(() => {
    if (!goalsQuery.data) return { completed: 0, total: 0, percentage: 0 };
    
    const today = new Date().toISOString().split('T')[0];
    const todayGoals = goalsQuery.data.filter(goal => {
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
  }, [goalsQuery.data]);
  
  const quote = useMemo(() => {
    return MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
  }, []);
  
  const isLoading = goalsQuery.isLoading || userStatsQuery.isLoading;
  const userStats = userStatsQuery.data || {
    totalPoints: 0,
    currentStreak: 0,
    completedGoals: 0,
    rank: 'Bronze'
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your goals...</Text>
      </View>
    );
  }

  const renderProgressCircle = (percentage: number, size: number = 120) => {
    const validPercentage = Math.max(0, Math.min(100, percentage || 0));
    const radius = (size - 20) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (validPercentage / 100) * circumference;

    return (
      <View style={[styles.progressCircle, { width: size, height: size }]}>
        <svg width={size} height={size} style={styles.svg}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#f3f4f6"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#6366f1"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <View style={styles.progressText}>
          <Text style={styles.progressPercentage}>{Math.round(validPercentage)}%</Text>
          <Text style={styles.progressLabel}>Today</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Good morning, {user?.name?.split(' ')[0] || 'User'}! 👋</Text>
              <Text style={styles.subtitle}>Ready to achieve your goals?</Text>
            </View>
            <TouchableOpacity onPress={signOut} style={styles.logoutButton}>
              <LogOut color="#fff" size={20} />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Today's Progress Widget */}
        <View style={styles.progressWidget}>
          <View style={styles.progressHeader}>
            <Text style={styles.widgetTitle}>Today&apos;s Progress</Text>
            <Calendar color="#6b7280" size={20} />
          </View>
          
          <View style={styles.progressContent}>
            {renderProgressCircle(todayProgress.percentage)}
            <View style={styles.progressStats}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{todayProgress.completed}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{todayProgress.total}</Text>
                <Text style={styles.statLabel}>Total Goals</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <LinearGradient
              colors={['#f59e0b', '#fbbf24']}
              style={styles.statGradient}
            >
              <Flame color="#fff" size={24} />
              <Text style={styles.statCardNumber}>{userStats.currentStreak}</Text>
              <Text style={styles.statCardLabel}>Day Streak</Text>
            </LinearGradient>
          </View>

          <View style={styles.statCard}>
            <LinearGradient
              colors={['#10b981', '#6ee7b7']}
              style={styles.statGradient}
            >
              <Trophy color="#fff" size={24} />
              <Text style={styles.statCardNumber}>{userStats.totalPoints}</Text>
              <Text style={styles.statCardLabel}>Total Points</Text>
            </LinearGradient>
          </View>

          <View style={styles.statCard}>
            <LinearGradient
              colors={['#ec4899', '#f472b6']}
              style={styles.statGradient}
            >
              <Star color="#fff" size={24} />
              <Text style={styles.statCardNumber}>{userStats.rank}</Text>
              <Text style={styles.statCardLabel}>Current Rank</Text>
            </LinearGradient>
          </View>

          <View style={styles.statCard}>
            <LinearGradient
              colors={['#06b6d4', '#67e8f9']}
              style={styles.statGradient}
            >
              <TrendingUp color="#fff" size={24} />
              <Text style={styles.statCardNumber}>{userStats.completedGoals}</Text>
              <Text style={styles.statCardLabel}>Completed</Text>
            </LinearGradient>
          </View>
        </View>

        {/* Motivational Quote */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>&quot;{quote}&quot;</Text>
          <View style={styles.quoteDivider} />
          <Text style={styles.quoteAuthor}>Daily Motivation</Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/goals')}
          >
            <LinearGradient
              colors={['#6366f1', '#8b5cf6']}
              style={styles.actionGradient}
            >
              <Target color="#fff" size={24} />
              <Text style={styles.actionText}>Add New Goal</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/achievements')}
          >
            <LinearGradient
              colors={['#ef4444', '#f87171']}
              style={styles.actionGradient}
            >
              <Trophy color="#fff" size={24} />
              <Text style={styles.actionText}>View Achievements</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Categories Overview */}
        <View style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>Life Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categoriesContainer}>
              {LIFE_CATEGORIES.map((category) => {
                const categoryGoals = goalsQuery.data?.filter(goal => goal.category === category.name) || [];
                return (
                  <TouchableOpacity 
                    key={category.name} 
                    style={styles.categoryCard}
                    onPress={() => router.push('/(tabs)/goals')}
                  >
                    <LinearGradient
                      colors={category.gradient as [string, string, ...string[]]}
                      style={styles.categoryGradient}
                    >
                      <Text style={styles.categoryIcon}>
                        {category.name === 'Personal' && '👤'}
                        {category.name === 'Inner Peace' && '🧘'}
                        {category.name === 'Health' && '💪'}
                        {category.name === 'Family' && '👨‍👩‍👧‍👦'}
                        {category.name === 'Career' && '💼'}
                        {category.name === 'Fun' && '🎉'}
                      </Text>
                      <Text style={styles.categoryName}>{category.name}</Text>
                      <Text style={styles.categoryCount}>{categoryGoals.length} goals</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#e0e7ff',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  progressWidget: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  widgetTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  progressContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressCircle: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  svg: {
    position: 'absolute',
  },
  progressText: {
    alignItems: 'center',
  },
  progressPercentage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  progressLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  progressStats: {
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    marginVertical: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
  },
  statCardNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  statCardLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  quoteCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  quoteText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#374151',
    textAlign: 'center',
    lineHeight: 24,
  },
  quoteDivider: {
    height: 2,
    backgroundColor: '#e5e7eb',
    marginVertical: 16,
    width: 40,
    alignSelf: 'center',
  },
  quoteAuthor: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '600',
  },
  quickActions: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  actionButton: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 12,
  },
  categoriesSection: {
    marginBottom: 40,
  },
  categoriesContainer: {
    flexDirection: 'row',
    paddingRight: 20,
  },
  categoryCard: {
    marginRight: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryGradient: {
    width: 120,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  logoutButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  categoryCount: {
    fontSize: 10,
    color: '#fff',
    opacity: 0.8,
    marginTop: 2,
  },
});
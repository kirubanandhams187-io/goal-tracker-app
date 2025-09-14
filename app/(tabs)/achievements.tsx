import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Trophy, 
  Star, 
  Crown,
  Target,
  Calendar,
  Flame,
  Lock
} from 'lucide-react-native';
import { useGoalStore } from '@/hooks/useGoalStore';

export default function AchievementsScreen() {

  const insets = useSafeAreaInsets();
  const { userStats } = useGoalStore();

  const getAchievementIcon = (iconName: string, isUnlocked: boolean) => {
    const color = isUnlocked ? '#fff' : '#9ca3af';
    const size = 32;

    switch (iconName) {
      case 'target':
        return <Target color={color} size={size} />;
      case 'calendar':
        return <Calendar color={color} size={size} />;
      case 'flame':
        return <Flame color={color} size={size} />;
      case 'star':
        return <Star color={color} size={size} />;
      case 'crown':
        return <Crown color={color} size={size} />;
      default:
        return <Trophy color={color} size={size} />;
    }
  };

  const getRankColor = (rank: string) => {
    switch (rank) {
      case 'Bronze':
        return ['#cd7f32', '#e6a85c'];
      case 'Silver':
        return ['#c0c0c0', '#e8e8e8'];
      case 'Gold':
        return ['#ffd700', '#ffed4e'];
      case 'Platinum':
        return ['#e5e4e2', '#f5f5f5'];
      case 'Diamond':
        return ['#b9f2ff', '#87ceeb'];
      default:
        return ['#cd7f32', '#e6a85c'];
    }
  };

  const unlockedAchievements = userStats.achievements.filter(a => a.isUnlocked);
  const lockedAchievements = userStats.achievements.filter(a => !a.isUnlocked);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Achievements</Text>
          <Text style={styles.headerSubtitle}>
            {unlockedAchievements.length} of {userStats.achievements.length} unlocked
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Current Rank */}
        <View style={styles.rankSection}>
          <Text style={styles.sectionTitle}>Current Rank</Text>
          <View style={styles.rankCard}>
            <LinearGradient
              colors={getRankColor(userStats.rank) as [string, string, ...string[]]}
              style={styles.rankGradient}
            >
              <Crown color="#fff" size={48} />
              <Text style={styles.rankTitle}>{userStats.rank}</Text>
              <Text style={styles.rankPoints}>{userStats.totalPoints} Points</Text>
            </LinearGradient>
          </View>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Your Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <LinearGradient
                colors={['#f59e0b', '#fbbf24']}
                style={styles.statGradient}
              >
                <Flame color="#fff" size={24} />
                <Text style={styles.statNumber}>{userStats.currentStreak}</Text>
                <Text style={styles.statLabel}>Current Streak</Text>
              </LinearGradient>
            </View>

            <View style={styles.statItem}>
              <LinearGradient
                colors={['#10b981', '#6ee7b7']}
                style={styles.statGradient}
              >
                <Target color="#fff" size={24} />
                <Text style={styles.statNumber}>{userStats.completedGoals}</Text>
                <Text style={styles.statLabel}>Goals Completed</Text>
              </LinearGradient>
            </View>

            <View style={styles.statItem}>
              <LinearGradient
                colors={['#ec4899', '#f472b6']}
                style={styles.statGradient}
              >
                <Star color="#fff" size={24} />
                <Text style={styles.statNumber}>{userStats.longestStreak}</Text>
                <Text style={styles.statLabel}>Longest Streak</Text>
              </LinearGradient>
            </View>

            <View style={styles.statItem}>
              <LinearGradient
                colors={['#6366f1', '#8b5cf6']}
                style={styles.statGradient}
              >
                <Trophy color="#fff" size={24} />
                <Text style={styles.statNumber}>{unlockedAchievements.length}</Text>
                <Text style={styles.statLabel}>Achievements</Text>
              </LinearGradient>
            </View>
          </View>
        </View>

        {/* Unlocked Achievements */}
        {unlockedAchievements.length > 0 && (
          <View style={styles.achievementsSection}>
            <Text style={styles.sectionTitle}>Unlocked Achievements</Text>
            {unlockedAchievements.map((achievement) => (
              <View key={achievement.id} style={styles.achievementCard}>
                <LinearGradient
                  colors={['#10b981', '#6ee7b7']}
                  style={styles.achievementGradient}
                >
                  <View style={styles.achievementIcon}>
                    {getAchievementIcon(achievement.icon, true)}
                  </View>
                  <View style={styles.achievementContent}>
                    <Text style={styles.achievementTitle}>{achievement.title}</Text>
                    <Text style={styles.achievementDescription}>
                      {achievement.description}
                    </Text>
                    {achievement.unlockedAt && (
                      <Text style={styles.achievementDate}>
                        Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                      </Text>
                    )}
                  </View>
                </LinearGradient>
              </View>
            ))}
          </View>
        )}

        {/* Locked Achievements */}
        {lockedAchievements.length > 0 && (
          <View style={styles.achievementsSection}>
            <Text style={styles.sectionTitle}>Locked Achievements</Text>
            {lockedAchievements.map((achievement) => (
              <View key={achievement.id} style={styles.achievementCard}>
                <View style={styles.lockedAchievementGradient}>
                  <View style={styles.achievementIcon}>
                    <Lock color="#9ca3af" size={32} />
                  </View>
                  <View style={styles.achievementContent}>
                    <Text style={styles.lockedAchievementTitle}>{achievement.title}</Text>
                    <Text style={styles.lockedAchievementDescription}>
                      {achievement.description}
                    </Text>
                    <Text style={styles.achievementRequirement}>
                      {achievement.pointsRequired > 0 
                        ? `Requires ${achievement.pointsRequired} points`
                        : 'Complete the requirement to unlock'
                      }
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Progress to Next Rank */}
        <View style={styles.progressSection}>
          <Text style={styles.sectionTitle}>Progress to Next Rank</Text>
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.currentRankText}>Current: {userStats.rank}</Text>
              <Text style={styles.nextRankText}>
                Next: {userStats.rank === 'Diamond' ? 'Max Rank!' : 
                       userStats.rank === 'Platinum' ? 'Diamond' :
                       userStats.rank === 'Gold' ? 'Platinum' :
                       userStats.rank === 'Silver' ? 'Gold' : 'Silver'}
              </Text>
            </View>
            
            {userStats.rank !== 'Diamond' && (
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <LinearGradient
                    colors={['#6366f1', '#8b5cf6']}
                    style={[
                      styles.progressFill,
                      { 
                        width: `${Math.min(
                          (userStats.totalPoints % 
                            (userStats.rank === 'Bronze' ? 100 :
                             userStats.rank === 'Silver' ? 200 :
                             userStats.rank === 'Gold' ? 500 : 1000)) / 
                          (userStats.rank === 'Bronze' ? 100 :
                           userStats.rank === 'Silver' ? 200 :
                           userStats.rank === 'Gold' ? 500 : 1000) * 100, 100
                        )}%` 
                      }
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>
                  {userStats.totalPoints} / {
                    userStats.rank === 'Bronze' ? 100 :
                    userStats.rank === 'Silver' ? 200 :
                    userStats.rank === 'Gold' ? 500 : 1000
                  } points
                </Text>
              </View>
            )}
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
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e0e7ff',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  rankSection: {
    marginBottom: 32,
  },
  rankCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  rankGradient: {
    padding: 32,
    alignItems: 'center',
  },
  rankTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
    marginBottom: 8,
  },
  rankPoints: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
  },
  statsSection: {
    marginBottom: 32,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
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
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
    textAlign: 'center',
  },
  achievementsSection: {
    marginBottom: 32,
  },
  achievementCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  achievementGradient: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  lockedAchievementGradient: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  achievementIcon: {
    marginRight: 16,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 14,
    color: '#e0f2fe',
    marginBottom: 4,
  },
  achievementDate: {
    fontSize: 12,
    color: '#e0f2fe',
    opacity: 0.8,
  },
  lockedAchievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6b7280',
    marginBottom: 4,
  },
  lockedAchievementDescription: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 4,
  },
  achievementRequirement: {
    fontSize: 12,
    color: '#6366f1',
    fontWeight: '600',
  },
  progressSection: {
    marginBottom: 40,
  },
  progressCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  currentRankText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
  },
  nextRankText: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
  },
  progressBarContainer: {
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
});
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Plus, 
  Target, 
  Check,
  X,
  Calendar
} from 'lucide-react-native';
import { useGoalStore } from '@/hooks/useGoalStore';
import { LIFE_CATEGORIES } from '@/constants/categories';
import { LifeCategory } from '@/types/goal';

export default function GoalsScreen() {
  const insets = useSafeAreaInsets();
  const { 
    addGoal, 
    toggleGoalCompletion, 
    getCurrentWeekGoals,
    getGoalsByCategory 
  } = useGoalStore();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<LifeCategory>('Personal');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDescription, setGoalDescription] = useState('');

  const currentWeekGoals = getCurrentWeekGoals();
  const today = new Date().toISOString().split('T')[0];

  const handleAddGoal = () => {
    if (!goalTitle.trim()) {
      console.log('Error: Please enter a goal title');
      return;
    }

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    addGoal({
      title: goalTitle.trim(),
      description: goalDescription.trim(),
      category: selectedCategory,
      isCompleted: false,
      weekStartDate: startOfWeek.toISOString()
    });

    setGoalTitle('');
    setGoalDescription('');
    setShowAddModal(false);
  };

  const renderGoalCard = (goal: any) => {
    const category = LIFE_CATEGORIES.find(cat => cat.name === goal.category);
    const isCompletedToday = goal.completedDates.includes(today);
    
    return (
      <TouchableOpacity
        key={goal.id}
        style={styles.goalCard}
        onPress={() => toggleGoalCompletion(goal.id)}
      >
        <LinearGradient
          colors={isCompletedToday ? ['#10b981', '#6ee7b7'] : ['#fff', '#fff']}
          style={styles.goalGradient}
        >
          <View style={styles.goalHeader}>
            <View style={styles.goalInfo}>
              <View 
                style={[
                  styles.categoryDot, 
                  { backgroundColor: category?.color || '#6b7280' }
                ]} 
              />
              <Text style={styles.categoryLabel}>{goal.category}</Text>
            </View>
            <View style={[
              styles.checkButton,
              { backgroundColor: isCompletedToday ? '#fff' : '#f3f4f6' }
            ]}>
              {isCompletedToday && <Check color="#10b981" size={16} />}
            </View>
          </View>
          
          <Text style={[
            styles.goalTitle,
            { color: isCompletedToday ? '#fff' : '#1f2937' }
          ]}>
            {goal.title}
          </Text>
          
          {goal.description && (
            <Text style={[
              styles.goalDescription,
              { color: isCompletedToday ? '#e0f2fe' : '#6b7280' }
            ]}>
              {goal.description}
            </Text>
          )}
          
          <View style={styles.goalStats}>
            <Text style={[
              styles.streakText,
              { color: isCompletedToday ? '#fff' : '#6b7280' }
            ]}>
              Completed {goal.completedDates.length} times
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>My Goals</Text>
          <Text style={styles.headerSubtitle}>
            {currentWeekGoals.length} goals this week
          </Text>
        </View>
        
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Plus color="#6366f1" size={24} />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Current Week Goals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Calendar color="#6b7280" size={20} />
            <Text style={styles.sectionTitle}>This Week&apos;s Goals</Text>
          </View>
          
          {currentWeekGoals.length > 0 ? (
            currentWeekGoals.map(renderGoalCard)
          ) : (
            <View style={styles.emptyState}>
              <Target color="#d1d5db" size={48} />
              <Text style={styles.emptyTitle}>No goals for this week</Text>
              <Text style={styles.emptyDescription}>
                Add some goals to get started on your journey!
              </Text>
            </View>
          )}
        </View>

        {/* Goals by Category */}
        {LIFE_CATEGORIES.map((category) => {
          const categoryGoals = getGoalsByCategory(category.name);
          if (categoryGoals.length === 0) return null;

          return (
            <View key={category.name} style={styles.section}>
              <View style={styles.sectionHeader}>
                <View 
                  style={[styles.categoryDot, { backgroundColor: category.color }]} 
                />
                <Text style={styles.sectionTitle}>{category.name}</Text>
                <Text style={styles.goalCount}>({categoryGoals.length})</Text>
              </View>
              
              {categoryGoals.map(renderGoalCard)}
            </View>
          );
        })}
      </ScrollView>

      {/* Add Goal Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowAddModal(false)}
              style={styles.modalCloseButton}
            >
              <X color="#6b7280" size={24} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add New Goal</Text>
            <TouchableOpacity
              onPress={handleAddGoal}
              style={styles.modalSaveButton}
            >
              <Text style={styles.modalSaveText}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Goal Title</Text>
              <TextInput
                style={styles.textInput}
                value={goalTitle}
                onChangeText={setGoalTitle}
                placeholder="Enter your goal..."
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description (Optional)</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={goalDescription}
                onChangeText={setGoalDescription}
                placeholder="Add more details about your goal..."
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.categorySelector}>
                  {LIFE_CATEGORIES.map((category) => (
                    <TouchableOpacity
                      key={category.name}
                      style={[
                        styles.categoryOption,
                        selectedCategory === category.name && styles.selectedCategory
                      ]}
                      onPress={() => setSelectedCategory(category.name)}
                    >
                      <LinearGradient
                        colors={selectedCategory === category.name ? (category.gradient as [string, string, ...string[]]) : ['#f9fafb', '#f9fafb']}
                        style={styles.categoryOptionGradient}
                      >
                        <Text style={styles.categoryOptionIcon}>
                          {category.name === 'Personal' && '👤'}
                          {category.name === 'Inner Peace' && '🧘'}
                          {category.name === 'Health' && '💪'}
                          {category.name === 'Family' && '👨‍👩‍👧‍👦'}
                          {category.name === 'Career' && '💼'}
                          {category.name === 'Fun' && '🎉'}
                        </Text>
                        <Text style={[
                          styles.categoryOptionText,
                          { color: selectedCategory === category.name ? '#fff' : '#374151' }
                        ]}>
                          {category.name}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerContent: {
    flex: 1,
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
  addButton: {
    backgroundColor: '#fff',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginLeft: 8,
  },
  goalCount: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 4,
  },
  goalCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  goalGradient: {
    padding: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  goalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  categoryLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
  checkButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  goalDescription: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  goalStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streakText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  modalSaveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#6366f1',
    borderRadius: 8,
  },
  modalSaveText: {
    color: '#fff',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1f2937',
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categorySelector: {
    flexDirection: 'row',
    paddingRight: 20,
  },
  categoryOption: {
    marginRight: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  selectedCategory: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryOptionGradient: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    minWidth: 80,
  },
  categoryOptionIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  categoryOptionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
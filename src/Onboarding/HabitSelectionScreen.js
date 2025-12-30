import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/FontAwesome6';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ThemeContext} from '../../theme';

const {width} = Dimensions.get('window');

const HabitSelectionScreen = ({navigation}) => {
  const {theme} = React.useContext(ThemeContext);
  const [selectedHabits, setSelectedHabits] = useState([]);

  const habitOptions = [
    {
      id: 1,
      title: 'Exercise',
      icon: 'dumbbell',
      color: '#FF6B6B',
      category: 'Health',
    },
    {
      id: 2,
      title: 'Reading Book',
      icon: 'book-bookmark',
      color: '#4ECDC4',
      category: 'Learning',
    },
    {
      id: 3,
      title: 'Write Diary',
      icon: 'pen',
      color: '#FFE66D',
      category: 'Reflection',
    },
    {
      id: 4,
      title: 'Meditation',
      icon: 'om',
      color: '#A8E6CF',
      category: 'Mindfulness',
    },
    {
      id: 5,
      title: 'Drink Water',
      icon: 'glass-water',
      color: '#95E1D3',
      category: 'Health',
    },
    {
      id: 6,
      title: 'Learn Language',
      icon: 'language',
      color: '#F38181',
      category: 'Learning',
    },
  ];

  const toggleHabit = habitId => {
    setSelectedHabits(prev =>
      prev.includes(habitId)
        ? prev.filter(id => id !== habitId)
        : [...prev, habitId],
    );
  };

  const handleContinue = async () => {
    if (selectedHabits.length === 0) {
      // If no habits selected, just continue
      await AsyncStorage.setItem('onboardingCompleted', 'true');
      navigation.replace('BottomStack');
      return;
    }

    // Create initial habits from selection
    const initialHabits = selectedHabits.map(habitId => {
      const habit = habitOptions.find(h => h.id === habitId);
      return {
        id: Math.random() * 1000,
        title: habit.title,
        icon_name: habit.icon,
        icon_color: habit.color,
        donePercent: 0,
        markedDates: [],
        selectedPlan: 'Everyday',
        percentByMonth: {},
      };
    });

    // Save to AsyncStorage
    await AsyncStorage.setItem('allTracks', JSON.stringify(initialHabits));
    await AsyncStorage.setItem('onboardingCompleted', 'true');
    navigation.replace('BottomStack');
  };

  const renderHabitCard = ({item}) => {
    const isSelected = selectedHabits.includes(item.id);
    return (
      <TouchableOpacity
        style={[
          styles.habitCard,
          isSelected && styles.habitCardSelected,
          {backgroundColor: isSelected ? item.color : '#FFFFFF'},
        ]}
        onPress={() => toggleHabit(item.id)}>
        <View style={styles.habitIconContainer}>
          <Icon
            name={item.icon}
            size={40}
            color={isSelected ? '#FFFFFF' : item.color}
          />
        </View>
        <Text
          style={[
            styles.habitTitle,
            {color: isSelected ? '#FFFFFF' : '#1A1A1A'},
          ]}>
          {item.title}
        </Text>
        {isSelected && (
          <View style={styles.checkIcon}>
            <Icon name="check" size={20} color="#FFFFFF" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient
      colors={['#E8D5FF', '#FFFFFF']}
      style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          Choose first habit you want to build
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}>
        <FlatList
          data={habitOptions}
          renderItem={renderHabitCard}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          scrollEnabled={false}
          contentContainerStyle={styles.habitsGrid}
        />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            selectedHabits.length === 0 && styles.continueButtonDisabled,
          ]}
          onPress={handleContinue}>
          <Text style={styles.continueButtonText}>
            {selectedHabits.length > 0
              ? `Continue with ${selectedHabits.length} habit${selectedHabits.length > 1 ? 's' : ''}`
              : 'Skip for now'}
          </Text>
          <Icon name="arrow-right" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  habitsGrid: {
    paddingBottom: 20,
  },
  habitCard: {
    width: (width - 60) / 2,
    aspectRatio: 1,
    borderRadius: 20,
    margin: 10,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  habitCardSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  habitIconContainer: {
    marginBottom: 12,
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  checkIcon: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8950f2',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
    justifyContent: 'center',
    gap: 10,
  },
  continueButtonDisabled: {
    opacity: 0.6,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default HabitSelectionScreen;


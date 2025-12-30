import React, {useContext, useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome6';
import {ThemeContext} from '../../theme';
import {Appbar} from 'react-native-paper';
import {format, isToday} from 'date-fns';
import LoaderScreen from '../Components/LoaderScreen';

const TodayScreen = props => {
  const {theme} = useContext(ThemeContext);
  const [habits, setHabits] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [filter, setFilter] = useState('In progress');
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadHabits();
    }, [props]),
  );

  const loadHabits = async () => {
    try {
      const allTracks = await AsyncStorage.getItem('allTracks');
      if (allTracks) {
        const tracks = JSON.parse(allTracks);
        setHabits(tracks);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const getDateRange = () => {
    const dates = [];
    const today = new Date();
    for (let i = -3; i <= 3; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const getHabitsByTime = () => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const filtered = habits.filter(habit => {
      const isMarked = habit.markedDates?.includes(dateStr);
      if (filter === 'Completed') return isMarked;
      if (filter === 'In progress') return !isMarked;
      return true;
    });

    // Group by time (simplified - you can add time property to habits)
    return {
      anytime: filtered,
      morning: [],
      afternoon: [],
      evening: [],
    };
  };

  const toggleHabit = async habit => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const updatedHabits = habits.map(h => {
      if (h.id === habit.id) {
        const markedDates = h.markedDates || [];
        const index = markedDates.indexOf(dateStr);
        if (index > -1) {
          markedDates.splice(index, 1);
        } else {
          markedDates.push(dateStr);
        }
        return {...h, markedDates};
      }
      return h;
    });

    setHabits(updatedHabits);
    await AsyncStorage.setItem('allTracks', JSON.stringify(updatedHabits));
  };

  const renderHabitCard = (habit, section) => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const isCompleted = habit.markedDates?.includes(dateStr);
    const progress = habit.percentByMonth?.[selectedDate.getMonth() + 1] || 0;

    return (
      <TouchableOpacity
        key={habit.id}
        style={[
          styles.habitCard,
          {
            backgroundColor: theme.values.colors.sectionsBackground,
          },
        ]}
        onPress={() => toggleHabit(habit)}>
        <View style={styles.habitCardContent}>
          <View
            style={[
              styles.habitIconContainer,
              {backgroundColor: `${habit.icon_color}20`},
            ]}>
            <Icon
              name={habit.icon_name || 'circle'}
              color={habit.icon_color || theme.values.colors.highlight}
              size={24}
            />
          </View>
          <View style={styles.habitInfo}>
            <Text
              style={[styles.habitTitle, {color: theme.values.colors.text}]}>
              {habit.title}
            </Text>
            <Text
              style={[
                styles.habitSubtitle,
                {color: theme.values.colors.text, opacity: 0.6},
              ]}>
              {section === 'anytime' ? 'Do anytime' : section}
            </Text>
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  {
                    width: `${progress}%`,
                    backgroundColor: habit.icon_color || theme.values.colors.highlight,
                  },
                ]}
              />
            </View>
            <Text
              style={[
                styles.progressText,
                {color: theme.values.colors.text, opacity: 0.7},
              ]}>
              {progress}/100
            </Text>
          </View>
          <View
            style={[
              styles.checkbox,
              isCompleted && {
                backgroundColor: habit.icon_color || theme.values.colors.highlight,
              },
            ]}>
            {isCompleted && (
              <Icon name="check" size={16} color="#FFFFFF" />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <LoaderScreen text="Loading..." />;
  }

  const habitsByTime = getHabitsByTime();
  const dateRange = getDateRange();

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: theme.values.colors.background},
      ]}>
      <Appbar.Header
        style={{backgroundColor: theme.values.colors.tabBackground}}>
        <Appbar.Content
          titleStyle={{fontSize: 20, fontWeight: 'bold'}}
          color={theme.values.colors.text}
          title="Today"
        />
      </Appbar.Header>

      <ScrollView style={styles.scrollView}>
        {/* Date Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.dateSelector}
          contentContainerStyle={styles.dateSelectorContent}>
          {dateRange.map((date, index) => {
            const dateStr = format(date, 'yyyy-MM-dd');
            const isSelected = format(selectedDate, 'yyyy-MM-dd') === dateStr;
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dateButton,
                  isSelected && styles.dateButtonSelected,
                  isSelected && {
                    backgroundColor: theme.values.colors.highlight,
                  },
                ]}
                onPress={() => setSelectedDate(date)}>
                <Text
                  style={[
                    styles.dateDay,
                    isSelected && {color: '#FFFFFF'},
                    !isSelected && {color: theme.values.colors.text},
                  ]}>
                  {format(date, 'EEE')}
                </Text>
                <Text
                  style={[
                    styles.dateNumber,
                    isSelected && {color: '#FFFFFF'},
                    !isSelected && {color: theme.values.colors.text},
                  ]}>
                  {format(date, 'd')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          {['In progress', 'Completed', 'Overdue'].map(filterOption => (
            <TouchableOpacity
              key={filterOption}
              style={[
                styles.filterTab,
                filter === filterOption && styles.filterTabActive,
                filter === filterOption && {
                  backgroundColor: theme.values.colors.highlight,
                },
              ]}
              onPress={() => setFilter(filterOption)}>
              <Text
                style={[
                  styles.filterTabText,
                  filter === filterOption && {color: '#FFFFFF'},
                  filter !== filterOption && {color: theme.values.colors.text},
                ]}>
                {filterOption}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Habits by Time */}
        {habitsByTime.anytime.length > 0 && (
          <View style={styles.section}>
            <Text
              style={[
                styles.sectionTitle,
                {color: theme.values.colors.text},
              ]}>
              Do anytime
            </Text>
            {habitsByTime.anytime.map(habit =>
              renderHabitCard(habit, 'anytime'),
            )}
          </View>
        )}

        {habitsByTime.morning.length > 0 && (
          <View style={styles.section}>
            <Text
              style={[
                styles.sectionTitle,
                {color: theme.values.colors.text},
              ]}>
              Morning
            </Text>
            {habitsByTime.morning.map(habit =>
              renderHabitCard(habit, 'morning'),
            )}
          </View>
        )}

        {habitsByTime.afternoon.length > 0 && (
          <View style={styles.section}>
            <Text
              style={[
                styles.sectionTitle,
                {color: theme.values.colors.text},
              ]}>
              Afternoon
            </Text>
            {habitsByTime.afternoon.map(habit =>
              renderHabitCard(habit, 'afternoon'),
            )}
          </View>
        )}

        {habitsByTime.evening.length > 0 && (
          <View style={styles.section}>
            <Text
              style={[
                styles.sectionTitle,
                {color: theme.values.colors.text},
              ]}>
              Evening
            </Text>
            {habitsByTime.evening.map(habit =>
              renderHabitCard(habit, 'evening'),
            )}
          </View>
        )}

        {habits.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, {color: theme.values.colors.text}]}>
              No habits yet. Add one to get started!
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  dateSelector: {
    marginVertical: 20,
  },
  dateSelectorContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  dateButton: {
    width: 60,
    height: 70,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  dateButtonSelected: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateDay: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  dateNumber: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  filterTabActive: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  habitCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  habitCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  habitIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  habitInfo: {
    flex: 1,
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  habitSubtitle: {
    fontSize: 12,
    marginBottom: 8,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
});

export default TodayScreen;


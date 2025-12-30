import {Animated, ScrollView, StyleSheet, Text, View} from 'react-native';
import React, {useContext, useState, useEffect} from 'react';
import TrackCHart from './chart';
import BannerAdContainer from '../Ads/BannerAd';
import {ThemeContext} from '../../theme';
import StatsAnimation from '../Animations/StatsAnimation';
import {useFocusEffect} from '@react-navigation/native';
import {Appbar} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/FontAwesome6';

const Reports = props => {
  const {theme} = useContext(ThemeContext);
  const [showAnimation, setShowAnimation] = React.useState(false);
  const fadeAnimation = useState(new Animated.Value(1))[0];
  const [stats, setStats] = useState({
    streak: 0,
    progress: 0,
    totalPerfectDays: 0,
    averageDaily: 0,
    habitCompletionRate: 0,
    totalHabits: 0,
  });

  useFocusEffect(
    React.useCallback(() => {
      loadStats();
      setShowAnimation(true);
      fadeAnimation.setValue(1);
      Animated.timing(fadeAnimation, {
        toValue: 0.2,
        duration: 1000,
        useNativeDriver: true,
      }).start(() => {
        setShowAnimation(false);
      });
    }, [props]),
  );

  const loadStats = async () => {
    try {
      const allTracks = await AsyncStorage.getItem('allTracks');
      if (allTracks) {
        const tracks = JSON.parse(allTracks);
        const date = new Date();
        const currentMonth = date.getMonth() + 1;
        
        // Calculate stats
        let totalProgress = 0;
        let completedHabits = 0;
        let totalPerfectDays = 0;
        let totalDays = 0;
        let totalMarkedDays = 0;
        const markedDatesSet = new Set();

        tracks.forEach(track => {
          const currPercent = track?.percentByMonth?.[currentMonth] ?? 0;
          totalProgress += currPercent;
          
          if (currPercent === 100) {
            completedHabits++;
          }

          // Count marked dates
          if (track.markedDates) {
            track.markedDates.forEach(dateStr => {
              markedDatesSet.add(dateStr);
              totalMarkedDays++;
            });
          }
        });

        const avgProgress = tracks.length > 0 ? totalProgress / tracks.length : 0;
        const completionRate = tracks.length > 0 ? (completedHabits / tracks.length) * 100 : 0;
        totalPerfectDays = markedDatesSet.size;
        const averageDaily = tracks.length > 0 ? totalMarkedDays / tracks.length : 0;

        // Calculate streak (simplified)
        let currentStreak = 0;
        const today = new Date();
        for (let i = 0; i < 30; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(today.getDate() - i);
          const dateStr = checkDate.toISOString().split('T')[0];
          if (markedDatesSet.has(dateStr)) {
            currentStreak++;
          } else if (i > 0) {
            break;
          }
        }

        setStats({
          streak: currentStreak,
          progress: Math.round(avgProgress),
          totalPerfectDays,
          averageDaily: Math.round(averageDaily * 10) / 10,
          habitCompletionRate: Math.round(completionRate),
          totalHabits: tracks.length,
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <View style={{flex: 1, backgroundColor: theme.values.colors.background}}>
      <Appbar.Header
        style={{backgroundColor: theme.values.colors.tabBackground}}>
        <Appbar.Content
          titleStyle={{fontSize: 20, fontWeight: 'bold'}}
          color={theme.values.colors.text}
          title="Statistics"
        />
      </Appbar.Header>
      <ScrollView style={{flex: 1}} contentContainerStyle={{padding: 20}}>
        {/* Streak Card */}
        <View
          style={{
            backgroundColor: theme.values.colors.sectionsBackground,
            borderRadius: 20,
            padding: 24,
            marginBottom: 20,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View style={{flex: 1}}>
            <Text
              style={{
                fontSize: 14,
                color: theme.values.colors.text,
                opacity: 0.7,
                marginBottom: 8,
              }}>
              Streak
            </Text>
            <Text
              style={{
                fontSize: 36,
                fontWeight: 'bold',
                color: '#8950f2',
                marginBottom: 4,
              }}>
              {stats.streak} days
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: theme.values.colors.text,
                opacity: 0.7,
              }}>
              Your current streak
            </Text>
          </View>
          <View>
            <Icon name="fire" size={40} color="#FF6B6B" />
          </View>
        </View>

        {/* Progress Card */}
        <View
          style={{
            backgroundColor: theme.values.colors.sectionsBackground,
            borderRadius: 20,
            padding: 24,
            marginBottom: 20,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View style={{flex: 1}}>
            <Text
              style={{
                fontSize: 14,
                color: theme.values.colors.text,
                opacity: 0.7,
                marginBottom: 8,
              }}>
              Progress
            </Text>
            <Text
              style={{
                fontSize: 36,
                fontWeight: 'bold',
                color: '#8950f2',
                marginBottom: 4,
              }}>
              {stats.progress}%
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: theme.values.colors.text,
                opacity: 0.7,
              }}>
              Plan for {new Date().getFullYear()}
            </Text>
          </View>
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              borderWidth: 8,
              borderColor: '#8950f2',
              borderRightColor: 'transparent',
              borderBottomColor: 'transparent',
              transform: [{rotate: '-45deg'}],
            }}
          />
        </View>

        {/* Summary Cards */}
        <View style={{flexDirection: 'row', gap: 12, marginBottom: 20}}>
          <View
            style={{
              flex: 1,
              backgroundColor: theme.values.colors.sectionsBackground,
              borderRadius: 16,
              padding: 20,
            }}>
            <Text
              style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: theme.values.colors.text,
                marginBottom: 8,
              }}>
              {stats.totalPerfectDays}
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: theme.values.colors.text,
                opacity: 0.7,
                marginBottom: 8,
              }}>
              Total perfect days
            </Text>
            <View
              style={{
                height: 4,
                backgroundColor: theme.values.colors.background,
                borderRadius: 2,
                overflow: 'hidden',
              }}>
              <View
                style={{
                  height: '100%',
                  width: `${Math.min((stats.totalPerfectDays / 30) * 100, 100)}%`,
                  backgroundColor: '#FF6B9D',
                  borderRadius: 2,
                }}
              />
            </View>
          </View>

          <View
            style={{
              flex: 1,
              backgroundColor: theme.values.colors.sectionsBackground,
              borderRadius: 16,
              padding: 20,
            }}>
            <Text
              style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: theme.values.colors.text,
                marginBottom: 8,
              }}>
              {stats.averageDaily}
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: theme.values.colors.text,
                opacity: 0.7,
                marginBottom: 8,
              }}>
              Average per daily
            </Text>
            <View style={{flexDirection: 'row', gap: 4}}>
              {[1, 2, 3, 4].map((_, index) => (
                <View
                  key={index}
                  style={{
                    flex: 1,
                    height: 20,
                    backgroundColor:
                      index < Math.round(stats.averageDaily / 2)
                        ? '#8950f2'
                        : theme.values.colors.background,
                    borderRadius: 4,
                  }}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Habit Completion Rate */}
        <View
          style={{
            backgroundColor: theme.values.colors.sectionsBackground,
            borderRadius: 20,
            padding: 24,
            marginBottom: 20,
          }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: 'bold',
                color: theme.values.colors.text,
              }}>
              {stats.habitCompletionRate}% Habit completion rate
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: theme.values.colors.text,
                opacity: 0.7,
              }}>
              {stats.totalHabits} habits
            </Text>
          </View>
          <View
            style={{
              height: 8,
              backgroundColor: theme.values.colors.background,
              borderRadius: 4,
              overflow: 'hidden',
            }}>
            <View
              style={{
                height: '100%',
                width: `${stats.habitCompletionRate}%`,
                backgroundColor: '#8950f2',
                borderRadius: 4,
              }}
            />
          </View>
        </View>

        {/* Charts */}
        <View style={{marginBottom: 20}}>
          <TrackCHart />
        </View>
      </ScrollView>
      <View style={{position: 'absolute', bottom: 0}}>
        <BannerAdContainer />
      </View>
      {showAnimation && (
        <Animated.View style={{opacity: fadeAnimation}}>
          <StatsAnimation />
        </Animated.View>
      )}
    </View>
  );
};

export default Reports;

const styles = StyleSheet.create({});

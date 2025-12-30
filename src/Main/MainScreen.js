import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Animated,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoaderScreen from '../Components/LoaderScreen';
import MainScreenStyle from './Style/MainScreenStyle';
import {useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome6';
import {ThemeContext} from '../../theme';
import {Appbar} from 'react-native-paper';
import BannerAdContainer from '../Ads/BannerAd';
import {Calendar} from 'react-native-calendars';
import {format} from 'date-fns';

export default function MainScreen(props) {
  const {theme} = useContext(ThemeContext);
  const [state, setState] = React.useState({
    allTracks: [],
    loading: true,
    focusListener: null,
  });
  const [streak, setStreak] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [inProgressCount, setInProgressCount] = useState(0);
  const [markedDates, setMarkedDates] = useState({});

  useEffect(() => {
    getData();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      getData();
      state.focusListener = null;
    }, [props]),
  );

  const calculateStats = tracks => {
    let completed = 0;
    let inProgress = 0;
    const date = new Date();
    const currentMonth = date.getMonth() + 1;
    const markedDatesObj = {};

    tracks.forEach(track => {
      const currPercent = track?.percentByMonth?.[currentMonth] ?? 0;
      if (currPercent === 100) {
        completed++;
      } else if (currPercent > 0 && currPercent < 100) {
        inProgress++;
      }

      // Build calendar marked dates
      if (track.markedDates && track.markedDates.length > 0) {
        track.markedDates.forEach(dateStr => {
          if (!markedDatesObj[dateStr]) {
            markedDatesObj[dateStr] = {
              marked: true,
              dots: [],
            };
          }
          markedDatesObj[dateStr].dots.push({
            color: track.icon_color || theme.values.colors.highlight,
          });
        });
      }
    });

    setCompletedCount(completed);
    setInProgressCount(inProgress);

    // Calculate streak (simplified - consecutive days with at least one habit completed)
    let currentStreak = 0;
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateStr = format(checkDate, 'yyyy-MM-dd');
      if (markedDatesObj[dateStr]) {
        currentStreak++;
      } else if (i > 0) {
        break;
      }
    }
    setStreak(currentStreak);
    setMarkedDates(markedDatesObj);
  };

  const getData = async () => {
    try {
      let allTracks = await AsyncStorage.getItem('allTracks');
      if (!allTracks) {
        const tracks = [
          {
            donePercent: 0,
            icon_color: '#1cbfff',
            icon_name: 'glass-water',
            id: 9,
            markedDates: [],
            selectedPlan: 'Everyday',
            title: 'Drink water',
          },
          {
            donePercent: 0,
            icon_color: '#44ff48',
            icon_name: 'book-bookmark',
            id: 11,
            markedDates: [],
            selectedPlan: 'Everyday',
            title: 'Read 2 hours',
          },
          {
            donePercent: 0,
            icon_color: '#ff6996',
            icon_name: 'person-running',
            id: 410.85250813612237,
            markedDates: [],
            selectedPlan: 'Everyday',
            title: 'Run 10 km',
          },
          {
            donePercent: 0,
            icon_color: '#15f0ff',
            icon_name: 'person-swimming',
            id: 513.4966731940531,
            markedDates: [],
            selectedPlan: 'Only weekdays',
            title: 'Swim 30 min',
          },
        ];
        allTracks = JSON.stringify(tracks);
        await AsyncStorage.setItem('allTracks', JSON.stringify(tracks));
      }
      let allTracksParse = JSON.parse(allTracks);
      if (allTracksParse && allTracksParse.length > 0) {
        setState({
          ...state,
          allTracks: allTracksParse,
          loading: false,
        });
        calculateStats(allTracksParse);
      } else {
        setState({
          ...state,
          loading: false,
        });
      }
    } catch (err) {
      alert(err);
    }
  };

  const goToTrack = async index => {
    try {
      props.navigation.navigate('TrackerScreen', {id: index});
    } catch (err) {
      alert(err);
    }
  };

  const tracksBlocks = () => {
    let returnTracks = [];
    const date = new Date();
    if (state.allTracks != null && state.allTracks.length) {
      state.allTracks.forEach(item => {
        const currPercent = item?.percentByMonth?.[date.getMonth() + 1] ?? 0;
        let styleForItem;
        if (currPercent > 60 && currPercent <= 100) {
          styleForItem = MainScreenStyle.greenStyle;
        }
        if (currPercent <= 60 && currPercent > 20) {
          styleForItem = MainScreenStyle.yellowStyle;
        }
        if (currPercent <= 20) {
          styleForItem = MainScreenStyle.redStyle;
        }

        returnTracks.push(
          <TouchableOpacity
            key={item.id}
            style={{marginHorizontal: 10, marginBottom: 15}}
            onPress={() => {
              goToTrack(item.id);
            }}>
            <View
              style={{
                ...MainScreenStyle.trackBlock,
                backgroundColor: theme.values.colors.sectionsBackground,
                borderRadius: 16,
                padding: 16,
                shadowColor: '#000',
                shadowOffset: {width: 0, height: 2},
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 2,
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  flex: 1,
                }}>
                <View
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 12,
                    backgroundColor: `${item.icon_color}20`,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 12,
                  }}>
                  <Icon
                    name={item.icon_name ?? 'circle'}
                    color={item.icon_color ?? theme.values.colors.highlight}
                    size={24}
                  />
                </View>
                <View style={{flex: 1}}>
                  <Text
                    style={{
                      ...MainScreenStyle.trackBlockTitle,
                      color: theme.values.colors.text,
                      fontSize: 18,
                      fontWeight: '600',
                      marginBottom: 4,
                    }}>
                    {item.title}
                  </Text>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <View
                      style={{
                        flex: 1,
                        height: 6,
                        backgroundColor: theme.values.colors.background,
                        borderRadius: 3,
                        marginRight: 8,
                        overflow: 'hidden',
                      }}>
                      <View
                        style={{
                          height: '100%',
                          width: `${currPercent}%`,
                          backgroundColor: item.icon_color || theme.values.colors.highlight,
                          borderRadius: 3,
                        }}
                      />
                    </View>
                    <Text
                      style={[
                        MainScreenStyle.trackBlockPercent,
                        styleForItem,
                        {fontWeight: '600', fontSize: 14},
                      ]}>
                      {currPercent}%
                    </Text>
                  </View>
                </View>
                <Icon
                  name={'chevron-right'}
                  color={theme.values.colors.text}
                  size={20}
                  style={{marginLeft: 8}}
                />
              </View>
            </View>
          </TouchableOpacity>,
        );
      });
    } else {
      returnTracks.push(
        <View key={'empty'} style={MainScreenStyle.emptyTextBlock}>
          <Text style={{fontSize: 20, color: theme.values.colors.text}}>
            You haven't had any tracks yet.
          </Text>
          <Text
            style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: theme.values.colors.text,
            }}>
            Add one to start.
          </Text>
        </View>,
      );
    }

    return returnTracks;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (state.loading === true) {
    return <LoaderScreen text="Loading..." />;
  } else {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.values.colors.background,
        }}>
        <Appbar.Header
          style={{
            backgroundColor: theme.values.colors.tabBackground,
            elevation: 0,
          }}>
          <Appbar.Content
            titleStyle={{fontSize: 18, color: theme.values.colors.text}}
            color={theme.values.colors.text}
            title={`${getGreeting()}, User 👋`}
          />

          <TouchableOpacity
            style={[MainScreenStyle.addButton, {marginRight: 10}]}
            onPress={() => props.navigation.navigate('AddTracker')}>
            <Image
              source={require('../../assets/plus.png')}
              style={MainScreenStyle.addButtonText}
            />
          </TouchableOpacity>
        </Appbar.Header>
        <ScrollView
          style={{flex: 1}}
          contentContainerStyle={{paddingBottom: 100}}>
          <View style={{paddingHorizontal: 20, paddingTop: 20}}>
            {/* Streak Card */}
            <View
              style={{
                backgroundColor: '#E8D5FF',
                borderRadius: 20,
                padding: 20,
                marginBottom: 20,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <View style={{flex: 1}}>
                <Text
                  style={{
                    fontSize: 14,
                    color: '#666',
                    marginBottom: 4,
                    fontWeight: '500',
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
                  {streak} days
                </Text>
                <Text style={{fontSize: 14, color: '#666'}}>
                  Your current streak
                </Text>
              </View>
              <View>
                <Icon name="fire" size={40} color="#FF6B6B" />
              </View>
            </View>

            {/* Progress Summary Cards */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 20,
                gap: 12,
              }}>
              <View
                style={{
                  flex: 1,
                  backgroundColor: theme.values.colors.sectionsBackground,
                  borderRadius: 16,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: '#2ecc7120',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 12,
                  }}>
                  <Icon name="check" size={20} color="#2ecc71" />
                </View>
                <View>
                  <Text
                    style={{
                      fontSize: 24,
                      fontWeight: 'bold',
                      color: theme.values.colors.text,
                    }}>
                    {completedCount}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: theme.values.colors.text,
                      opacity: 0.6,
                    }}>
                    Completed
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flex: 1,
                  backgroundColor: theme.values.colors.sectionsBackground,
                  borderRadius: 16,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: '#f0c30f20',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 12,
                  }}>
                  <Icon name="clock" size={20} color="#f0c30f" />
                </View>
                <View>
                  <Text
                    style={{
                      fontSize: 24,
                      fontWeight: 'bold',
                      color: theme.values.colors.text,
                    }}>
                    {inProgressCount}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: theme.values.colors.text,
                      opacity: 0.6,
                    }}>
                    In progress
                  </Text>
                </View>
              </View>
            </View>

            {/* Calendar */}
            <View
              style={{
                backgroundColor: theme.values.colors.sectionsBackground,
                borderRadius: 20,
                padding: 16,
                marginBottom: 20,
              }}>
              <Calendar
                style={{
                  backgroundColor: 'transparent',
                }}
                theme={{
                  backgroundColor: 'transparent',
                  calendarBackground: 'transparent',
                  selectedDayBackgroundColor: theme.values.colors.highlight,
                  selectedDayTextColor: '#FFFFFF',
                  textSectionTitleColor: theme.values.colors.text,
                  monthTextColor: theme.values.colors.text,
                  textMonthFontSize: 18,
                  textMonthFontWeight: 'bold',
                  dayTextColor: theme.values.colors.text,
                  textDayHeaderFontSize: 12,
                  textDayFontSize: 16,
                  todayTextColor: theme.values.colors.highlight,
                }}
                markingType={'multi-dot'}
                markedDates={markedDates}
                hideExtraDays={true}
                firstDay={1}
              />
            </View>

            {/* Habits List */}
            <View style={{marginTop: 10}}>
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: 'bold',
                  color: theme.values.colors.text,
                  marginBottom: 16,
                }}>
                Your Habits
              </Text>
              {tracksBlocks()}
            </View>
          </View>
        </ScrollView>
        <View style={{position: 'absolute', bottom: 0}}>
          <BannerAdContainer />
        </View>
      </View>
    );
  }
}

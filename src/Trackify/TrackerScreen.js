import React, {
  useEffect,
  Component,
  useCallback,
  useContext,
  useState,
} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  Image,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Asset} from 'expo-asset';

// import AppComponent from '../AppComponent';
import {Calendar} from 'react-native-calendars';
import {LocaleConfig} from 'react-native-calendars';
import {isWeekend} from 'date-fns';
import Sound from 'react-native-sound';

import LoaderScreen from '../Components/LoaderScreen';
// import objToQueryString from '../functions/objToQueryString';
import MainScreenStyle from '../Main/Style/MainScreenStyle';
import TrackerScreenStyle from '../Trackify/Style/TrackerScreenStyle';
import {ifIphoneX} from 'react-native-iphone-x-helper';
import {ThemeContext} from '../../theme';
import {Appbar} from 'react-native-paper';
import {Animated} from 'react-native';
import CongratsAnimation from '../Animations/Congrats';
import {useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome6';

export default function TrackerScreen(props) {
  const {theme} = useContext(ThemeContext);

  const [state, setState] = React.useState({
    track: {
      id: 0,
      title: '',
      selectedPlan: '',
      donePercent: 0,
      percentByMonth: {},
      markedDates: [],
    },
    activeMonth: new Date().getMonth() + 1,
    trackId: 0,
    loading: true,
  });

  const [showAnimation, setShowAnimation] = React.useState(false);
  const [animationDone, setAnimationDOne] = React.useState(false);
  const fadeAnimation = React.useState(new Animated.Value(1))[0];

  // useFocusEffect(
  //   React.useCallback(() => {
  //     if (!animationDone) {
  //       setShowAnimation(true);
  //       fadeAnimation.setValue(1);
  //       Animated.timing(fadeAnimation, {
  //         toValue: 0,
  //         duration: 2000, // Adjust the duration as needed
  //         useNativeDriver: true,
  //       }).start(({finished}) => {
  //         if (finished) {
  //           setAnimationDOne(true);
  //           setShowAnimation(false);
  //         }
  //       });
  //     }
  //   }, [props, animationDone]),
  // );

  useFocusEffect(
    React.useCallback(() => {
      // setState({...state, loading: true});
      console.log('hereeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeS');
      getData();
      LocaleConfig.locales['fr'] = {
        monthNames: [
          'January',
          'February',
          'March',
          'April',
          'May',
          'June',
          'July',
          'August',
          'September',
          'October',
          'November',
          'December',
        ],
        dayNames: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
        dayNamesShort: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
      };
    }, [props]),
  );

  const [sound, setSound] = React.useState(null);
  useEffect(() => {
    const loadSoundFile = async () => {
      try {
        const asset = Asset.fromModule(
          require('../../assets/tada.mp3'),
        );
        await asset.downloadAsync();
        const inSound = new Sound(asset.uri, Sound.MAIN_BUNDLE, error => {
          if (error) {
            console.log('Failed to load the sound', error);
            return;
          }
          // Loaded successfully
          console.log('Sound loaded successfully');
        });
        setSound(inSound);
        console.log('Sound file loaded successfully');
      } catch (error) {
        console.log('Failed to load sound file', error);
      }
    };

    loadSoundFile();
    return () => {
      // Cleanup code if needed
    };
  }, []);

  const playSound = () => {
    // Play the sound
    sound.play(success => {
      if (success) {
        console.log('Sound played successfully');
      } else {
        console.log('Failed to play the sound');
      }
    });
  };
  // useFocusEffect(
  //   React.useCallback(() => {
  //     setState({...state, loading: true});
  //     getData();
  //     LocaleConfig.locales['fr'] = {
  //       monthNames: [
  //         'January',
  //         'February',
  //         'March',
  //         'April',
  //         'May',
  //         'June',
  //         'July',
  //         'August',
  //         'September',
  //         'October',
  //         'November',
  //         'December',
  //       ],
  //       dayNames: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
  //       dayNamesShort: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
  //     };

  //     // state.focusListener = null;
  //   }, []),
  // );

  const getData = async () => {
    try {
      const track = await AsyncStorage.getItem('allTracks');
      let trackParse = JSON.parse(track);
      const params = props.route.params;
      // console.log('trackParse', trackParse, params.id);
      const item = trackParse.find(i => i.id == params.id);
      if (track != null) {
        setState({
          ...state,
          track: item,
          trackId: Number(params.id),
          loading: false,
        });
      }
    } catch (err) {
      alert(err);
    }
  };
  // console.log("tracker staete", state)
  const setPercentage = async () => {
    try {
      const trackTrack = await AsyncStorage.getItem('allTracks');
      let trackParse = JSON.parse(trackTrack);
      const newTracks = trackParse.map(i => {
        if (i.id == state.trackId) {
          i = state.track;
        }
        return i;
      });

      // trackParse[indexTrack] = state.track;
      await AsyncStorage.setItem('allTracks', JSON.stringify(newTracks));
    } catch (err) {
      alert(err);
    }
  };

  const onRemoveButton = id => {
    try {
      Alert.alert(
        'Warning',
        'Are you sure you want to remove your track?',
        [
          {
            text: 'Remove',
            onPress: async () => {
              const allTracks = await AsyncStorage.getItem('allTracks');

              let allTracksParse = JSON.parse(allTracks);
              console.log('allTracksParse', allTracksParse);
              let trackIndex = allTracksParse.findIndex(i => i.id == id);
              allTracksParse.splice(trackIndex, 1);
              await AsyncStorage.setItem(
                'allTracks',
                JSON.stringify(allTracksParse),
              );
              props.navigation.goBack();
            },
          },
          {text: 'Cancel', style: 'cancel'},
        ],
        {cancelable: false},
      );
    } catch (err) {
      alert(err);
    }
  };

  const onEditButton = () => {
    const params = props.route.params;
    props.navigation.navigate('AddTracker', {
      id: params.id,
      title: params.title,
    });
  };

  const selectDays = async (
    day,
    disableClick,
    alert,
    countMarkedDays,
    countDays,
  ) => {
    // console.log(
    //   'selecting day, ',
    //   day,
    //   disableClick,
    //   alert,
    //   countMarkedDays,
    //   countDays,
    // );
    if (alert === true) {
      Alert.alert(
        'Warning',
        'You cannot mark days in advance.',
        [{text: 'Cancel', style: 'cancel'}],
        {cancelable: false},
      );
    } else {
      if (disableClick === false) {
        let donePercent = 0;
        donePercent = Math.round((100 * countMarkedDays) / countDays);
        // console.log('donePercent:', donePercent, countMarkedDays, countDays);
        let track = state.track;
        track.donePercent = donePercent;
        // setPercentage();
        console.log('selecting daya');
        let index = track.markedDates.findIndex(
          item => item === day.dateString,
        );
        if (track.markedDates.length === 0) {
          track.markedDates.push(day.dateString);
        } else {
          if (index < 0) {
            track.markedDates.push(day.dateString);
          } else {
            track.markedDates.splice(index, 1);
          }
        }
        setState({...state, track: track});

        // const indexTrack = await AsyncStorage.getItem('index');
        const trackTrack = await AsyncStorage.getItem('allTracks');
        let trackParse = JSON.parse(trackTrack);
        let trackIndex = trackParse.findIndex(i => i.id == state.trackId);
        console.log('state index', state.trackId, trackIndex);
        trackParse[trackIndex] = state.track;
        await AsyncStorage.setItem('allTracks', JSON.stringify(trackParse));
      } else {
        return;
      }
    }
  };

  const calculateStreak = () => {
    if (!state.track.markedDates || state.track.markedDates.length === 0) {
      return 0;
    }
    const sortedDates = [...state.track.markedDates].sort();
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < sortedDates.length; i++) {
      const date = new Date(sortedDates[sortedDates.length - 1 - i]);
      date.setHours(0, 0, 0, 0);
      const diffTime = today - date;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === i) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const percentTextOutput = () => {
    let textStyle;
    let hundredPercentStyle;
    console.log('state.activeMonth', state.activeMonth);
    const currPercent = state.track?.percentByMonth?.[state.activeMonth] ?? 0;
    if (currPercent > 60 && currPercent <= 100) {
      textStyle = MainScreenStyle.greenStyle;
    }
    if (currPercent <= 60 && currPercent > 20) {
      textStyle = MainScreenStyle.yellowStyle;
    }
    if (currPercent <= 20) {
      textStyle = MainScreenStyle.redStyle;
    }
    if (currPercent === 100) {
      hundredPercentStyle = {color: '#2ecc71'};
    } else {
      hundredPercentStyle = {color: '#9e9ea1'};
    }
    console.log('whole track', state);

    return (
      <View style={TrackerScreenStyle.percentBlock}>
        {currPercent === 100 ? (
          <Text></Text>
        ) : (
          <Text style={[TrackerScreenStyle.percentText, textStyle]}>
            {currPercent}%
          </Text>
        )}
        <Text style={[TrackerScreenStyle.percentText, hundredPercentStyle]}>
          100%
        </Text>
      </View>
    );
  };

  const countDaysFunc = useCallback(
    (countDays, countMarkedDays, month) => {
      console.log('calculating percent', countDays, countMarkedDays);
      let donePercent = 0;
      try {
        donePercent = Math.round((100 * countMarkedDays) / countDays);
      } catch (e) {
        donePercent = 0;
      }
      if (isNaN(donePercent)) {
        donePercent = 0;
      }
      let track = state.track;
      track.donePercent = donePercent;
      if (!track.percentByMonth) {
        track.percentByMonth = {};
      }
      track.percentByMonth[month] = donePercent;
      track.activeMonth = month;
      setState({...state, track: track});
      setPercentage();
      if (donePercent == 100) {
        setShowAnimation(true);
        fadeAnimation.setValue(1);
        playSound();
        Animated.timing(fadeAnimation, {
          toValue: 0,
          duration: 2000, // Adjust the duration as needed
          useNativeDriver: true,
        }).start(({finished}) => {
          if (finished) {
            setShowAnimation(false);
          }
        });
      }
    },
    [state],
  );

  //   const [countedDays, setCountedDays] = useState({days: 0, markeddays: 0});
  // console.log("countedDays", countedDays)
  const renderPage = () => {
    Date.prototype.yyyymmdd = function () {
      let mm = new Date().getMonth() + 1;
      let dd = new Date().getDate();
      return [
        new Date().getFullYear(),
        (mm > 9 ? '' : '0') + mm,
        (dd > 9 ? '' : '0') + dd,
      ].join('-');
    };
    let data = new Date();
    let compareDate = String(data.yyyymmdd());
    let countDays = 0;
    let countMarkedDays = 0;
    let backgroundGradient;
    let cornerRadius = {};

    const currPercent = state.track?.percentByMonth?.[state?.activeMonth] ?? 0;

    if (currPercent > 60 && currPercent <= 100) {
      backgroundGradient = '#2ecc71';
    }
    if (currPercent <= 60 && currPercent > 20) {
      backgroundGradient = '#f0c30f';
    }
    if (currPercent <= 20) {
      backgroundGradient = '#e34b3b';
    }
    if (currPercent === 100 || currPercent === 0) {
      cornerRadius = {borderRadius: 5};
    }

    // console.log(
    //   '>>>>>>>>>>>>>>>>>>>>',data.getMonth() + 1,
    //   (state.track?.percentByMonth?.[data.getMonth() + 1] ?? 0) + '%',
    // );
    if (state.loading === true) {
      return <LoaderScreen text="Loading..." />;
    } else {
      return (
        <>
          <Appbar.Header
            style={{backgroundColor: theme.values.colors.tabBackground}}>
            <Appbar.BackAction
              // style={{position: 'absolute'}}
              color={theme.values.colors.text}
              onPress={() => props.navigation.goBack()}
            />
            <Appbar.Content
              // titleStyle={{alignSelf: 'center'}}
              color={theme.values.colors.text}
              title={state.track.title}
            />
          </Appbar.Header>
          <View style={TrackerScreenStyle.bodyTrack}>
            <ScrollView style={{flexDirection: 'column'}}>
              {/* Streak Section */}
              <View
                style={{
                  backgroundColor: theme.values.colors.sectionsBackground,
                  borderRadius: 20,
                  padding: 20,
                  margin: 20,
                  marginBottom: 10,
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
                      fontSize: 32,
                      fontWeight: 'bold',
                      color: '#8950f2',
                      marginBottom: 4,
                    }}>
                    {calculateStreak()} days
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: theme.values.colors.text,
                      opacity: 0.7,
                    }}>
                    Your longest streak
                  </Text>
                </View>
                <View>
                  <Icon name="fire" size={40} color="#FF6B6B" />
                </View>
              </View>

              <View
                style={{
                  ...TrackerScreenStyle.monthContainer,
                  backgroundColor: theme.values.colors.background,
                  marginHorizontal: 20,
                }}>
                <Calendar
                  style={{
                    backgroundColor: theme.values.colors.background,
                    color: theme.values.colors.text,
                    marginTop: -10,
                  }}
                  theme={{
                    backgroundColor: theme.values.colors.background,
                    calendarBackground: theme.values.colors.background,
                    selectedDayBackgroundColor: theme.values.colors.text,
                    selectedDayTextColor: '#171717',
                    textSectionTitleColor: theme.values.colors.text,
                    monthTextColor: theme.values.colors.text,
                    textMonthFontSize: 20,
                    dayTextColor: theme.values.colors.text,
                    textDayHeaderFontSize: 13,
                  }}
                  current={Date()}
                  // onDayPress={day => selectDays(day, false)}
                  //markedDates={{ [state.track.markedDates] : {disabled: false, startingDay: true, color: 'green', endingDay: true} }}
                  monthFormat={'MMMM yyyy'}
                  hideArrows={false}
                  hideExtraDays={true}
                  disableMonthChange={false}
                  firstDay={1}
                  hideDayNames={false}
                  markingType={'period'}
                  onMonthChange={date => {
                    countDays = 0;
                    countMarkedDays = 0;
                    setState(prevState => {
                      console.log('date.month', date.month);
                      return {
                        ...prevState,
                        activeMonth: date.month,
                        track: {
                          ...prevState.track,

                          donePercent:
                            prevState.track?.percentByMonth?.[date.month] ?? 0,
                        },
                      };
                    });
                  }}
                  // markedDates={{
                  //   '2024-04-15': {marked: true, dotColor: '#50cebb'},
                  //   '2012-05-16': {marked: true, dotColor: '#50cebb'},
                  //   '2012-05-21': {startingDay: true, color: '#50cebb', textColor: 'white'},
                  //   '2012-05-22': {color: '#70d7c7', textColor: 'white'},
                  //   '2012-05-23': {color: '#70d7c7', textColor: 'white', marked: true, dotColor: 'white'},
                  //   '2012-05-24': {color: '#70d7c7', textColor: 'white'},
                  //   '2012-05-25': {endingDay: true, color: '#50cebb', textColor: 'white'}
                  // }}
                  dayComponent={({date, calendarState}) => {
                    let disabled = isWeekend(date.timestamp);
                    let marked = state.track.markedDates.includes(
                      date.dateString,
                    );
                    let style;
                    let alert;
                    let blockStyle;
                    let disableClick;

                    if (marked === true) {
                      blockStyle = [
                        TrackerScreenStyle.selectedBlock,
                        TrackerScreenStyle.dayBlock,
                      ];
                    } else {
                      blockStyle = [
                        TrackerScreenStyle.notSelectedBlock,
                        TrackerScreenStyle.dayBlock,
                      ];
                    }

                    if (calendarState === 'disabled') {
                      style = [
                        TrackerScreenStyle.disabledDay,
                        {fontSize: 18, color: '#3e3e3e'},
                      ];
                    } else {
                      if (disabled === false) {
                        if (
                          state.track.selectedPlan === 'Only weekdays' ||
                          state.track.selectedPlan === 'Everyday'
                        ) {
                          style = [
                            TrackerScreenStyle.notDisabledDay,

                            {fontSize: 18, color: theme.values.colors.text},
                          ];
                          countDays += 1;
                          if (marked === true) {
                            style.push({color: theme.values.colors.highlight});
                          }
                          disableClick = false;
                        }
                        if (state.track.selectedPlan === 'Only weekends') {
                          style = [
                            TrackerScreenStyle.disabledDay,
                            {fontSize: 18, color: '#bababa'},
                          ];
                          blockStyle = [
                            TrackerScreenStyle.notSelectedBlock,
                            TrackerScreenStyle.dayBlock,
                          ];
                          disableClick = true;
                        }
                      }
                      if (disabled === true) {
                        if (
                          state.track.selectedPlan === 'Only weekends' ||
                          state.track.selectedPlan === 'Everyday'
                        ) {
                          style = [
                            TrackerScreenStyle.notDisabledDay,

                            {fontSize: 18, color: theme.values.colors.text},
                          ];
                          countDays += 1;
                          if (marked === true) {
                            style.push({color: theme.values.colors.highlight});
                          }
                          disableClick = false;
                        }
                        if (state.track.selectedPlan === 'Only weekdays') {
                          style = [
                            TrackerScreenStyle.disabledDay,
                            {fontSize: 18, color: '#bababa'},
                          ];
                          blockStyle = [
                            TrackerScreenStyle.notSelectedBlock,
                            TrackerScreenStyle.dayBlock,
                            {color: '#3e3e3e'},
                          ];
                          disableClick = true;
                        }
                      }
                    }
                    if (marked === true && disableClick === false) {
                      countMarkedDays += 1;
                    }
                    // console.log('countMarkedDays:', countMarkedDays);

                    if (
                      compareDate > date.dateString ||
                      compareDate === date.dateString
                    ) {
                      disableClick = false;
                      alert = false;
                    } else {
                      disableClick = true;
                      alert = true;
                    }
                    // countDaysFunc(countDays, countMarkedDays)

                    return (
                      <TouchableOpacity
                        style={[blockStyle]}
                        onPress={() => {
                          let alreadyMarked = state.track.markedDates.includes(
                            date.dateString,
                          );
                          if (alreadyMarked) {
                            countMarkedDays -= 1;
                          }
                          if (!alreadyMarked) {
                            countMarkedDays += 1;
                          }
                          console.log(
                            'counting days',
                            countDays,
                            countMarkedDays,
                            alreadyMarked,
                            date.month,
                          );
                          countDaysFunc(countDays, countMarkedDays, date.month);
                          selectDays(
                            date,
                            disableClick,
                            alert,
                            countMarkedDays,
                            countDays,
                          );
                        }}>
                        <Text style={style}>{date.day}</Text>
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>
              <View style={TrackerScreenStyle.actionButtonsBlock}>
                <TouchableOpacity
                  style={TrackerScreenStyle.actionButton}
                  onPress={() => onEditButton()}>
                  <Text style={TrackerScreenStyle.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={TrackerScreenStyle.actionButton}
                  onPress={() => onRemoveButton(state.trackId)}>
                  <Text style={TrackerScreenStyle.actionButtonText}>
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={TrackerScreenStyle.progressBlock}>
                <Text style={TrackerScreenStyle.progressText}>Progress</Text>
                <View style={{flexDirection: 'row'}}>
                  <View
                    style={[
                      TrackerScreenStyle.gradientBlock,
                      cornerRadius,
                      {
                        width:
                          (state.track?.percentByMonth?.[state?.activeMonth] ??
                            0) + '%',
                        backgroundColor: backgroundGradient,
                        borderBottomLeftRadius: 5,
                        borderTopLeftRadius: 5,
                      },
                    ]}
                  />
                  <View
                    style={[
                      TrackerScreenStyle.gradientBlock,
                      cornerRadius,
                      {
                        width:
                          100 -
                          (state.track?.percentByMonth?.[state?.activeMonth] ??
                            0) +
                          '%',
                        backgroundColor: '#eeeeef',
                        borderBottomRightRadius: 5,
                        borderTopRightRadius: 5,
                      },
                    ]}
                  />
                </View>
                {percentTextOutput()}
              </View>
            </ScrollView>
            {showAnimation && (
              <Animated.View
                style={{opacity: fadeAnimation, zIndex: 100, height: '100%'}}>
                <CongratsAnimation />
              </Animated.View>
            )}
            <SafeAreaView style={{marginBottom: ifIphoneX(10, 25)}}>
              <View style={{width: '100%', paddingHorizontal: 20}}>
                <TouchableOpacity
                  style={TrackerScreenStyle.addTrackButton}
                  onPress={() => props.navigation.navigate('AddTracker')}>
                  <Text style={TrackerScreenStyle.actionButtonText}>
                    Add new
                  </Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </View>
        </>
      );
    }
  };

  return renderPage();
}

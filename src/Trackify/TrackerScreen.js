import React, {useEffect, Component, useCallback} from 'react';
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

// import AppComponent from '../AppComponent';
import {Calendar, CalendarList, Agenda} from 'react-native-calendars';
import {LocaleConfig} from 'react-native-calendars';
import {isWeekend} from 'date-fns';
import {useFocusEffect} from '@react-navigation/native';

import LoaderScreen from '../Components/LoaderScreen';
// import objToQueryString from '../functions/objToQueryString';
import MainScreenStyle from '../Main/Style/MainScreenStyle';
import TrackerScreenStyle from '../Trackify/Style/TrackerScreenStyle';
import {ifIphoneX} from 'react-native-iphone-x-helper';


export default function TrackerScreen(props) {
  const [state, setState] = React.useState({
    track: {
      id: 0,
      title: '',
      selectedPlan: '',
      donePercent: 0,
      markedDates: [],
    },
    trackId: 0,
    loading: true,
  });

  useEffect(() => {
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
  }, []);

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
      console.log('trackParse', trackParse, params.id);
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
              let trackIndex = allTracksParse.findIndex(i => i.id == id);
              console.log(
                'state index',
                state.trackId,
                trackIndex,
                allTracksParse,
              );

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
    props.navigation.navigate('EditTracker', {id: params.id, title: params.title});
  };

  const selectDays = async (
    day,
    disableClick,
    alert,
    countMarkedDays,
    countDays,
  ) => {
    console.log(
      'selecting day, ',
      day,
      disableClick,
      alert,
      countMarkedDays,
      countDays,
    );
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

  const percentTextOutput = () => {
    let textStyle;
    let hundredPercentStyle;

    if (state.track.donePercent > 60 && state.track.donePercent <= 100) {
      textStyle = MainScreenStyle.greenStyle;
    }
    if (state.track.donePercent <= 60 && state.track.donePercent > 20) {
      textStyle = MainScreenStyle.yellowStyle;
    }
    if (state.track.donePercent <= 20) {
      textStyle = MainScreenStyle.redStyle;
    }
    if (state.track.donePercent === 100) {
      hundredPercentStyle = {color: '#2ecc71'};
    } else {
      hundredPercentStyle = {color: '#9e9ea1'};
    }

    return (
      <View style={TrackerScreenStyle.percentBlock}>
        {state.track.donePercent === 100 ? (
          <Text></Text>
        ) : (
          <Text style={[TrackerScreenStyle.percentText, textStyle]}>
            {state.track.donePercent}%
          </Text>
        )}
        <Text style={[TrackerScreenStyle.percentText, hundredPercentStyle]}>
          100%
        </Text>
      </View>
    );
  };

  const countDaysFunc = useCallback(
    (countDays, countMarkedDays) => {
      let donePercent = 0;
      donePercent = Math.round((100 * countMarkedDays) / countDays);
      let track = state.track;
      track.donePercent = donePercent;
      setState({...state, track: track});
      setPercentage();
    },
    [state],
  );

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

    if (state.track.donePercent > 60 && state.track.donePercent <= 100) {
      backgroundGradient = '#2ecc71';
    }
    if (state.track.donePercent <= 60 && state.track.donePercent > 20) {
      backgroundGradient = '#f0c30f';
    }
    if (state.track.donePercent <= 20) {
      backgroundGradient = '#e34b3b';
    }
    if (state.track.donePercent === 100 || state.track.donePercent === 0) {
      cornerRadius = {borderRadius: 5};
    }

    if (state.loading === true) {
      return <LoaderScreen text="Loading..." />;
    } else {
      return (
        <View style={TrackerScreenStyle.bodyTrack}>
          <SafeAreaView
            style={[
              TrackerScreenStyle.headerContainer,
              TrackerScreenStyle.headerContainerTrack,
            ]}>
            <TouchableOpacity
              style={[TrackerScreenStyle.backButton, {marginLeft: 20}]}
              onPress={() => props.navigation.goBack()}>
              <Image
                source={require('../../assets/back.png')}
                style={TrackerScreenStyle.imageBack}
              />
            </TouchableOpacity>
            <View style={TrackerScreenStyle.trackTitle}>
              <Text style={TrackerScreenStyle.trackTitleText}>
                {state.track.title}
              </Text>
            </View>
          </SafeAreaView>
          <ScrollView style={{flexDirection: 'column'}}>
            <View style={TrackerScreenStyle.monthContainer}>
              <Calendar
                style={{
                  backgroundColor: 'transparent',
                  color: '#fff',
                }}
                theme={{
                  backgroundColor: 'transparent',
                  calendarBackground: 'transparent',
                  selectedDayBackgroundColor: '#ffffff',
                  selectedDayTextColor: '#171717',
                  textSectionTitleColor: '#fff',
                  monthTextColor: '#fff',
                  textMonthFontSize: 20,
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
                          {fontSize: 18},
                        ];
                        countDays += 1;
                        if (marked === true) {
                          style.push({color: '#171717'});
                        }
                        disableClick = false;
                      }
                      if (state.track.selectedPlan === 'Only weekends') {
                        style = [
                          TrackerScreenStyle.disabledDay,
                          {fontSize: 18},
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
                          {fontSize: 18},
                        ];
                        countDays += 1;
                        if (marked === true) {
                          style.push({color: '#171717'});
                        }
                        disableClick = false;
                      }
                      if (state.track.selectedPlan === 'Only weekdays') {
                        style = [
                          TrackerScreenStyle.disabledDay,
                          {fontSize: 18, color: '#3e3e3e'},
                        ];
                        blockStyle = [
                          TrackerScreenStyle.notSelectedBlock,
                          TrackerScreenStyle.dayBlock,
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
                        // if (alreadyMarked) {
                        //   countMarkedDays -= 1;
                        // }
                        countDaysFunc(countDays, countMarkedDays);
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
                <Text style={TrackerScreenStyle.actionButtonText}>Remove</Text>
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
                      width: state.track.donePercent + '%',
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
                      width: 100 - state.track.donePercent + '%',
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
          <SafeAreaView style={{marginBottom: ifIphoneX(10, 25)}}>
            <View style={{width: '100%', paddingHorizontal: 20}}>
              <TouchableOpacity
                style={TrackerScreenStyle.addTrackButton}
                onPress={() => props.navigation.navigate('AddTracker')}>
                <Text style={TrackerScreenStyle.actionButtonText}>Add new</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>
      );
    }
  };

  return renderPage();
}

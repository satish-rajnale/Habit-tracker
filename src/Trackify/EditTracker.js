import React, {useContext, useEffect} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoaderScreen from '../Components/LoaderScreen';
import MainScreenStyle from '../Main/Style/MainScreenStyle';
import TrackerScreenStyle from './Style/TrackerScreenStyle';
import AddTrackerStyle from './Style/AddTrackerStyle';
import {Appbar, Icon} from 'react-native-paper';
import {ThemeContext} from '../../theme';

export default function EditTracker(props) {
  const {theme} = useContext(ThemeContext);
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
    setState({...state, loading: true});
    getTrackData();
  }, []);

  const getTrackData = async () => {
    try {
      const params = props.route.params;
      const track = await AsyncStorage.getItem('allTracks');
      let trackParse = JSON.parse(track);
      const selectedTrack = trackParse.find(i => i.id == params.id);
      if (selectedTrack) {
        setState({
          track: selectedTrack,
          trackId: params.id,
          loading: false,
        });
      }
    } catch (err) {
      alert(err);
    }
  };

  const saveTrack = async () => {
    try {
      const allTracks = await AsyncStorage.getItem('allTracks');
      let tracks = JSON.parse(allTracks);
      const updatedTracks = tracks.map(i => {
        if (i.id == state.trackId) {
          i = state.track;
        }
        return i;
      });
      await AsyncStorage.setItem('allTracks', JSON.stringify(updatedTracks));
      props.navigation.goBack();
    } catch (err) {
      alert(err);
    }
  };

  const planOptions = () => {
    let returnPlanOptions = [];
    let planOptions = [
      {
        name: 'Everyday',
      },
      {
        name: 'Only weekdays',
      },
      {
        name: 'Only weekends',
      },
    ];

    planOptions.forEach(item => {
      let styleCheck;
      let styleButton;
      if (state.track.selectedPlan === item.name) {
        styleCheck = [
          AddTrackerStyle.checkPlan,
          AddTrackerStyle.selectedCheckPlan,
        ];
        styleButton = [
          AddTrackerStyle.checkButton,
          AddTrackerStyle.selectedCheckButton,
        ];
      } else {
        styleCheck = AddTrackerStyle.checkPlan;
        styleButton = AddTrackerStyle.checkButton;
      }
      returnPlanOptions.push(
        <TouchableOpacity
          style={styleButton}
          key={returnPlanOptions.length + 1}
          onPress={() => {
            let track = state.track;
            track.selectedPlan = item.name;
            setState({
              ...state,
              track: track,
            });
          }}>
          <View style={styleCheck}>
            {state.track.selectedPlan === item.name && (
              <Icon source={'check'} size={30} color="#32a852" />
            )}
          </View>
          <Text style={AddTrackerStyle.planText}>{item.name}</Text>
        </TouchableOpacity>,
      );
    });

    return returnPlanOptions;
  };

  const renderPage = () => {
    if (state.loading === true) {
      return <LoaderScreen text="Loading..." />;
    } else {
      return (
        <>
          <Appbar.Header
            style={{backgroundColor: theme.values.colors.tabBackground}}>
            <Appbar.BackAction
              style={{position: 'absolute'}}
              color={theme.values.colors.text}
              onPress={() => props.navigation.goBack()}
            />
            <Appbar.Content
              titleStyle={{alignSelf: 'center'}}
              color={theme.values.colors.text}
              title={'Your habit'}
            />
          </Appbar.Header>
          <View style={MainScreenStyle.body}>
            <SafeAreaView style={TrackerScreenStyle.headerContainer}>
              <TouchableOpacity
                style={TrackerScreenStyle.backButton}
                onPress={() => props.navigation.goBack()}>
                <Image
                  source={require('../../assets/back.png')}
                  style={TrackerScreenStyle.imageBack}
                />
              </TouchableOpacity>
              <View style={TrackerScreenStyle.trackTitle}>
                <Text style={TrackerScreenStyle.trackTitleText}>
                  Your habit
                </Text>
              </View>
            </SafeAreaView>
            <ScrollView
              style={AddTrackerStyle.block}
              keyboardShouldPersistTaps="always">
              <View style={{marginBottom: 30}}>
                <TextInput
                  style={AddTrackerStyle.inputTrackTitle}
                  placeholder={'Track Name'}
                  value={state.track.title}
                  onChangeText={text => {
                    let track = state.track;
                    track.title = text;
                    setState({...state, track: track});
                  }}
                />
              </View>
              <View>
                <Text style={AddTrackerStyle.textPlan}>Select your plan</Text>
                {planOptions()}
              </View>
            </ScrollView>
            <SafeAreaView style={AddTrackerStyle.bottomButton}>
              <TouchableOpacity
                style={TrackerScreenStyle.addTrackButton}
                onPress={() => saveTrack()}>
                <Text style={TrackerScreenStyle.actionButtonText}>
                  Edit track
                </Text>
              </TouchableOpacity>
            </SafeAreaView>
          </View>
        </>
      );
    }
  };

  return renderPage();
}

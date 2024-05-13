import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoaderScreen from '../Components/LoaderScreen';
import MainScreenStyle from './Style/MainScreenStyle';
import {useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome6';
import InterstitialAdContainer from '../Ads/InterStitialAd';
import MyWidget from './Appwidget';
import {ThemeContext} from '../../theme';
import {Appbar} from 'react-native-paper';
import BannerAdContainer from '../Ads/BannerAd';
import StatsAnimation from './StatsAnimation';

const myButton = (
  <Icon.Button
    name="facebook"
    backgroundColor="#3b5998"
    onPress={this.loginWithFacebook}>
    Login with Facebook
  </Icon.Button>
);

export default function MainScreen(props) {
  const {theme} = useContext(ThemeContext);
  const [state, setState] = React.useState({
    allTracks: [],
    loading: true,
    focusListener: null,
  });
  const [showAnimation, setShowAnimation] = React.useState(false);
  const [opacity, setOpacity] = React.useState(1);
  const fadeAnimation =  useState(new Animated.Value(1))[0];

  useEffect(() => {
    getData();
  }, []);
  useFocusEffect(
    React.useCallback(() => {
      getData();
      state.focusListener = null;
    }, [props]),
  );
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
        let item = allTracksParse.pop();
        allTracksParse.push(item);
        setState({
          ...state,
          allTracks: allTracksParse,
          loading: false,
        });
        // await AsyncStorage.setItem('index', JSON.stringify(index));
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
  // console.log(state)
  const goToTrack = async index => {
    try {
      // await AsyncStorage.setItem('index', JSON.stringify(index));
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
        console.log('track items', date.getMonth() + 1, item);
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
            style={{marginHorizontal: 10}}
            onPress={() => {
              goToTrack(item.id);
            }}>
            <View
              style={{
                ...MainScreenStyle.trackBlock,
                backgroundColor: theme.values.colors.sectionsBackground,
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Icon
                  name={item.icon_name ?? 'circle'}
                  color={item.icon_color ?? theme.values.colors.highlight}
                  size={30}
                  onPress={() => {}}></Icon>
                <View
                  style={{
                    flexDirection: 'row',
                    marginLeft: 15,
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      ...MainScreenStyle.trackBlockTitle,
                      color: theme.values.colors.text,
                    }}>
                    {item.title}
                  </Text>
                  <Text
                    style={[MainScreenStyle.trackBlockPercent, styleForItem]}>
                    {currPercent}%
                  </Text>
                </View>
              </View>

              <View>
                <Icon
                  name={'chevron-right'}
                  color={theme.values.colors.text}
                  size={20}
                  onPress={() => {}}></Icon>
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
          style={{backgroundColor: theme.values.colors.tabBackground}}>
          <Appbar.Content
            titleStyle={{fontSize: 18, color: theme.values.colors.text}}
            color={theme.values.colors.text}
            title={' Stay on track with your Tracker'}
          />

          <TouchableOpacity
            style={MainScreenStyle.addButton}
            onPress={() => props.navigation.navigate('AddTracker')}>
            <Image
              source={require('../../assets/plus.png')}
              style={MainScreenStyle.addButtonText}
            />
          </TouchableOpacity>
        </Appbar.Header>
        <View style={{...MainScreenStyle.container, marginTop: 20}}>
          {/* <View style={{...MainScreenStyle.subtitle, paddingHorizontal: 10}}>
            <Text
              style={{
                fontSize: 16,
                color: theme.values.colors.text,
                width: '100%',
              }}>
              Stay on track with your Tracker
            </Text>
            <View style={{flex: 1, alignItems: 'flex-end'}}>
            <TouchableOpacity
                style={MainScreenStyle.addButton}
                onPress={() => props.navigation.navigate('AddTracker')}>
                <Image
                  source={require('../../assets/plus.png')}
                  style={MainScreenStyle.addButtonText}
                />
              </TouchableOpacity>
            </View>
          </View> */}
          <MyWidget />
          {/* <InterstitialAdContainer /> */}
          <ScrollView>{tracksBlocks()}</ScrollView>
          <View style={{position: 'absolute', bottom: 0}}>
            <BannerAdContainer />
          </View>

          {/* {showAnimation && (
            <Animated.View style={{opacity: fadeAnimation}}>
              <StatsAnimation opacity={opacity} />
            </Animated.View>
          )} */}
        </View>
      </View>
    );
  }
}

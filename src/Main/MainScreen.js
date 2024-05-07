import React, {useEffect} from 'react';
import {View, Text, Image, TouchableOpacity} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoaderScreen from '../Components/LoaderScreen';
import MainScreenStyle from './Style/MainScreenStyle';
import {useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome6';
import InterstitialAdContainer from '../Ads/InterStitialAd';
import MyWidget from './Appwidget';
import {useTheme} from 'react-native-paper';

const myButton = (
  <Icon.Button
    name="facebook"
    backgroundColor="#3b5998"
    onPress={this.loginWithFacebook}>
    Login with Facebook
  </Icon.Button>
);

export default function MainScreen(props) {
  const theme = useTheme();

  const [state, setState] = React.useState({
    allTracks: [],
    loading: true,
    focusListener: null,
  });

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
      const allTracks = await AsyncStorage.getItem('allTracks');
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

    if (state.allTracks != null && state.allTracks.length) {
      state.allTracks.forEach(item => {
        let styleForItem;
        if (item.donePercent > 60 && item.donePercent <= 100) {
          styleForItem = MainScreenStyle.greenStyle;
        }
        if (item.donePercent <= 60 && item.donePercent > 20) {
          styleForItem = MainScreenStyle.yellowStyle;
        }
        if (item.donePercent <= 20) {
          styleForItem = MainScreenStyle.redStyle;
        }

        returnTracks.push(
          <TouchableOpacity
            key={item.id}
            onPress={() => {
              goToTrack(item.id);
            }}>
            <View style={MainScreenStyle.trackBlock}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Icon
                  name={item.icon_name ?? 'circle'}
                  color="#3b5998"
                  size={30}
                  onPress={() => {}}></Icon>
                <View
                  style={{
                    flexDirection: 'row',
                    marginLeft: 15,
                    alignItems: 'center',
                  }}>
                  <Text style={MainScreenStyle.trackBlockTitle}>
                    {item.title}
                  </Text>
                  <Text
                    style={[MainScreenStyle.trackBlockPercent, styleForItem]}>
                    {item.donePercent}%
                  </Text>
                </View>
              </View>

              <View>
                <Image
                  source={require('../../assets/arrow.png')}
                  style={MainScreenStyle.trackArrow}
                />
              </View>
            </View>
          </TouchableOpacity>,
        );
      });
    } else {
      returnTracks.push(
        <View key={'empty'} style={MainScreenStyle.emptyTextBlock}>
          <Text style={MainScreenStyle.emptyText}>
            You haven't had any tracks yet.
          </Text>
          <Text style={MainScreenStyle.emptyText}>Add one to start.</Text>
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
          ...MainScreenStyle.body,
          backgroundColor: theme.colors.background,
        }}>
        {/* <AppHeader navigation={props.navigation} /> */}
        <View style={{...MainScreenStyle.container, marginTop: 20}}>
          <View style={{...MainScreenStyle.subtitle, paddingHorizontal: 20}}>
            <View style={{flex: 1}}>
              <Text style={MainScreenStyle.subtitleText}>
                Stay on track with your Tracker
              </Text>
            </View>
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
          </View>
          <MyWidget />
          <InterstitialAdContainer />
          {tracksBlocks()}
        </View>
      </View>
    );
  }
}
